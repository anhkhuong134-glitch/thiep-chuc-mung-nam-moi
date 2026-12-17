/**
 * share.js — chia sẻ link qua Web Share API, sao chép lời chúc và tải mã QR.
 */

import { CARD, shareURL } from './config.js';
import { renderQRCanvas } from './qrcode.js';
import { downloadBlob, slugify } from './util.js';

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* rơi xuống fallback */
    }
  }

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '-1000px';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();

  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }

  area.remove();
  return ok;
}

export function formatGreetingText(card) {
  const lines = [
    `🧧 Thiệp Xuân ${CARD.year} · ${CARD.zodiac}`,
    `Gửi ${card.to},`,
    card.message,
  ];
  if (card.gift) lines.push(`🎁 Kèm quà bí mật: mở thiệp để xem nhé!`);
  lines.push(`— ${card.from}`);
  lines.push(`✨ Mở thiệp pháo hoa: ${shareURL(card)}`);
  return lines.join('\n\n');
}

/** Trả về 'shared' | 'copied' | 'cancelled' | 'failed'. */
export async function shareCard(card) {
  const url = shareURL(card);

  if (navigator.share) {
    try {
      await navigator.share({
        title: `Thiệp Xuân ${CARD.year}`,
        text: `${card.from} gửi ${card.to} một tấm thiệp xuân ${CARD.zodiac}.`,
        url,
      });
      return 'shared';
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled';
    }
  }

  return (await copyText(url)) ? 'copied' : 'failed';
}

export async function downloadQRCodePNG(card) {
  const url = shareURL(card);
  const qrCanvas = renderQRCanvas(url, 480, { dark: '#2a0713', light: '#fffaf0', quiet: 4 });
  if (!qrCanvas) throw new Error('Liên kết quá dài để tạo mã QR');

  const blob = await new Promise((resolve) => qrCanvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Không tạo được ảnh QR');
  downloadBlob(blob, `qr-thiep-xuan-${CARD.year}-${slugify(card.to)}.png`);
}
