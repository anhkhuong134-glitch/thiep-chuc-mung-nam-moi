/**
 * main.js — điều phối toàn bộ tấm thiệp xuân Chibi 2027.
 */

import {
  CARD,
  SEALS,
  THEMES,
  loadCard,
  normalizeCard,
  resolveSeal,
  resolveTheme,
  saveCard,
  shareURL,
  syncURL,
  yearLabel,
} from './config.js';
import { MASCOTS, mascotSVG, randomMascotQuote, resolveMascot } from './mascots.js';
import {
  GIFT_PRESETS,
  WISH_CATEGORIES,
  randomWish,
} from './wishes.js';
import { initCountdown } from './countdown.js';
import { initLucky } from './lucky.js';
import { initFortune } from './fortune.js';
import { initLanternWishes } from './lantern-wishes.js';
import { copyText, downloadQRCodePNG, formatGreetingText, shareCard } from './share.js';
import { renderQRCanvas } from './qrcode.js';
import { downloadCardPNG, renderCardPNG } from './card-image.js';
import { AudioKit } from './audio.js';
import { Stage } from './stage.js';
import { Backdrop } from './scenes/backdrop.js';
import { Petals } from './scenes/petals.js';
import { Lanterns } from './scenes/lanterns.js';
import { Fireworks } from './scenes/fireworks.js';
import { prefersReducedMotion } from './util.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const els = {
  stage: $('#stage'),
  intro: $('#scene-intro'),
  envelopeWrap: $('#envelope-wrap'),
  envelope: $('#envelope'),
  introMascot: $('#intro-mascot'),
  cardScene: $('#scene-card'),
  card: $('#card'),
  cardMascot: $('#card-mascot'),
  chibiBubble: $('#chibi-bubble'),
  cardSeal: $('#card-seal'),
  cardGiftBtn: $('#card-gift-btn'),
  zenRestore: $('#btn-zen-restore'),
  musicModeBtn: $('#btn-music-mode'),
  toast: $('#toast'),
  countdown: $('#countdown'),

  luckyDialog: $('#dialog-lucky'),
  tabLucky: $('#tab-lucky'),
  tabFortune: $('#tab-fortune'),
  panelLucky: $('#panel-lucky'),
  panelFortune: $('#panel-fortune'),
  luckyGrid: $('#lucky-grid'),
  luckyResult: $('#lucky-result'),
  luckyReward: $('#lucky-reward'),
  luckyWish: $('#lucky-wish'),
  luckyNumber: $('#lucky-number'),
  luckyApply: $('#lucky-apply'),

  fortuneTube: $('#fortune-tube'),
  fortuneDraw: $('#fortune-draw'),
  fortuneRedraw: $('#fortune-redraw'),
  fortuneCopy: $('#fortune-copy'),
  fortuneCard: $('#fortune-card'),
  fortuneRank: $('#fortune-rank'),
  fortuneTitle: $('#fortune-title'),
  fortunePoem: $('#fortune-poem'),
  fortuneMeaning: $('#fortune-meaning'),
  fortuneScores: $('#fortune-scores'),
  fortuneMeta: $('#fortune-meta'),
  fortuneAdvice: $('#fortune-advice'),

  lanternDialog: $('#dialog-lantern'),
  lanternForm: $('#lantern-form'),
  fieldWish: $('#field-wish'),
  lanternPresets: $('#lantern-presets'),
  lanternColors: $('#lantern-colors'),
  wishList: $('#wish-list'),
  wishClear: $('#wish-clear'),

  composeDialog: $('#dialog-compose'),
  composeForm: $('#compose-form'),
  fieldTo: $('#field-to'),
  fieldFrom: $('#field-from'),
  fieldMessage: $('#field-msg'),
  fieldGift: $('#field-gift'),
  messageCount: $('#msg-count'),
  giftCount: $('#gift-count'),
  mascotOptions: $('#mascot-options'),
  wishCategories: $('#wish-categories'),
  wishRandom: $('#wish-random'),
  themeSwatches: $('#theme-swatches'),
  sealOptions: $('#seal-options'),
  giftPresets: $('#gift-presets'),

  shareDialog: $('#dialog-share'),
  shareQr: $('#share-qr'),
  shareNative: $('#share-native'),
  shareText: $('#share-text'),
  shareQrDownload: $('#share-qr-download'),

  exportDialog: $('#dialog-export'),
  exportPreview: $('#export-preview'),
  exportFormats: $('#export-formats'),
  exportQrToggle: $('#export-qr-toggle'),
  exportDownload: $('#export-download'),

  giftDialog: $('#dialog-gift'),
  giftContent: $('#gift-content'),
  giftCelebrate: $('#gift-celebrate'),
  giftReply: $('#gift-reply'),
};

const reduced = prefersReducedMotion();
const audio = new AudioKit();

let applied = loadCard();
let opened = false;
let sharing = false;
let toastTimer = 0;
let bubbleTimer = 0;
let revealTimers = [];

let draftTheme = applied.theme;
let draftSeal = applied.seal;
let draftBuddy = applied.buddy;
let wishCategory = 'all';
let exportFormat = 'portrait';

/* ------------------------------------------------------------------ */
/* Cảnh nền Canvas                                                     */
/* ------------------------------------------------------------------ */

const stage = new Stage(els.stage, { reduced });
const backdrop = new Backdrop({ reduced });
const petals = new Petals({ reduced });
const lanterns = new Lanterns({ reduced });
const fireworks = new Fireworks({ reduced, onBoom: () => audio.pop() });

stage
  .add(backdrop)
  .add(petals)
  .add(lanterns)
  .add(fireworks)
  .mount();

/* ------------------------------------------------------------------ */
/* Nội dung, linh vật Chibi & chủ đề thiệp                             */
/* ------------------------------------------------------------------ */

function applyVisualTheme(themeId) {
  const safe = resolveTheme(themeId);
  document.documentElement.dataset.theme = safe;
  backdrop.setTheme(safe);
  petals.setTheme(safe);
}

function paintMascots(buddyId) {
  const id = resolveMascot(buddyId);
  const svg = mascotSVG(id);
  if (els.introMascot) els.introMascot.innerHTML = svg;
  if (els.cardMascot) {
    els.cardMascot.innerHTML = svg;
    els.cardMascot.dataset.buddy = id;
    els.cardMascot.setAttribute('aria-label', `Chạm nhẹ vào ${MASCOTS[id].name}`);
  }
}

function showBubble(text, duration = 3600) {
  if (!els.chibiBubble) return;
  window.clearTimeout(bubbleTimer);
  els.chibiBubble.textContent = text;
  els.chibiBubble.classList.add('is-on');
  bubbleTimer = window.setTimeout(() => {
    els.chibiBubble.classList.remove('is-on');
  }, duration);
}

function viewOf(source) {
  return {
    to: String(source.to ?? '').trim() || 'bạn',
    from: String(source.from ?? '').trim() || 'một người bạn',
    message: String(source.message ?? '').trim() || 'Lời chúc của bạn sẽ hiện ở đây…',
    theme: resolveTheme(source.theme),
    seal: resolveSeal(source.seal),
    buddy: resolveMascot(source.buddy),
    gift: String(source.gift ?? '').trim(),
  };
}

function paint(source) {
  const view = viewOf(source);
  const seal = SEALS[view.seal];

  for (const node of $$('[data-bind="to"]')) node.textContent = view.to;
  for (const node of $$('[data-bind="from"]')) node.textContent = view.from;
  for (const node of $$('[data-bind="message"]')) node.textContent = view.message;
  for (const node of $$('[data-bind="seal-char"]')) node.textContent = seal.char;

  if (els.cardSeal) {
    els.cardSeal.title = `Ấn triện ${seal.label}: ${seal.meaning}`;
  }
  if (els.cardGiftBtn) {
    els.cardGiftBtn.hidden = !view.gift;
  }
  if (els.giftContent) {
    els.giftContent.textContent = view.gift;
  }

  paintMascots(view.buddy);
  applyVisualTheme(view.theme);
  document.title = `Thiệp Xuân ${CARD.year} · Gửi ${view.to}`;
}

function paintYear() {
  const ghost = $('.year-ghost');
  const kicker = $('.intro__kicker');

  if (ghost) ghost.textContent = String(CARD.year);
  if (kicker) kicker.textContent = `🌸 Thiệp xuân ${CARD.year} 🌸`;

  for (const node of $$('[data-bind="label"]')) node.textContent = yearLabel();
}

/* ------------------------------------------------------------------ */
/* Toast                                                               */
/* ------------------------------------------------------------------ */

function toast(message) {
  if (!els.toast) return;

  window.clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add('is-on');

  toastTimer = window.setTimeout(() => {
    els.toast.classList.remove('is-on');
  }, 2900);
}

/* ------------------------------------------------------------------ */
/* Mở phong bao & Xem lại                                              */
/* ------------------------------------------------------------------ */

function clearRevealTimers() {
  for (const id of revealTimers) window.clearTimeout(id);
  revealTimers = [];
}

function openCard() {
  if (opened) return;
  opened = true;
  clearRevealTimers();

  els.envelope.classList.add('is-open');
  els.envelopeWrap?.classList.add('is-open');
  els.envelope.setAttribute('aria-expanded', 'true');
  audio.chime();

  const revealDelay = reduced ? 60 : 1150;

  revealTimers.push(
    window.setTimeout(() => {
      els.intro.classList.add('is-gone');
      els.cardScene.hidden = false;
      document.body.classList.add('is-open');

      void els.cardScene.offsetWidth;
      els.cardScene.classList.add('is-in');
      els.card.focus({ preventScroll: true });

      revealTimers.push(
        window.setTimeout(() => {
          showBubble(randomMascotQuote(applied.buddy), 4200);
        }, 700),
      );

      if (!reduced) {
        revealTimers.push(
          window.setTimeout(() => {
            fireworks.setActive(true);
            fireworks.volley(5);
          }, 480),
        );
      }

      revealTimers.push(
        window.setTimeout(() => {
          els.intro.hidden = true;
        }, reduced ? 90 : 900),
      );
    }, revealDelay),
  );
}

function replayIntro() {
  clearRevealTimers();
  opened = false;
  fireworks.setActive(false);
  document.body.classList.remove('is-open', 'is-zen');
  if (els.zenRestore) els.zenRestore.hidden = true;

  const zenBtn = $('[data-action="zen"]');
  zenBtn?.classList.remove('is-active');
  zenBtn?.setAttribute('aria-pressed', 'false');

  els.cardScene.classList.remove('is-in');
  els.cardScene.hidden = true;

  els.envelope.classList.remove('is-open');
  els.envelopeWrap?.classList.remove('is-open');
  els.envelope.setAttribute('aria-expanded', 'false');
  els.intro.hidden = false;
  void els.intro.offsetWidth;
  els.intro.classList.remove('is-gone');
  els.envelope.focus({ preventScroll: true });
}

els.intro.addEventListener('click', openCard);

els.envelope.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  openCard();
});

/* Chạm vào bé Chibi trên nóc thiệp */
els.cardMascot?.addEventListener('click', () => {
  els.cardMascot.classList.remove('is-booped');
  void els.cardMascot.offsetWidth;
  els.cardMascot.classList.add('is-booped');

  audio.boop();
  const rect = els.cardMascot.getBoundingClientRect();
  petals.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
  showBubble(randomMascotQuote(applied.buddy), 3800);
});

/* ------------------------------------------------------------------ */
/* Hiệu ứng nghiêng 3D cho thiệp                                       */
/* ------------------------------------------------------------------ */

if (!reduced && window.matchMedia('(hover: hover)').matches) {
  els.card.addEventListener('pointermove', (event) => {
    const rect = els.card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * 9;
    const rx = (0.5 - y) * 8;

    els.card.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
    els.card.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);
    els.card.style.setProperty('--sheen-x', `${(x * 100).toFixed(1)}%`);
    els.card.style.setProperty('--sheen-y', `${(y * 100).toFixed(1)}%`);
  });

  els.card.addEventListener('pointerleave', () => {
    els.card.style.setProperty('--tilt-x', '0deg');
    els.card.style.setProperty('--tilt-y', '0deg');
  });
}

/* ------------------------------------------------------------------ */
/* Đếm ngược                                                           */
/* ------------------------------------------------------------------ */

initCountdown(els.countdown, CARD.targetISO);

/* ------------------------------------------------------------------ */
/* Lì xì & Gieo quẻ                                                    */
/* ------------------------------------------------------------------ */

const lucky = initLucky({
  grid: els.luckyGrid,
  result: els.luckyResult,
  wishEl: els.luckyWish,
  numEl: els.luckyNumber,
  rewardEl: els.luckyReward,
  applyBtn: els.luckyApply,
  onReveal: () => {
    audio.celebrate();
    if (opened) {
      fireworks.volley(3);
      petals.burst(window.innerWidth / 2, window.innerHeight * 0.45, 20);
    }
  },
  onApplyWish: (wishText) => {
    applied = normalizeCard({ ...applied, message: wishText.slice(0, 240) });
    saveCard(applied);
    syncURL(applied);
    paint(applied);
    els.luckyDialog.close();
    toast('Đã đưa lời chúc lì xì lên tấm thiệp! 🌸');
  },
});

const fortune = initFortune({
  tube: els.fortuneTube,
  drawBtn: els.fortuneDraw,
  redrawBtn: els.fortuneRedraw,
  copyBtn: els.fortuneCopy,
  cardEl: els.fortuneCard,
  rankEl: els.fortuneRank,
  titleEl: els.fortuneTitle,
  poemEl: els.fortunePoem,
  meaningEl: els.fortuneMeaning,
  scoresEl: els.fortuneScores,
  metaEl: els.fortuneMeta,
  adviceEl: els.fortuneAdvice,
  onShake: () => audio.shake(),
  onReveal: () => {
    audio.sparkle();
    if (opened) fireworks.volley(2);
  },
  onToast: toast,
});

function switchLuckyTab(tab) {
  const isLucky = tab === 'lucky';
  els.tabLucky.setAttribute('aria-selected', String(isLucky));
  els.tabFortune.setAttribute('aria-selected', String(!isLucky));
  els.panelLucky.hidden = !isLucky;
  els.panelFortune.hidden = isLucky;
}

els.tabLucky?.addEventListener('click', () => switchLuckyTab('lucky'));
els.tabFortune?.addEventListener('click', () => switchLuckyTab('fortune'));

function openLuckyDialog() {
  lucky.sync();
  fortune.sync();
  if (!els.luckyDialog.open) els.luckyDialog.showModal();
}

/* ------------------------------------------------------------------ */
/* Đèn trời ước nguyện                                                 */
/* ------------------------------------------------------------------ */

const lanternWishes = initLanternWishes({
  dialog: els.lanternDialog,
  form: els.lanternForm,
  input: els.fieldWish,
  presetsEl: els.lanternPresets,
  colorsEl: els.lanternColors,
  listEl: els.wishList,
  clearBtn: els.wishClear,
  lanternsScene: lanterns,
  onRelease: (entry) => {
    audio.sparkle();
    petals.burst(window.innerWidth / 2, window.innerHeight * 0.8, 16);
    toast(`🏮 Đèn "${entry.text}" đã bay lên bầu trời!`);
  },
  onToast: toast,
});

/* ------------------------------------------------------------------ */
/* Hộp thoại chung                                                     */
/* ------------------------------------------------------------------ */

for (const button of $$('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog')?.close());
}

for (const dialog of $$('dialog.sheet')) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/* ------------------------------------------------------------------ */
/* Viết & Thiết kế thiệp Chibi                                         */
/* ------------------------------------------------------------------ */

function buildComposeControls() {
  if (els.mascotOptions) {
    els.mascotOptions.innerHTML = '';
    for (const mascot of Object.values(MASCOTS)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mascot-opt';
      btn.dataset.buddyId = mascot.id;

      const thumb = document.createElement('span');
      thumb.className = 'mascot-opt__thumb';
      thumb.innerHTML = mascotSVG(mascot.id);

      const label = document.createElement('span');
      label.textContent = mascot.name;

      btn.append(thumb, label);
      btn.addEventListener('click', () => {
        draftBuddy = mascot.id;
        syncComposeControls();
        previewCompose();
      });
      els.mascotOptions.appendChild(btn);
    }
  }

  if (els.wishCategories) {
    els.wishCategories.innerHTML = '';
    for (const cat of Object.values(WISH_CATEGORIES)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.dataset.wishCat = cat.id;
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        wishCategory = cat.id;
        syncComposeControls();
        els.fieldMessage.value = randomWish(wishCategory);
        updateCounts();
        previewCompose();
      });
      els.wishCategories.appendChild(btn);
    }
  }

  if (els.themeSwatches) {
    els.themeSwatches.innerHTML = '';
    for (const theme of Object.values(THEMES)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.dataset.themeId = theme.id;

      const dot = document.createElement('span');
      dot.className = 'swatch__dot';
      dot.style.background = `linear-gradient(135deg, ${theme.swatch[0]}, ${theme.swatch[1]})`;

      const name = document.createElement('span');
      name.textContent = theme.name;

      btn.append(dot, name);
      btn.addEventListener('click', () => {
        draftTheme = theme.id;
        syncComposeControls();
        previewCompose();
      });
      els.themeSwatches.appendChild(btn);
    }
  }

  if (els.sealOptions) {
    els.sealOptions.innerHTML = '';
    for (const seal of Object.values(SEALS)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seal-opt';
      btn.dataset.sealId = seal.id;
      btn.title = seal.meaning;

      const b = document.createElement('b');
      b.textContent = seal.char;
      const span = document.createElement('span');
      span.textContent = seal.label;

      btn.append(b, span);
      btn.addEventListener('click', () => {
        draftSeal = seal.id;
        syncComposeControls();
        previewCompose();
      });
      els.sealOptions.appendChild(btn);
    }
  }

  if (els.giftPresets) {
    els.giftPresets.innerHTML = '';
    for (const preset of GIFT_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.textContent = preset;
      btn.addEventListener('click', () => {
        els.fieldGift.value = preset;
        updateCounts();
        previewCompose();
      });
      els.giftPresets.appendChild(btn);
    }
  }
}

function syncComposeControls() {
  for (const btn of $$('[data-buddy-id]', els.mascotOptions)) {
    btn.classList.toggle('is-active', btn.dataset.buddyId === draftBuddy);
  }
  for (const btn of $$('[data-wish-cat]', els.wishCategories)) {
    btn.classList.toggle('is-active', btn.dataset.wishCat === wishCategory);
  }
  for (const btn of $$('[data-theme-id]', els.themeSwatches)) {
    btn.classList.toggle('is-active', btn.dataset.themeId === draftTheme);
  }
  for (const btn of $$('[data-seal-id]', els.sealOptions)) {
    btn.classList.toggle('is-active', btn.dataset.sealId === draftSeal);
  }
}

function updateCounts() {
  if (els.messageCount) {
    els.messageCount.textContent = String(els.fieldMessage.value.length);
  }
  if (els.giftCount && els.fieldGift) {
    els.giftCount.textContent = String(els.fieldGift.value.length);
  }
}

function previewCompose() {
  paint({
    to: els.fieldTo.value,
    from: els.fieldFrom.value,
    message: els.fieldMessage.value,
    theme: draftTheme,
    seal: draftSeal,
    buddy: draftBuddy,
    gift: els.fieldGift?.value || '',
  });
}

function openCompose(prefill = null) {
  if (els.composeDialog.open) return;

  const source = prefill ?? applied;
  els.fieldTo.value = source.to;
  els.fieldFrom.value = source.from;
  els.fieldMessage.value = source.message;
  if (els.fieldGift) els.fieldGift.value = source.gift || '';

  draftTheme = resolveTheme(source.theme);
  draftSeal = resolveSeal(source.seal);
  draftBuddy = resolveMascot(source.buddy);

  syncComposeControls();
  updateCounts();
  paint(source);
  els.composeDialog.showModal();

  window.setTimeout(() => els.fieldTo.focus({ preventScroll: true }), 40);
}

for (const field of [els.fieldTo, els.fieldFrom, els.fieldGift]) {
  field?.addEventListener('input', () => {
    updateCounts();
    previewCompose();
  });
}

els.fieldMessage.addEventListener('input', () => {
  updateCounts();
  previewCompose();
});

els.wishRandom?.addEventListener('click', () => {
  els.fieldMessage.value = randomWish(wishCategory);
  updateCounts();
  previewCompose();
});

els.composeForm.addEventListener('submit', (event) => {
  event.preventDefault();

  applied = normalizeCard({
    to: els.fieldTo.value,
    from: els.fieldFrom.value,
    message: els.fieldMessage.value,
    theme: draftTheme,
    seal: draftSeal,
    buddy: draftBuddy,
    gift: els.fieldGift?.value || '',
  });

  saveCard(applied);
  syncURL(applied);
  paint(applied);
  els.composeDialog.close();
  showBubble(randomMascotQuote(applied.buddy), 3800);
  toast('Đã cập nhật tấm thiệp cute — sẵn sàng gửi đi! 💌');
});

els.composeDialog.addEventListener('close', () => {
  paint(applied);
  updateCounts();
});

/* ------------------------------------------------------------------ */
/* Chia sẻ & Mã QR                                                     */
/* ------------------------------------------------------------------ */

function openShareDialog() {
  if (els.shareQr) {
    els.shareQr.innerHTML = '';
    const canvas = renderQRCanvas(shareURL(applied), 280, {
      dark: '#3b0d20',
      light: '#fffaf2',
      quiet: 3,
    });
    if (canvas) {
      els.shareQr.appendChild(canvas);
    } else {
      const msg = document.createElement('p');
      msg.className = 'qr-box__note';
      msg.textContent = 'Nội dung quá dài để tạo QR — bạn dùng nút sao chép liên kết nhé.';
      els.shareQr.appendChild(msg);
    }
  }
  if (!els.shareDialog.open) els.shareDialog.showModal();
}

els.shareNative?.addEventListener('click', async () => {
  if (sharing) return;
  sharing = true;
  els.shareNative.disabled = true;

  try {
    const result = await shareCard(applied);
    if (result === 'shared') toast('Đã mở bảng chia sẻ');
    if (result === 'copied') toast('Đã sao chép liên kết — dán vào Zalo hoặc Messenger nhé');
    if (result === 'failed') toast('Không sao chép được — bạn thử lại nhé');
  } catch {
    toast('Không chia sẻ được — bạn thử lại nhé');
  } finally {
    sharing = false;
    els.shareNative.disabled = false;
  }
});

els.shareText?.addEventListener('click', async () => {
  const ok = await copyText(formatGreetingText(applied));
  toast(ok ? 'Đã sao chép toàn bộ lời chúc' : 'Không sao chép được lời chúc');
});

els.shareQrDownload?.addEventListener('click', async () => {
  try {
    await downloadQRCodePNG(applied);
    toast('Đã tải ảnh mã QR về máy');
  } catch (err) {
    toast(err?.message || 'Không tạo được mã QR');
  }
});

/* ------------------------------------------------------------------ */
/* Xuất ảnh PNG Studio                                                 */
/* ------------------------------------------------------------------ */

async function refreshExportPreview() {
  if (!els.exportPreview) return;
  const includeQR = els.exportQrToggle?.checked ?? true;
  const canvas = await renderCardPNG(applied, { format: exportFormat, includeQR });
  els.exportPreview.innerHTML = '';
  els.exportPreview.appendChild(canvas);
}

function openExportDialog() {
  if (!els.exportDialog.open) els.exportDialog.showModal();
  refreshExportPreview();
}

els.exportFormats?.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-export-format]');
  if (!btn) return;
  exportFormat = btn.dataset.exportFormat === 'story' ? 'story' : 'portrait';
  for (const item of $$('[data-export-format]', els.exportFormats)) {
    item.classList.toggle('is-active', item.dataset.exportFormat === exportFormat);
  }
  refreshExportPreview();
});

els.exportQrToggle?.addEventListener('change', refreshExportPreview);

els.exportDownload?.addEventListener('click', async () => {
  const btn = els.exportDownload;
  if (btn.disabled) return;
  btn.disabled = true;
  toast('Đang vẽ bé Chibi và xuất ảnh PNG…');

  try {
    await downloadCardPNG(applied, {
      format: exportFormat,
      includeQR: els.exportQrToggle?.checked ?? true,
    });
    toast('Đã tải ảnh thiệp Chibi về máy!');
  } catch {
    toast('Không tạo được ảnh — bạn thử trình duyệt khác nhé');
  } finally {
    btn.disabled = false;
  }
});

/* ------------------------------------------------------------------ */
/* Quà bí mật & Đáp lễ                                                 */
/* ------------------------------------------------------------------ */

function openGiftDialog() {
  if (!applied.gift) return;
  audio.celebrate();
  if (opened) fireworks.volley(3);
  if (!els.giftDialog.open) els.giftDialog.showModal();
}

els.cardGiftBtn?.addEventListener('click', openGiftDialog);

els.giftCelebrate?.addEventListener('click', () => {
  els.giftDialog.close();
  celebrateMoment();
});

els.giftReply?.addEventListener('click', () => {
  els.giftDialog.close();
  openReplyComposer();
});

function openReplyComposer() {
  openCompose({
    to: applied.from === 'một người bạn' ? 'bạn' : applied.from,
    from: applied.to === 'bạn' ? '' : applied.to,
    message: randomWish('all'),
    theme: applied.theme,
    seal: applied.seal,
    buddy: applied.buddy,
    gift: '',
  });
}

function celebrateMoment() {
  audio.celebrate();
  petals.burst(window.innerWidth / 2, window.innerHeight * 0.45, 26);
  if (opened) fireworks.volley(5);
  showBubble('Yayy! Chúc mừng năm mới vui vẻ nhen! 💖', 3600);
  toast('💖 Chúc mừng năm mới tràn đầy niềm vui!');
}

/* ------------------------------------------------------------------ */
/* Âm thanh & HUD                                                      */
/* ------------------------------------------------------------------ */

const MUSIC_LABELS = {
  pentatonic: '♪ Ngũ cung',
  lullaby: '♪ Dịu êm',
  sfx: '🎆 Hiệu ứng',
};

function syncMusicModeBtn() {
  if (!els.musicModeBtn) return;
  els.musicModeBtn.hidden = !audio.enabled;
  els.musicModeBtn.textContent = MUSIC_LABELS[audio.mode] ?? '♪ Ngũ cung';
}

async function toggleSound(button) {
  try {
    const enabled = await audio.toggle();

    button.classList.toggle('is-on', enabled);
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? 'Tắt âm thanh' : 'Bật âm thanh';
    syncMusicModeBtn();

    if (enabled) audio.chime();
    toast(enabled ? 'Đã bật âm thanh' : 'Đã tắt âm thanh');
  } catch {
    toast('Trình duyệt này không phát được âm thanh');
  }
}

async function cycleMusicMode() {
  const order = ['pentatonic', 'lullaby', 'sfx'];
  const next = order[(order.indexOf(audio.mode) + 1) % order.length];
  await audio.setMode(next);
  syncMusicModeBtn();
  const names = {
    pentatonic: 'Nhạc ngũ cung đầu xuân',
    lullaby: 'Nhạc đêm giao thừa dịu êm',
    sfx: 'Chỉ bật hiệu ứng pháo hoa',
  };
  toast(names[next]);
}

function toggleZen() {
  const isZen = document.body.classList.toggle('is-zen');
  if (els.zenRestore) els.zenRestore.hidden = !isZen;

  const zenBtn = $('[data-action="zen"]');
  zenBtn?.classList.toggle('is-active', isZen);
  zenBtn?.setAttribute('aria-pressed', String(isZen));

  if (isZen) {
    toast('Chạm hoặc kéo trên bầu trời để vẽ pháo bông ✨');
  }
}

for (const button of $$('[data-action]')) {
  button.addEventListener('click', () => {
    switch (button.dataset.action) {
      case 'sound':
        toggleSound(button);
        break;
      case 'music-mode':
        cycleMusicMode();
        break;
      case 'lucky':
        openLuckyDialog();
        break;
      case 'lantern':
        lanternWishes.open();
        break;
      case 'compose':
        openCompose();
        break;
      case 'share':
        openShareDialog();
        break;
      case 'save':
        openExportDialog();
        break;
      case 'replay':
        replayIntro();
        break;
      case 'finale':
        audio.celebrate();
        fireworks.finale();
        toast('🎆 Khai hỏa đại tiệc pháo hoa!');
        break;
      case 'zen':
        toggleZen();
        break;
      case 'celebrate':
        celebrateMoment();
        break;
      case 'reply':
        openReplyComposer();
        break;
      default:
        break;
    }
  });
}

els.cardSeal?.addEventListener('click', () => {
  const seal = SEALS[applied.seal] ?? SEALS.phuc;
  audio.sparkle();
  petals.burst(window.innerWidth / 2, window.innerHeight * 0.52, 16);
  toast(`Ấn triện ${seal.label} (${seal.char}) — ${seal.meaning}`);
});

/* ------------------------------------------------------------------ */
/* Tương tác bầu trời: chạm bắn pháo, kéo vẽ pháo bông, chạm đèn trời  */
/* ------------------------------------------------------------------ */

const skyDrag = { active: false, startX: 0, startY: 0, moved: false };

document.addEventListener('pointerdown', (event) => {
  if (!opened || event.button !== 0) return;

  const target = event.target instanceof Element ? event.target : null;
  const quiet = target?.closest(
    'button, a, input, textarea, select, label, dialog, .card-stage, .toolbar, .hud, [role="button"]',
  );

  if (quiet) return;

  skyDrag.active = true;
  skyDrag.startX = event.clientX;
  skyDrag.startY = event.clientY;
  skyDrag.moved = false;
});

document.addEventListener('pointermove', (event) => {
  if (!skyDrag.active || !opened) return;
  const dist = Math.hypot(event.clientX - skyDrag.startX, event.clientY - skyDrag.startY);
  if (dist > 8) skyDrag.moved = true;

  if (skyDrag.moved) {
    fireworks.spawnSpark(event.clientX, event.clientY);
    audio.spark();
  }
});

document.addEventListener('pointerup', (event) => {
  if (!skyDrag.active) return;
  const wasMoved = skyDrag.moved;
  skyDrag.active = false;

  if (!opened || wasMoved) return;

  const hitWish = lanterns.hitTest(event.clientX, event.clientY);
  if (hitWish) {
    audio.sparkle();
    petals.burst(event.clientX, event.clientY, 12);
    toast(`🏮 Điều ước: ${hitWish.text}`);
    return;
  }

  fireworks.burstNow(event.clientX, event.clientY);
  petals.burst(event.clientX, event.clientY, 6);
});

document.addEventListener('pointercancel', () => {
  skyDrag.active = false;
});

/* ------------------------------------------------------------------ */
/* Khởi động                                                           */
/* ------------------------------------------------------------------ */

buildComposeControls();
paintYear();
paint(applied);
updateCounts();
