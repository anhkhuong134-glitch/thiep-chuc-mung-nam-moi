/**
 * qrcode.js — bộ tạo mã QR thuần JavaScript (ISO/IEC 18004, Byte Mode, Level L).
 * Hoàn toàn offline, không phụ thuộc thư viện hay API ngoài.
 */

// Bảng khối sửa lỗi Level L cho phiên bản 1..22:
// [ecCodewordsPerBlock, group1Blocks, group1DataCW, group2Blocks, group2DataCW]
const EC_L_SPECS = [
  null,
  [7, 1, 19, 0, 0],     // V1:  17 bytes
  [10, 1, 34, 0, 0],    // V2:  32 bytes
  [15, 1, 55, 0, 0],    // V3:  53 bytes
  [20, 1, 80, 0, 0],    // V4:  78 bytes
  [26, 1, 108, 0, 0],   // V5:  106 bytes
  [18, 2, 68, 0, 0],    // V6:  134 bytes
  [20, 2, 78, 0, 0],    // V7:  154 bytes
  [24, 2, 97, 0, 0],    // V8:  192 bytes
  [30, 2, 116, 0, 0],   // V9:  230 bytes
  [18, 2, 68, 2, 69],   // V10: 271 bytes
  [20, 4, 81, 0, 0],    // V11: 321 bytes
  [24, 2, 92, 2, 93],   // V12: 367 bytes
  [26, 4, 107, 0, 0],   // V13: 425 bytes
  [30, 3, 115, 1, 116], // V14: 458 bytes
  [22, 5, 87, 1, 88],   // V15: 520 bytes
  [24, 5, 98, 1, 99],   // V16: 586 bytes
  [28, 1, 107, 5, 108], // V17: 644 bytes
  [30, 5, 120, 1, 121], // V18: 718 bytes
  [28, 3, 113, 4, 114], // V19: 792 bytes
  [28, 3, 107, 5, 108], // V20: 858 bytes
  [28, 4, 116, 4, 117], // V21: 929 bytes
  [28, 2, 111, 7, 112], // V22: 1003 bytes
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsCompute(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecLen - 1] = 0;
    for (let j = 0; j < ecLen; j++) {
      rem[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  return rem;
}

function alignmentPositions(version) {
  if (version === 1) return [];
  const size = 17 + version * 4;
  const count = Math.floor(version / 7) + 2;
  const step = Math.ceil((size - 13) / (count * 2 - 2)) * 2;
  const result = [6];
  for (let pos = size - 7; result.length < count; pos -= step) {
    result.splice(1, 0, pos);
  }
  return result;
}

function selectVersion(byteLen) {
  for (let v = 1; v < EC_L_SPECS.length; v++) {
    const [, g1, d1, g2, d2] = EC_L_SPECS[v];
    const dataCW = g1 * d1 + g2 * d2;
    const countBits = v <= 9 ? 8 : 16;
    const availBytes = Math.floor((dataCW * 8 - 4 - countBits) / 8);
    if (byteLen <= availBytes) return v;
  }
  return -1;
}

function buildDataCodewords(bytes, version) {
  const [, g1, d1, g2, d2] = EC_L_SPECS[version];
  const totalDataCW = g1 * d1 + g2 * d2;
  const totalBits = totalDataCW * 8;
  const bits = [];

  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);

  // Terminator
  const term = Math.min(4, totalBits - bits.length);
  for (let i = 0; i < term; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const cw = new Uint8Array(totalDataCW);
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let b = 0; b < 8; b++) val = (val << 1) | bits[i + b];
    cw[i / 8] = val;
  }

  let idx = bits.length / 8;
  let padToggle = 0;
  while (idx < totalDataCW) {
    cw[idx++] = padToggle === 0 ? 0xec : 0x11;
    padToggle ^= 1;
  }
  return cw;
}

function interleaveCodewords(dataCW, version) {
  const [ecLen, g1, d1, g2, d2] = EC_L_SPECS[version];
  const blocks = [];
  const ecBlocks = [];
  let offset = 0;

  for (let i = 0; i < g1; i++) {
    const slice = dataCW.subarray(offset, offset + d1);
    offset += d1;
    blocks.push(slice);
    ecBlocks.push(rsCompute(slice, ecLen));
  }
  for (let i = 0; i < g2; i++) {
    const slice = dataCW.subarray(offset, offset + d2);
    offset += d2;
    blocks.push(slice);
    ecBlocks.push(rsCompute(slice, ecLen));
  }

  const out = [];
  const maxData = Math.max(d1, d2);
  for (let i = 0; i < maxData; i++) {
    for (const blk of blocks) {
      if (i < blk.length) out.push(blk[i]);
    }
  }
  for (let i = 0; i < ecLen; i++) {
    for (const ec of ecBlocks) out.push(ec[i]);
  }
  return out;
}

function formatBitsForMask(mask) {
  // EC Level L = 01
  const data = (0b01 << 3) | mask;
  let rem = data << 10;
  for (let i = 4; i >= 0; i--) {
    if (rem & (1 << (i + 10))) rem ^= 0b10100110111 << i;
  }
  return ((data << 10) | rem) ^ 0b101010000010010;
}

function versionBits(version) {
  let rem = version << 12;
  for (let i = 5; i >= 0; i--) {
    if (rem & (1 << (i + 12))) rem ^= 0b1111100100101 << i;
  }
  return (version << 12) | rem;
}

function createMatrix(version) {
  const size = 17 + version * 4;
  const modules = Array.from({ length: size }, () => new Uint8Array(size));
  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

  const setFunc = (r, c, val) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    modules[r][c] = val ? 1 : 0;
    isFunc[r][c] = 1;
  };

  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        const dark = dist !== 2 && dist !== 4;
        setFunc(r, c, dark);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Alignment patterns
  const pos = alignmentPositions(version);
  for (let i = 0; i < pos.length; i++) {
    for (let j = 0; j < pos.length; j++) {
      const skip =
        (i === 0 && j === 0) ||
        (i === 0 && j === pos.length - 1) ||
        (i === pos.length - 1 && j === 0);
      if (skip) continue;
      const r0 = pos[i];
      const c0 = pos[j];
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          setFunc(r0 + dr, c0 + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  // Format reserve + dark module
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      setFunc(8, i, 0);
      setFunc(i, 8, 0);
    }
  }
  for (let i = 0; i < 8; i++) {
    setFunc(8, size - 1 - i, 0);
    if (i < 7) setFunc(size - 1 - i, 8, 0);
  }
  setFunc(size - 8, 8, 1);

  // Version info (V >= 7)
  if (version >= 7) {
    const vBits = versionBits(version);
    for (let i = 0; i < 18; i++) {
      const bit = (vBits >>> i) & 1;
      const a = Math.floor(i / 3);
      const b = i % 3;
      setFunc(size - 11 + b, a, bit);
      setFunc(a, size - 11 + b, bit);
    }
  }

  return { size, modules, isFunc, setFunc };
}

function drawFormat(matrix, mask) {
  const { size, setFunc } = matrix;
  const bits = formatBitsForMask(mask);

  for (let i = 0; i < 15; i++) {
    const bit = (bits >>> i) & 1;
    // Copy 1
    if (i < 6) setFunc(i, 8, bit);
    else if (i < 8) setFunc(i + 1, 8, bit);
    else setFunc(size - 15 + i, 8, bit);

    // Copy 2
    if (i < 8) setFunc(8, size - 1 - i, bit);
    else if (i < 9) setFunc(8, 15 - i, bit);
    else setFunc(8, 14 - i, bit);
  }
}

function placeData(matrix, codewords) {
  const { size, modules, isFunc } = matrix;
  let bitIndex = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = right - dc;
        if (isFunc[r][c]) continue;
        let bit = 0;
        if (bitIndex < totalBits) {
          bit = (codewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1;
        }
        modules[r][c] = bit;
        bitIndex++;
      }
    }
    upward = !upward;
  }
}

function maskCondition(mask, r, c) {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function applyMask(matrix, mask) {
  const { size, modules, isFunc } = matrix;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!isFunc[r][c] && maskCondition(mask, r, c)) {
        modules[r][c] ^= 1;
      }
    }
  }
  drawFormat(matrix, mask);
}

function penaltyScore(matrix) {
  const { size, modules } = matrix;
  let penalty = 0;
  let darkCount = 0;

  // Rule 1 & Rule 3 (rows and columns)
  for (let r = 0; r < size; r++) {
    let runColor = modules[r][0];
    let runLen = 0;
    let cRunColor = modules[0][r];
    let cRunLen = 0;

    for (let c = 0; c < size; c++) {
      const rv = modules[r][c];
      if (rv) darkCount++;
      if (rv === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = rv;
        runLen = 1;
      }

      const cv = modules[c][r];
      if (cv === cRunColor) {
        cRunLen++;
      } else {
        if (cRunLen >= 5) penalty += 3 + (cRunLen - 5);
        cRunColor = cv;
        cRunLen = 1;
      }

      if (c <= size - 11) {
        if (matchesFinderLike(modules, r, c, true)) penalty += 40;
        if (matchesFinderLike(modules, c, r, false)) penalty += 40;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
    if (cRunLen >= 5) penalty += 3 + (cRunLen - 5);
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }

  // Rule 4: dark ratio
  const percent = (darkCount * 100) / (size * size);
  const prev5 = Math.floor(Math.abs(percent - 50) / 5);
  penalty += prev5 * 10;

  return penalty;
}

function matchesFinderLike(modules, r, c, horizontal) {
  const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
  const p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
  let m1 = true;
  let m2 = true;
  for (let i = 0; i < 11; i++) {
    const val = horizontal ? modules[r][c + i] : modules[r + i][c];
    if (val !== p1[i]) m1 = false;
    if (val !== p2[i]) m2 = false;
    if (!m1 && !m2) return false;
  }
  return true;
}

/**
 * Tạo ma trận QR (0 = sáng, 1 = tối).
 * Trả về { size, modules, version } hoặc null nếu chuỗi quá dài (>1003 bytes).
 */
export function encodeQR(text) {
  const bytes = new TextEncoder().encode(String(text));
  const version = selectVersion(bytes.length);
  if (version < 0) return null;

  const dataCW = buildDataCodewords(bytes, version);
  const interleaved = interleaveCodewords(dataCW, version);

  const matrix = createMatrix(version);
  placeData(matrix, interleaved);

  let bestMask = 0;
  let bestPenalty = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(matrix, mask);
    const score = penaltyScore(matrix);
    if (score < bestPenalty) {
      bestPenalty = score;
      bestMask = mask;
    }
    applyMask(matrix, mask); // hoàn nguyên
  }

  applyMask(matrix, bestMask);
  return {
    version,
    size: matrix.size,
    modules: matrix.modules,
  };
}

/** Vẽ mã QR lên bất kỳ CanvasRenderingContext2D nào. */
export function drawQR(ctx, qr, x, y, drawSize, { dark = '#1a050d', light = '#fffaf0', quiet = 3 } = {}) {
  if (!qr) return;
  const total = qr.size + quiet * 2;
  const cell = drawSize / total;

  ctx.save();
  ctx.fillStyle = light;
  ctx.fillRect(x, y, drawSize, drawSize);

  ctx.fillStyle = dark;
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (!qr.modules[r][c]) continue;
      // Dùng Math.ceil nhẹ để tránh kẽ hở subpixel
      const px = x + (c + quiet) * cell;
      const py = y + (r + quiet) * cell;
      ctx.fillRect(px, py, Math.ceil(cell * 10) / 10, Math.ceil(cell * 10) / 10);
    }
  }
  ctx.restore();
}

/** Vẽ mã QR sắc nét ra canvas riêng. */
export function renderQRCanvas(text, pixelSize = 320, colors = {}) {
  const qr = encodeQR(text);
  if (!qr) return null;

  const canvas = document.createElement('canvas');
  canvas.width = pixelSize;
  canvas.height = pixelSize;
  const ctx = canvas.getContext('2d');
  drawQR(ctx, qr, 0, 0, pixelSize, colors);
  return canvas;
}
