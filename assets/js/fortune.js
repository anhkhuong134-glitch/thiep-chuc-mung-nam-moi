/**
 * fortune.js — gieo quẻ đầu xuân (lắc ống xăm 2027) và mở quà bí mật.
 */

import { randomFortune } from './wishes.js';
import { copyText } from './share.js';

const STORAGE_KEY = 'thiep-xuan:fortune';

function readSaved() {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

function saveFortune(fortune) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: fortune.id }));
  } catch {
    /* bỏ qua */
  }
}

export function initFortune({
  tube,
  drawBtn,
  redrawBtn,
  copyBtn,
  cardEl,
  rankEl,
  titleEl,
  poemEl,
  meaningEl,
  scoresEl,
  metaEl,
  adviceEl,
  onShake,
  onReveal,
  onToast,
}) {
  let current = null;
  let busy = false;

  const saved = readSaved();
  if (saved?.id) {
    current = randomFortune(null);
    // Phục hồi đúng quẻ đã gieo nếu khớp id
    const found = findFortuneById(saved.id);
    if (found) current = found;
  }

  function renderScores(scores) {
    if (!scoresEl) return;
    const rows = [
      ['Công danh', scores.career],
      ['Tài lộc', scores.wealth],
      ['Tình duyên', scores.love],
      ['Sức khỏe', scores.health],
    ];
    scoresEl.innerHTML = '';
    for (const [label, val] of rows) {
      const row = document.createElement('div');
      row.className = 'fortune-score';

      const name = document.createElement('span');
      name.textContent = label;

      const bar = document.createElement('div');
      bar.className = 'fortune-score__bar';
      const fill = document.createElement('i');
      fill.style.width = `${Math.min(5, Math.max(1, val)) * 20}%`;
      bar.appendChild(fill);

      const num = document.createElement('b');
      num.textContent = `${val}/5`;

      row.append(name, bar, num);
      scoresEl.appendChild(row);
    }
  }

  function paintFortune(fortune) {
    if (!fortune) return;
    cardEl.hidden = false;
    rankEl.textContent = `Quẻ số ${String(fortune.id).padStart(2, '0')} · ${fortune.rank}`;
    titleEl.textContent = fortune.title;
    poemEl.textContent = fortune.poem;
    meaningEl.textContent = fortune.meaning;
    renderScores(fortune.scores);
    metaEl.innerHTML = '';

    const chips = [
      `Màu hợp: ${fortune.luckyColor}`,
      `Hướng xuất hành: ${fortune.luckyDirection}`,
    ];
    for (const text of chips) {
      const span = document.createElement('span');
      span.className = 'fortune-chip';
      span.textContent = text;
      metaEl.appendChild(span);
    }
    adviceEl.textContent = `Gợi ý: ${fortune.advice}`;
  }

  function draw() {
    if (busy) return;
    busy = true;
    tube?.classList.add('is-shaking');
    if (drawBtn) drawBtn.disabled = true;
    if (redrawBtn) redrawBtn.disabled = true;
    onShake?.();

    window.setTimeout(() => {
      tube?.classList.remove('is-shaking');
      current = randomFortune(current?.id);
      saveFortune(current);
      paintFortune(current);
      onReveal?.(current);
      if (drawBtn) drawBtn.hidden = true;
      if (redrawBtn) {
        redrawBtn.hidden = false;
        redrawBtn.disabled = false;
      }
      busy = false;
    }, 680);
  }

  drawBtn?.addEventListener('click', draw);
  redrawBtn?.addEventListener('click', draw);
  tube?.addEventListener('click', () => {
    if (!current || redrawBtn?.hidden === false) draw();
  });

  copyBtn?.addEventListener('click', async () => {
    if (!current) return;
    const text = [
      `🧧 Quẻ Đầu Xuân 2027 — ${current.title} (${current.rank})`,
      current.poem,
      `✨ ${current.meaning}`,
      `🎨 Màu hợp: ${current.luckyColor} · 🧭 Hướng tốt: ${current.luckyDirection}`,
    ].join('\n');
    const ok = await copyText(text);
    onToast?.(ok ? 'Đã sao chép quẻ đầu năm' : 'Không sao chép được quẻ');
  });

  return {
    sync() {
      if (current) {
        paintFortune(current);
        if (drawBtn) drawBtn.hidden = true;
        if (redrawBtn) redrawBtn.hidden = false;
      }
    },
  };
}

import { FORTUNES } from './wishes.js';

function findFortuneById(id) {
  return FORTUNES.find((item) => item.id === id) || null;
}
