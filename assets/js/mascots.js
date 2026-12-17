/**
 * mascots.js — 5 linh vật Chibi Tết 2027 (SVG tương tác + vẽ lên Canvas PNG).
 */

export const MASCOTS = {
  goat: {
    id: 'goat',
    name: 'Bé Dê 2027',
    badge: '🐑',
    quotes: [
      'Mùi~ Mùi~ Chúc bạn năm 2027 tiền đầy túi, tim đầy yêu thương nha! 🧧',
      'Hí hí, năm Đinh Mùi chúc bạn lúc nào cũng dễ thương và may mắn! 🌸',
      'Boop mình một cái là cả năm hên xỉu luôn á! ✨',
      'Đừng quên thả đèn trời điều ước và gieo quẻ xem vận may nè! 🎋',
    ],
  },
  cat: {
    id: 'cat',
    name: 'Mèo Thần Tài',
    badge: '🐱',
    quotes: [
      'Meow~ Vẫy tay gọi tiền tài, may mắn gõ cửa nhà bạn nè! 💰',
      'Chúc bạn năm mới công việc suôn sẻ, ví lúc nào cũng rủng rỉnh nha! ✨',
      'Meow meow~ Gửi bạn ngàn cái ôm ấm áp đầu xuân! 💖',
      'Chạm vào bầu trời để bắn pháo hoa rực rỡ cùng mình nào! 🎆',
    ],
  },
  banhchung: {
    id: 'banhchung',
    name: 'Bé Bánh Chưng',
    badge: '🟩',
    quotes: [
      'Vuông vắn đáng yêu như mình: chúc nhà bạn luôn sum vầy ấm áp! 🏡',
      'Tết đến rồi, ăn ngon ngủ kỹ và đừng lo deadline nữa nha! 😋',
      'Chúc bạn một năm mới tròn đầy hạnh phúc, trong ấm ngoài êm! 💛',
      'Bóc thử bao lì xì xem hôm nay bạn trúng số may mắn nào nhen! 🧧',
    ],
  },
  lantern: {
    id: 'lantern',
    name: 'Bé Lồng Đèn',
    badge: '🏮',
    quotes: [
      'Lung linh tỏa sáng! Chúc bạn năm mới rực rỡ như đêm hội hoa đăng! ✨',
      'Mọi nỗi buồn năm cũ bay lên trời hết, chỉ giữ lại niềm vui thôi nha! 🌸',
      'Thả thêm một chiếc đèn ước nguyện cùng mình lên trời đêm đi nè! 🏮',
      'Chúc bạn bình an, đi đâu cũng có ánh sáng ấm áp dẫn lối! 💛',
    ],
  },
  lion: {
    id: 'lion',
    name: 'Bé Lân Nhí',
    badge: '🦁',
    quotes: [
      'Tùng cheng! Múa lân khai xuân, rước đại cát đại lợi về nhà bạn! 🥁',
      'Năm mới mạnh khỏe như lân, mọi thử thách đều vượt qua dễ ợt! 💪',
      'Tùng tùng cheng! Bấm Đại pháo để xem pháo hoa hoành tráng đi nào! 🎆',
      'Chúc bạn phát tài phát lộc, vạn sự hanh thông cả năm 2027! 🌟',
    ],
  },
};

export function resolveMascot(id) {
  return MASCOTS[id] ? id : 'goat';
}

export function randomMascotQuote(id) {
  const m = MASCOTS[resolveMascot(id)];
  return m.quotes[Math.floor(Math.random() * m.quotes.length)];
}

/** Tạo SVG chibi siêu cute kích thước viewBox 0 0 120 120. */
export function mascotSVG(id) {
  const key = resolveMascot(id);

  switch (key) {
    case 'cat':
      return `<svg class="chibi__svg" viewBox="0 0 120 120" aria-hidden="true">
        <g class="chibi__body">
          <path d="M28 48 L22 18 L50 32 Z" fill="#fffaf2" stroke="#5c2838" stroke-width="3" stroke-linejoin="round"/>
          <path d="M30 42 L26 24 L44 33 Z" fill="#ffb3c6"/>
          <path d="M92 48 L98 18 L70 32 Z" fill="#fffaf2" stroke="#5c2838" stroke-width="3" stroke-linejoin="round"/>
          <path d="M90 42 L94 24 L76 33 Z" fill="#ffb3c6"/>
          <ellipse cx="60" cy="88" rx="31" ry="24" fill="#fffaf2" stroke="#5c2838" stroke-width="3"/>
          <ellipse cx="60" cy="58" rx="38" ry="31" fill="#fffaf2" stroke="#5c2838" stroke-width="3"/>
          <circle cx="60" cy="36" r="7" fill="#ffd97d" stroke="#5c2838" stroke-width="2"/>
          <g class="chibi__eyes">
            <circle cx="44" cy="56" r="6" fill="#3b1622"/>
            <circle cx="42" cy="54" r="2.3" fill="#ffffff"/>
            <circle cx="46" cy="58.5" r="1.1" fill="#ffffff"/>
            <circle cx="76" cy="56" r="6" fill="#3b1622"/>
            <circle cx="74" cy="54" r="2.3" fill="#ffffff"/>
            <circle cx="78" cy="58.5" r="1.1" fill="#ffffff"/>
          </g>
          <ellipse cx="33" cy="64" rx="6.5" ry="3.8" fill="#ff8fab" opacity=".75"/>
          <ellipse cx="87" cy="64" rx="6.5" ry="3.8" fill="#ff8fab" opacity=".75"/>
          <polygon points="60,60 56.5,63.5 63.5,63.5" fill="#ff7597"/>
          <path d="M53 66 Q56.5 70 60 66 Q63.5 70 67 66" fill="none" stroke="#5c2838" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M22 57 L31 59 M21 63 L31 63 M98 57 L89 59 M99 63 L89 63" stroke="#5c2838" stroke-width="2" stroke-linecap="round" opacity=".55"/>
          <path d="M36 82 Q60 90 84 82" fill="none" stroke="#ff4d6d" stroke-width="6" stroke-linecap="round"/>
          <circle cx="60" cy="87" r="6.5" fill="#ffd97d" stroke="#5c2838" stroke-width="2.2"/>
          <circle cx="60" cy="88" r="1.6" fill="#5c2838"/>
          <ellipse cx="94" cy="70" rx="9" ry="12" transform="rotate(-18 94 70)" fill="#fffaf2" stroke="#5c2838" stroke-width="2.8"/>
          <ellipse cx="32" cy="92" rx="10" ry="8" fill="#fffaf2" stroke="#5c2838" stroke-width="2.6"/>
          <rect x="46" y="94" width="28" height="17" rx="5" fill="#ffd97d" stroke="#5c2838" stroke-width="2.2"/>
          <text x="60" y="106" text-anchor="middle" font-size="10" font-weight="800" fill="#a10f28">福</text>
        </g>
      </svg>`;

    case 'banhchung':
      return `<svg class="chibi__svg" viewBox="0 0 120 120" aria-hidden="true">
        <g class="chibi__body">
          <g transform="translate(88 26) scale(.9)">
            <circle cx="0" cy="-7" r="5" fill="#ffd97d" stroke="#5c2838" stroke-width="1.8"/>
            <circle cx="6.5" cy="-2" r="5" fill="#ffd97d" stroke="#5c2838" stroke-width="1.8"/>
            <circle cx="4" cy="5.5" r="5" fill="#ffd97d" stroke="#5c2838" stroke-width="1.8"/>
            <circle cx="-4" cy="5.5" r="5" fill="#ffd97d" stroke="#5c2838" stroke-width="1.8"/>
            <circle cx="-6.5" cy="-2" r="5" fill="#ffd97d" stroke="#5c2838" stroke-width="1.8"/>
            <circle cx="0" cy="0" r="3" fill="#ff7597"/>
          </g>
          <rect x="24" y="28" width="72" height="72" rx="18" fill="#66bb6a" stroke="#2d4d2c" stroke-width="3.2"/>
          <rect x="30" y="34" width="60" height="60" rx="13" fill="#81c784"/>
          <rect x="55" y="28" width="10" height="72" fill="#ffe082" opacity=".92"/>
          <rect x="24" y="59" width="72" height="10" fill="#ffe082" opacity=".92"/>
          <ellipse cx="52" cy="24" rx="8" ry="5" transform="rotate(-18 52 24)" fill="#ffe082" stroke="#5c2838" stroke-width="2"/>
          <ellipse cx="68" cy="24" rx="8" ry="5" transform="rotate(18 68 24)" fill="#ffe082" stroke="#5c2838" stroke-width="2"/>
          <circle cx="60" cy="25" r="4.5" fill="#ff5c72" stroke="#5c2838" stroke-width="2"/>
          <rect x="33" y="42" width="54" height="42" rx="14" fill="#a5d6a7" stroke="#2d4d2c" stroke-width="2"/>
          <g class="chibi__eyes">
            <circle cx="46" cy="60" r="5.5" fill="#2d1924"/>
            <circle cx="44.2" cy="58" r="2.2" fill="#ffffff"/>
            <circle cx="48" cy="62" r="1" fill="#ffffff"/>
            <circle cx="74" cy="60" r="5.5" fill="#2d1924"/>
            <circle cx="72.2" cy="58" r="2.2" fill="#ffffff"/>
            <circle cx="76" cy="62" r="1" fill="#ffffff"/>
          </g>
          <ellipse cx="38" cy="68" rx="5.5" ry="3.2" fill="#ff8fab" opacity=".82"/>
          <ellipse cx="82" cy="68" rx="5.5" ry="3.2" fill="#ff8fab" opacity=".82"/>
          <path d="M55 68 Q60 74 65 68" fill="none" stroke="#2d1924" stroke-width="2.5" stroke-linecap="round"/>
          <ellipse cx="20" cy="70" rx="7" ry="5.5" fill="#81c784" stroke="#2d4d2c" stroke-width="2.6"/>
          <ellipse cx="100" cy="70" rx="7" ry="5.5" fill="#81c784" stroke="#2d4d2c" stroke-width="2.6"/>
          <ellipse cx="44" cy="103" rx="8" ry="5.5" fill="#ffd97d" stroke="#2d4d2c" stroke-width="2.5"/>
          <ellipse cx="76" cy="103" rx="8" ry="5.5" fill="#ffd97d" stroke="#2d4d2c" stroke-width="2.5"/>
        </g>
      </svg>`;

    case 'lantern':
      return `<svg class="chibi__svg" viewBox="0 0 120 120" aria-hidden="true">
        <g class="chibi__body">
          <path d="M52 18 Q60 8 68 18" fill="none" stroke="#ffd97d" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M54 94 L50 112 M60 94 L60 114 M66 94 L70 112" stroke="#ffd97d" stroke-width="3" stroke-linecap="round"/>
          <circle cx="60" cy="95" r="4.5" fill="#ffd97d" stroke="#5c2838" stroke-width="2"/>
          <ellipse cx="60" cy="58" rx="38" ry="32" fill="#ff4d6d" stroke="#5c1324" stroke-width="3.2"/>
          <ellipse cx="60" cy="58" rx="23" ry="32" fill="#ff6b85" opacity=".45"/>
          <rect x="42" y="21" width="36" height="8" rx="4" fill="#ffd97d" stroke="#5c1324" stroke-width="2.4"/>
          <rect x="44" y="86" width="32" height="8" rx="4" fill="#ffd97d" stroke="#5c1324" stroke-width="2.4"/>
          <g class="chibi__eyes">
            <circle cx="45" cy="56" r="5.6" fill="#3a0a1c"/>
            <circle cx="43.2" cy="54" r="2.2" fill="#ffffff"/>
            <circle cx="75" cy="56" r="5.6" fill="#3a0a1c"/>
            <circle cx="73.2" cy="54" r="2.2" fill="#ffffff"/>
          </g>
          <ellipse cx="35" cy="64" rx="6" ry="3.4" fill="#ffe0eb" opacity=".8"/>
          <ellipse cx="85" cy="64" rx="6" ry="3.4" fill="#ffe0eb" opacity=".8"/>
          <path d="M54 64 Q60 70 66 64" fill="none" stroke="#3a0a1c" stroke-width="2.5" stroke-linecap="round"/>
          <ellipse cx="20" cy="60" rx="6.5" ry="5" transform="rotate(-25 20 60)" fill="#ffd97d" stroke="#5c1324" stroke-width="2.4"/>
          <ellipse cx="100" cy="52" rx="6.5" ry="5" transform="rotate(25 100 52)" fill="#ffd97d" stroke="#5c1324" stroke-width="2.4"/>
        </g>
      </svg>`;

    case 'lion':
      return `<svg class="chibi__svg" viewBox="0 0 120 120" aria-hidden="true">
        <g class="chibi__body">
          <circle cx="30" cy="40" r="12" fill="#fff5d6" stroke="#5c1324" stroke-width="2.6"/>
          <circle cx="90" cy="40" r="12" fill="#fff5d6" stroke="#5c1324" stroke-width="2.6"/>
          <circle cx="24" cy="62" r="11" fill="#fff5d6" stroke="#5c1324" stroke-width="2.6"/>
          <circle cx="96" cy="62" r="11" fill="#fff5d6" stroke="#5c1324" stroke-width="2.6"/>
          <ellipse cx="60" cy="92" rx="28" ry="20" fill="#ff4d6d" stroke="#5c1324" stroke-width="3"/>
          <ellipse cx="60" cy="56" rx="36" ry="30" fill="#ff4d6d" stroke="#5c1324" stroke-width="3"/>
          <path d="M53 26 L60 12 L67 26 Z" fill="#ffd97d" stroke="#5c1324" stroke-width="2.4"/>
          <circle cx="60" cy="12" r="5" fill="#ff8fab" stroke="#5c1324" stroke-width="2"/>
          <ellipse cx="60" cy="62" rx="28" ry="20" fill="#fff6e6"/>
          <g class="chibi__eyes">
            <circle cx="46" cy="56" r="6" fill="#3a0a1c"/>
            <circle cx="44.2" cy="54" r="2.3" fill="#ffffff"/>
            <circle cx="74" cy="56" r="6" fill="#3a0a1c"/>
            <circle cx="72.2" cy="54" r="2.3" fill="#ffffff"/>
          </g>
          <ellipse cx="46" cy="44" rx="9" ry="4" transform="rotate(-12 46 44)" fill="#ffd97d" stroke="#5c1324" stroke-width="1.8"/>
          <ellipse cx="74" cy="44" rx="9" ry="4" transform="rotate(12 74 44)" fill="#ffd97d" stroke="#5c1324" stroke-width="1.8"/>
          <ellipse cx="60" cy="63" rx="6.5" ry="4.8" fill="#36b59f" stroke="#5c1324" stroke-width="2"/>
          <ellipse cx="36" cy="66" rx="5.5" ry="3.2" fill="#ff8fab" opacity=".75"/>
          <ellipse cx="84" cy="66" rx="5.5" ry="3.2" fill="#ff8fab" opacity=".75"/>
          <path d="M53 71 Q60 77 67 71" fill="none" stroke="#5c1324" stroke-width="2.5" stroke-linecap="round"/>
          <rect x="44" y="88" width="32" height="16" rx="6" fill="#ffd97d" stroke="#5c1324" stroke-width="2.2"/>
          <text x="60" y="100" text-anchor="middle" font-size="9.5" font-weight="800" fill="#a10f28">春</text>
        </g>
      </svg>`;

    case 'goat':
    default:
      return `<svg class="chibi__svg" viewBox="0 0 120 120" aria-hidden="true">
        <g class="chibi__body">
          <ellipse cx="22" cy="52" rx="11" ry="7" transform="rotate(-24 22 52)" fill="#fff5e6" stroke="#5c2838" stroke-width="2.8"/>
          <ellipse cx="22" cy="53" rx="6" ry="3.5" transform="rotate(-24 22 53)" fill="#ffb3c6"/>
          <ellipse cx="98" cy="52" rx="11" ry="7" transform="rotate(24 98 52)" fill="#fff5e6" stroke="#5c2838" stroke-width="2.8"/>
          <ellipse cx="98" cy="53" rx="6" ry="3.5" transform="rotate(24 98 53)" fill="#ffb3c6"/>
          <path d="M40 31 Q34 15 44 16 Q49 18 47 29 Z" fill="#f7cf7a" stroke="#5c2838" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M80 31 Q86 15 76 16 Q71 18 73 29 Z" fill="#f7cf7a" stroke="#5c2838" stroke-width="2.5" stroke-linejoin="round"/>
          <ellipse cx="60" cy="89" rx="28" ry="22" fill="#fffaf0" stroke="#5c2838" stroke-width="3"/>
          <ellipse cx="60" cy="57" rx="35" ry="29" fill="#fffaf0" stroke="#5c2838" stroke-width="3"/>
          <circle cx="52" cy="30" r="8" fill="#fff3dc" stroke="#5c2838" stroke-width="2.4"/>
          <circle cx="62" cy="27" r="9" fill="#fffaf0" stroke="#5c2838" stroke-width="2.4"/>
          <circle cx="71" cy="31" r="7" fill="#fff3dc" stroke="#5c2838" stroke-width="2.4"/>
          <ellipse cx="61" cy="34" rx="16" ry="7" fill="#fffaf0"/>
          <g class="chibi__eyes">
            <circle cx="45" cy="56" r="5.8" fill="#3a1622"/>
            <circle cx="43.2" cy="54" r="2.3" fill="#ffffff"/>
            <circle cx="47" cy="58.5" r="1.1" fill="#ffffff"/>
            <circle cx="75" cy="56" r="5.8" fill="#3a1622"/>
            <circle cx="73.2" cy="54" r="2.3" fill="#ffffff"/>
            <circle cx="77" cy="58.5" r="1.1" fill="#ffffff"/>
          </g>
          <ellipse cx="34" cy="64" rx="6" ry="3.5" fill="#ff8fab" opacity=".78"/>
          <ellipse cx="86" cy="64" rx="6" ry="3.5" fill="#ff8fab" opacity=".78"/>
          <ellipse cx="60" cy="61.5" rx="3.2" ry="2.2" fill="#ff8fab"/>
          <path d="M54 65.5 Q57 69 60 65.5 Q63 69 66 65.5" fill="none" stroke="#5c2838" stroke-width="2.3" stroke-linecap="round"/>
          <path d="M36 80 Q60 89 84 80" fill="none" stroke="#ff4d6d" stroke-width="6.5" stroke-linecap="round"/>
          <circle cx="60" cy="86" r="5.5" fill="#ffd97d" stroke="#5c2838" stroke-width="2.2"/>
          <rect x="48" y="92" width="24" height="19" rx="4.5" fill="#ff4d6d" stroke="#5c2838" stroke-width="2.2"/>
          <circle cx="60" cy="101" r="4.5" fill="#ffd97d"/>
          <ellipse cx="44" cy="96" rx="7" ry="5.5" fill="#fffaf0" stroke="#5c2838" stroke-width="2.4"/>
          <ellipse cx="76" cy="96" rx="7" ry="5.5" fill="#fffaf0" stroke="#5c2838" stroke-width="2.4"/>
        </g>
      </svg>`;
  }
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Vẽ chibi mascot trực tiếp lên Canvas PNG xuất thiệp. */
export function drawMascotOnCanvas(ctx, id, cx, cy, scale = 1) {
  const key = resolveMascot(id);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const outline = '#5c2030';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const drawFace = (eyeY = 0, cheekColor = 'rgba(255, 138, 172, 0.78)', mouthW = true) => {
    for (const sx of [-15, 15]) {
      ctx.fillStyle = '#3a1420';
      ctx.beginPath();
      ctx.arc(sx, eyeY, 5.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx - 1.8, eyeY - 2, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(sx + 2, eyeY + 2, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = cheekColor;
    for (const bx of [-25, 25]) {
      ctx.beginPath();
      ctx.ellipse(bx, eyeY + 8, 5.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    if (mouthW) {
      ctx.moveTo(-6, eyeY + 9);
      ctx.quadraticCurveTo(-3, eyeY + 13, 0, eyeY + 9);
      ctx.quadraticCurveTo(3, eyeY + 13, 6, eyeY + 9);
    } else {
      ctx.moveTo(-6, eyeY + 8);
      ctx.quadraticCurveTo(0, eyeY + 14, 6, eyeY + 8);
    }
    ctx.stroke();
  };

  if (key === 'cat') {
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#fffaf2';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dir * 30, -8);
      ctx.lineTo(dir * 36, -38);
      ctx.lineTo(dir * 10, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffb3c6';
      ctx.beginPath();
      ctx.moveTo(dir * 27, -14);
      ctx.lineTo(dir * 32, -32);
      ctx.lineTo(dir * 15, -23);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fffaf2';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 29, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd97d';
    ctx.beginPath();
    ctx.arc(0, -19, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawFace(-1, 'rgba(255, 138, 172, 0.76)', true);

    ctx.strokeStyle = '#ff4d6d';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-20, 24);
    ctx.quadraticCurveTo(0, 31, 20, 24);
    ctx.stroke();
    ctx.fillStyle = '#ffd97d';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 28, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (key === 'banhchung') {
    ctx.fillStyle = '#66bb6a';
    ctx.strokeStyle = '#2d4d2c';
    ctx.lineWidth = 3;
    roundRect(ctx, -34, -30, 68, 66, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe082';
    ctx.fillRect(-5, -30, 10, 66);
    ctx.fillRect(-34, -2, 68, 10);

    ctx.fillStyle = '#a5d6a7';
    roundRect(ctx, -25, -17, 50, 38, 12);
    ctx.fill();
    ctx.stroke();

    drawFace(0, 'rgba(255, 138, 172, 0.8)', false);
  } else if (key === 'lantern') {
    ctx.strokeStyle = '#ffd97d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 32);
    ctx.lineTo(-9, 46);
    ctx.moveTo(0, 32);
    ctx.lineTo(0, 48);
    ctx.moveTo(6, 32);
    ctx.lineTo(9, 46);
    ctx.stroke();

    ctx.fillStyle = '#ff4d6d';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 2, 36, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd97d';
    roundRect(ctx, -17, -33, 34, 8, 4);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, -15, 29, 30, 8, 4);
    ctx.fill();
    ctx.stroke();

    drawFace(0, 'rgba(255, 224, 235, 0.78)', false);
  } else if (key === 'lion') {
    for (const [bx, by] of [[-28, -16], [28, -16], [-32, 6], [32, 6]]) {
      ctx.fillStyle = '#fff5d6';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#ff4d6d';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff6e6';
    ctx.beginPath();
    ctx.ellipse(0, 6, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd97d';
    ctx.beginPath();
    ctx.moveTo(-7, -26);
    ctx.lineTo(0, -40);
    ctx.lineTo(7, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawFace(0, 'rgba(255, 138, 172, 0.75)', false);
    ctx.fillStyle = '#36b59f';
    ctx.beginPath();
    ctx.ellipse(0, 6, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 35, -3);
      ctx.rotate(dir * 0.42);
      ctx.fillStyle = '#fff5e6';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#f7cf7a';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(dir * 16, -30, 5, 9, dir * -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const [hx, hy, hr] of [[-9, -27, 7.5], [0, -29, 8.5], [9, -27, 7]]) {
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.ellipse(0, -20, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    drawFace(-1, 'rgba(255, 138, 172, 0.78)', true);

    ctx.strokeStyle = '#ff4d6d';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-20, 23);
    ctx.quadraticCurveTo(0, 30, 20, 23);
    ctx.stroke();

    ctx.fillStyle = '#ffd97d';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 27, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}
