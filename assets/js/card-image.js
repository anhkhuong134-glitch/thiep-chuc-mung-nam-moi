/**
 * card-image.js — xuất tấm thiệp chibi thành PNG (4:5 hoặc 9:16) kèm linh vật,
 * đường viền chỉ khâu dễ thương, ấn triện và tùy chọn gắn mã QR.
 */

import { CARD, SEALS, THEMES, resolveSeal, resolveTheme, shareURL, yearLabel } from './config.js';
import { drawMascotOnCanvas } from './mascots.js';
import { drawQR, encodeQR } from './qrcode.js';
import { downloadBlob, slugify, wrapLines } from './util.js';

const FORMATS = {
  portrait: { w: 1080, h: 1350 },
  story: { w: 1080, h: 1920 },
};

export async function renderCardPNG(card, { format = 'portrait', includeQR = true } = {}) {
  if (document.fonts) {
    try {
      await Promise.all([
        document.fonts.load('800 98px "Nunito"'),
        document.fonts.load('600 30px "Quicksand"'),
        document.fonts.load('700 42px "Mali"'),
        document.fonts.ready,
      ]);
    } catch {
      /* fallback */
    }
  }

  const dim = FORMATS[format] ?? FORMATS.portrait;
  const W = dim.w;
  const H = dim.h;
  const isStory = format === 'story';
  const yShift = isStory ? 210 : 0;

  const theme = THEMES[resolveTheme(card.theme)];
  const seal = SEALS[resolveSeal(card.seal)];
  const pal = theme.png;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  drawBackground(ctx, W, H, pal, yShift);
  drawSparkles(ctx, W, H);
  drawBorder(ctx, W, H, pal);
  drawBlossoms(ctx, W, H, pal);

  // Linh vật Chibi ở đầu thiệp
  drawMascotOnCanvas(ctx, card.buddy, W / 2, 168 + yShift, 1.48);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  const toLabel = card.to.length > 26 ? `${card.to.slice(0, 25)}…` : card.to;

  ctx.font = '700 25px "Quicksand", sans-serif';
  ctx.fillStyle = 'rgba(255, 247, 234, 0.68)';
  drawSpaced(ctx, `GỬI ${toLabel.toUpperCase()}`, W / 2, 268 + yShift, 6);

  const gold = ctx.createLinearGradient(250, 290 + yShift, 830, 540 + yShift);
  const stops = [0, 0.35, 0.58, 0.8, 1];
  pal.goldGrad.forEach((color, idx) => gold.addColorStop(stops[idx], color));

  ctx.fillStyle = gold;
  ctx.font = '800 100px "Nunito", "Quicksand", sans-serif';
  ctx.fillText('Chúc Mừng', W / 2, 372 + yShift);
  ctx.fillText('Năm Mới', W / 2, 478 + yShift);

  drawCuteDivider(ctx, W / 2, 536 + yShift, pal.accent);

  ctx.font = '700 25px "Quicksand", sans-serif';
  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = 0.9;
  drawSpaced(ctx, yearLabel().toUpperCase(), W / 2, 594 + yShift, 4);
  ctx.globalAlpha = 1;

  ctx.font = '600 30px "Quicksand", sans-serif';
  ctx.fillStyle = 'rgba(255, 248, 240, 0.92)';
  const allLines = wrapLines(ctx, card.message, 780);
  const maxLines = isStory ? 7 : 6;
  const shown = allLines.slice(0, maxLines);
  if (allLines.length > shown.length) {
    shown[shown.length - 1] = `${shown[shown.length - 1].replace(/[.,;:!?…]+$/, '')}…`;
  }

  let lineY = 682 + yShift;
  for (const line of shown) {
    ctx.fillText(line, W / 2, lineY);
    lineY += 48;
  }

  const signY = Math.min(lineY + 72, H - (isStory ? 440 : 255));
  ctx.font = '700 42px "Mali", "Quicksand", cursive';
  ctx.fillStyle = pal.goldGrad[1];
  ctx.fillText(`— ${card.from} —`, W / 2, signY);

  drawSealChop(ctx, W / 2, signY + 66, seal.char, pal.accent);

  const qr = includeQR ? encodeQR(shareURL(card)) : null;
  if (qr) {
    const qrSize = 112;
    const qrX = W - 92 - qrSize;
    const qrY = H - 102 - qrSize;

    ctx.save();
    roundRectPath(ctx, qrX - 8, qrY - 8, qrSize + 16, qrSize + 16, 16);
    ctx.fillStyle = 'rgba(255, 250, 242, 0.96)';
    ctx.fill();
    drawQR(ctx, qr, qrX, qrY, qrSize, { dark: '#360d1c', light: '#fffaf2', quiet: 2 });

    ctx.font = '700 14px "Quicksand", sans-serif';
    ctx.fillStyle = 'rgba(255, 247, 234, 0.56)';
    ctx.textAlign = 'center';
    ctx.fillText('Quét xem pháo hoa ✨', qrX + qrSize / 2, qrY + qrSize + 28);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.font = '700 20px "Quicksand", sans-serif';
  ctx.fillStyle = 'rgba(255, 247, 234, 0.42)';
  drawSpaced(ctx, `THIỆP XUÂN ${CARD.year} ♡`, W / 2, H - 104, 6);

  return canvas;
}

export async function downloadCardPNG(card, options = {}) {
  const canvas = await renderCardPNG(card, options);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Không tạo được PNG');

  const suffix = options.format === 'story' ? '-story' : '';
  downloadBlob(blob, `thiep-xuan-${CARD.year}-${slugify(card.to)}${suffix}.png`);
}

function drawBackground(ctx, W, H, pal, yShift) {
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, pal.bg[0]);
  bg.addColorStop(0.45, pal.bg[1]);
  bg.addColorStop(1, pal.bg[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, H * 0.08, 20, W / 2, H * 0.08, W * 0.95);
  glow.addColorStop(0, 'rgba(255, 215, 166, 0.22)');
  glow.addColorStop(0.38, pal.glow);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const halo = ctx.createRadialGradient(W / 2, 340 + yShift, 0, W / 2, 340 + yShift, 430);
  halo.addColorStop(0, pal.halo);
  halo.addColorStop(1, 'rgba(255, 214, 140, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);
}

function drawSparkles(ctx, W, H) {
  let seed = 2027;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < 76; i++) {
    const x = nextRand() * (W - 160) + 80;
    const y = nextRand() * (H - 300) + 100;
    const r = nextRand() * 2 + 0.7;
    const alpha = nextRand() * 0.45 + 0.16;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = nextRand() < 0.3 ? '#ffc2d6' : '#fff6d8';

    if (i % 7 === 0) {
      const s = r * 4.5;
      ctx.beginPath();
      ctx.moveTo(x, y - s);
      ctx.quadraticCurveTo(x, y, x + s, y);
      ctx.quadraticCurveTo(x, y, x, y + s);
      ctx.quadraticCurveTo(x, y, x - s, y);
      ctx.quadraticCurveTo(x, y, x, y - s);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawBorder(ctx, W, H, pal) {
  roundRectPath(ctx, 44, 44, W - 88, H - 88, 52);
  ctx.strokeStyle = pal.accent;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, 64, 64, W - 128, H - 128, 38);
  ctx.setLineDash([12, 10]);
  ctx.globalAlpha = 0.36;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawBlossoms(ctx, W, H, pal) {
  drawSprig(ctx, 58, 46, 1.06, 1, 1, pal);
  drawSprig(ctx, W - 58, 46, 1.06, -1, 1, pal);
  drawSprig(ctx, 58, H - 46, 1.06, 1, -1, pal);
  drawSprig(ctx, W - 58, H - 46, 1.06, -1, -1, pal);
}

function drawSprig(ctx, x, y, scale, mirrorX, mirrorY, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * mirrorX, scale * mirrorY);

  ctx.strokeStyle = pal.branchColor;
  ctx.lineCap = 'round';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.bezierCurveTo(36, 178, 44, 140, 76, 112);
  ctx.bezierCurveTo(104, 88, 142, 82, 172, 56);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(66, 124);
  ctx.bezierCurveTo(82, 146, 100, 162, 126, 176);
  ctx.stroke();

  drawFlower(ctx, 76, 112, 18, pal.petalColor, pal.centerColor);
  drawFlower(ctx, 158, 64, 14, pal.petalAlt, pal.centerColor);
  drawFlower(ctx, 116, 168, 12, pal.petalColor, pal.centerColor);
  drawFlower(ctx, 34, 188, 10, pal.petalAlt, pal.centerColor);

  ctx.restore();
}

function drawFlower(ctx, x, y, radius, color, centerColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;

  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(angle) * radius * 0.78,
      Math.sin(angle) * radius * 0.78,
      radius * 0.65,
      radius * 0.46,
      angle,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSealChop(ctx, x, y, char, accent) {
  const s = 54;
  ctx.save();
  ctx.translate(x, y);
  roundRectPath(ctx, -s / 2, -s / 2, s, s, 16);
  ctx.fillStyle = '#ff4d6d';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.fillStyle = '#fff9ea';
  ctx.font = '800 28px "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, 0, 1);
  ctx.restore();
}

function drawCuteDivider(ctx, x, y, accent) {
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.62;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(x - 160, y);
  ctx.lineTo(x - 28, y);
  ctx.moveTo(x + 28, y);
  ctx.lineTo(x + 160, y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Trái tim nhỏ ở giữa
  ctx.globalAlpha = 1;
  ctx.translate(x, y);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(13, -2, 9, -13, 0, -4);
  ctx.bezierCurveTo(-9, -13, -13, -2, 0, 8);
  ctx.fill();
  ctx.restore();
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSpaced(ctx, text, x, y, spacing) {
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(text, x, y);
    ctx.letterSpacing = '0px';
    return;
  }

  const chars = [...text];
  let total = 0;
  for (const char of chars) total += ctx.measureText(char).width + spacing;
  total -= spacing;

  const previousAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  let cursor = x - total / 2;
  for (const char of chars) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + spacing;
  }
  ctx.textAlign = previousAlign;
}
