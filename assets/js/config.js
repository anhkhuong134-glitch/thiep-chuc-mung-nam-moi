/**
 * config.js — cấu hình tấm thiệp, chủ đề cute, linh vật chibi, ấn triện và URL.
 */

import { randomWish } from './wishes.js';
import { resolveMascot } from './mascots.js';

export const CARD = {
  year: 2027,
  zodiac: 'Đinh Mùi',
  targetISO: '2027-02-06T00:00:00+07:00',
};

export const THEMES = {
  lacquer: {
    id: 'lacquer',
    name: 'Dâu Đỏ Tết',
    swatch: ['#ff4d6d', '#ffe082'],
    petalMode: 'mixed',
    nebula: ['rgba(255, 110, 155, 0.25)', 'rgba(138, 42, 108, 0.14)'],
    png: {
      bg: ['#691938', '#440e27', '#26081a'],
      glow: 'rgba(255, 108, 148, 0.2)',
      halo: 'rgba(255, 224, 175, 0.16)',
      accent: '#ffe082',
      goldGrad: ['#fff8dc', '#ffe082', '#ffffff', '#ff9ebb', '#ffe082'],
      petalColor: 'rgba(255, 186, 208, 0.96)',
      petalAlt: 'rgba(255, 222, 146, 0.92)',
      centerColor: 'rgba(255, 217, 125, 0.98)',
      branchColor: 'rgba(148, 72, 52, 0.85)',
    },
  },
  apricot: {
    id: 'apricot',
    name: 'Mai Vàng Nắng',
    swatch: ['#ffd166', '#8d3b24'],
    petalMode: 'gold',
    nebula: ['rgba(245, 165, 62, 0.24)', 'rgba(128, 52, 26, 0.14)'],
    png: {
      bg: ['#5c2b14', '#3b190d', '#210c07'],
      glow: 'rgba(255, 196, 84, 0.18)',
      halo: 'rgba(255, 232, 148, 0.16)',
      accent: '#ffe082',
      goldGrad: ['#fff9db', '#ffe082', '#ffffff', '#ffb74d', '#ffe082'],
      petalColor: 'rgba(255, 224, 112, 0.96)',
      petalAlt: 'rgba(255, 240, 168, 0.92)',
      centerColor: 'rgba(242, 118, 48, 0.96)',
      branchColor: 'rgba(130, 74, 38, 0.88)',
    },
  },
  peach: {
    id: 'peach',
    name: 'Đào Hồng Sữa',
    swatch: ['#ff8fab', '#722854'],
    petalMode: 'pink',
    nebula: ['rgba(255, 130, 180, 0.26)', 'rgba(134, 48, 108, 0.15)'],
    png: {
      bg: ['#6a224d', '#431433', '#24091e'],
      glow: 'rgba(255, 142, 188, 0.2)',
      halo: 'rgba(255, 214, 232, 0.16)',
      accent: '#ffc8dd',
      goldGrad: ['#fff5f8', '#ffc8dd', '#ffffff', '#ffe082', '#ffc8dd'],
      petalColor: 'rgba(255, 178, 206, 0.96)',
      petalAlt: 'rgba(255, 218, 232, 0.92)',
      centerColor: 'rgba(255, 224, 130, 0.98)',
      branchColor: 'rgba(132, 68, 72, 0.84)',
    },
  },
  jade: {
    id: 'jade',
    name: 'Matcha Bích',
    swatch: ['#52b788', '#ffe082'],
    petalMode: 'jade',
    nebula: ['rgba(68, 182, 148, 0.24)', 'rgba(24, 88, 78, 0.14)'],
    png: {
      bg: ['#154f44', '#0d342e', '#071d1a'],
      glow: 'rgba(104, 216, 178, 0.18)',
      halo: 'rgba(255, 238, 176, 0.14)',
      accent: '#ffe082',
      goldGrad: ['#fff9e2', '#ffe082', '#ffffff', '#a7e8cc', '#ffe082'],
      petalColor: 'rgba(255, 246, 224, 0.95)',
      petalAlt: 'rgba(176, 244, 220, 0.9)',
      centerColor: 'rgba(255, 212, 120, 0.96)',
      branchColor: 'rgba(142, 104, 68, 0.84)',
    },
  },
  moonlit: {
    id: 'moonlit',
    name: 'Mộng Mơ Tím',
    swatch: ['#8e7dff', '#ffe082'],
    petalMode: 'starlight',
    nebula: ['rgba(148, 118, 255, 0.25)', 'rgba(72, 52, 148, 0.15)'],
    png: {
      bg: ['#2b215c', '#1c1540', '#100b29'],
      glow: 'rgba(176, 152, 255, 0.2)',
      halo: 'rgba(255, 236, 186, 0.15)',
      accent: '#ffe69a',
      goldGrad: ['#ffffff', '#ffe69a', '#f2e8ff', '#ffb5d8', '#ffe69a'],
      petalColor: 'rgba(255, 234, 178, 0.94)',
      petalAlt: 'rgba(232, 212, 255, 0.92)',
      centerColor: 'rgba(255, 198, 112, 0.96)',
      branchColor: 'rgba(128, 106, 130, 0.84)',
    },
  },
};

export const SEALS = {
  phuc: { id: 'phuc', char: '福', label: 'Phúc', meaning: 'Phúc đức đủ đầy' },
  loc: { id: 'loc', char: '祿', label: 'Lộc', meaning: 'Tài lộc rủng rỉnh' },
  tho: { id: 'tho', char: '壽', label: 'Thọ', meaning: 'Bình an trường thọ' },
  xuan: { id: 'xuan', char: '春', label: 'Xuân', meaning: 'Xuân sang rạng rỡ' },
  an: { id: 'an', char: '安', label: 'An', meaning: 'Tâm an vạn sự lành' },
  tai: { id: 'tai', char: '財', label: 'Tài', meaning: 'Phát tài phát lộc' },
  duyen: { id: 'duyen', char: '緣', label: 'Duyên', meaning: 'Duyên lành sum vầy' },
};

const STORAGE_KEY = 'thiep-xuan:v1';
const LIMITS = { to: 40, from: 40, message: 240, gift: 120 };

function clean(value, max) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function resolveTheme(id) {
  return THEMES[id] ? id : 'lacquer';
}

export function resolveSeal(id) {
  return SEALS[id] ? id : 'phuc';
}

function readCache() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Đọc thiệp từ URL trước, sau đó tới bản lưu trên máy. */
export function loadCard() {
  const params = new URLSearchParams(window.location.search);
  const hasUrlCard =
    params.has('to') ||
    params.has('from') ||
    params.has('msg') ||
    params.has('theme') ||
    params.has('seal') ||
    params.has('buddy') ||
    params.has('gift');

  const cached = hasUrlCard ? {} : (readCache() ?? {});

  const to = clean(params.get('to'), LIMITS.to) || clean(cached.to, LIMITS.to) || 'bạn';
  const from = clean(params.get('from'), LIMITS.from) || clean(cached.from, LIMITS.from) || 'một người bạn';
  const message =
    clean(params.get('msg'), LIMITS.message) ||
    clean(cached.message, LIMITS.message) ||
    randomWish();
  const theme = resolveTheme(params.get('theme') || cached.theme);
  const seal = resolveSeal(params.get('seal') || cached.seal);
  const buddy = resolveMascot(params.get('buddy') || cached.buddy);
  const gift = clean(params.get('gift'), LIMITS.gift) || clean(cached.gift, LIMITS.gift) || '';

  return { to, from, message, theme, seal, buddy, gift };
}

export function saveCard(card) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        to: clean(card.to, LIMITS.to),
        from: clean(card.from, LIMITS.from),
        message: clean(card.message, LIMITS.message),
        theme: resolveTheme(card.theme),
        seal: resolveSeal(card.seal),
        buddy: resolveMascot(card.buddy),
        gift: clean(card.gift, LIMITS.gift),
      }),
    );
  } catch {
    /* Chế độ riêng tư có thể chặn localStorage — bỏ qua. */
  }
}

export function normalizeCard(card) {
  return {
    to: clean(card.to, LIMITS.to) || 'bạn',
    from: clean(card.from, LIMITS.from) || 'một người bạn',
    message: clean(card.message, LIMITS.message) || randomWish(),
    theme: resolveTheme(card.theme),
    seal: resolveSeal(card.seal),
    buddy: resolveMascot(card.buddy),
    gift: clean(card.gift, LIMITS.gift),
  };
}

export function yearLabel() {
  return `Xuân ${CARD.zodiac} · ${CARD.year}`;
}

/** Link chia sẻ mang theo đúng nội dung đang xem. */
export function shareURL(card) {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('to', card.to);
  url.searchParams.set('from', card.from);
  url.searchParams.set('msg', card.message);

  const theme = resolveTheme(card.theme);
  const seal = resolveSeal(card.seal);
  const buddy = resolveMascot(card.buddy);
  const gift = clean(card.gift, LIMITS.gift);

  if (theme !== 'lacquer') url.searchParams.set('theme', theme);
  if (seal !== 'phuc') url.searchParams.set('seal', seal);
  if (buddy !== 'goat') url.searchParams.set('buddy', buddy);
  if (gift) url.searchParams.set('gift', gift);

  return url.toString();
}

/** Ghi đè URL hiện tại, không tạo thêm lịch sử. */
export function syncURL(card) {
  try {
    window.history.replaceState(null, '', shareURL(card));
  } catch {
    /* file:// trong vài trình duyệt chặn replaceState — bỏ qua. */
  }
}

export { LIMITS };
