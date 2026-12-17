/**
 * lantern-wishes.js — thả đèn trời ước nguyện trên bầu trời đêm.
 */

import { WISH_LANTERN_PRESETS } from './wishes.js';

const STORAGE_KEY = 'thiep-xuan:wishes';

function readWishes() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw.slice(0, 12) : [];
  } catch {
    return [];
  }
}

function writeWishes(list) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    /* bỏ qua */
  }
}

export function initLanternWishes({
  dialog,
  form,
  input,
  presetsEl,
  colorsEl,
  listEl,
  clearBtn,
  lanternsScene,
  onRelease,
  onToast,
}) {
  let wishes = readWishes();
  let selectedColor = 'gold';

  if (wishes.length === 0) {
    // Khởi tạo sẵn 2 đèn ước mặc định để bầu trời đêm có hồn xuân ngay từ đầu
    wishes = [
      { id: 'seed-1', text: 'Gia đình bình an, mạnh khỏe', color: 'gold' },
      { id: 'seed-2', text: 'Xuân Đinh Mùi vạn sự như ý', color: 'crimson' },
    ];
  }

  lanternsScene.setWishes(wishes);

  function renderPresets() {
    if (!presetsEl) return;
    presetsEl.innerHTML = '';
    for (const preset of WISH_LANTERN_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.textContent = preset;
      btn.addEventListener('click', () => {
        input.value = preset;
        input.focus();
      });
      presetsEl.appendChild(btn);
    }
  }

  function renderColors() {
    if (!colorsEl) return;
    const buttons = [...colorsEl.querySelectorAll('[data-lantern-color]')];
    for (const btn of buttons) {
      const active = btn.dataset.lanternColor === selectedColor;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  }

  function renderList() {
    if (!listEl) return;
    listEl.innerHTML = '';

    if (wishes.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'wish-list__empty';
      empty.textContent = 'Chưa có điều ước nào đang bay — hãy thả chiếc đèn đầu tiên!';
      listEl.appendChild(empty);
      if (clearBtn) clearBtn.hidden = true;
      return;
    }

    if (clearBtn) clearBtn.hidden = false;

    for (const item of [...wishes].reverse()) {
      const row = document.createElement('div');
      row.className = 'wish-item';

      const dot = document.createElement('i');
      dot.className = `wish-item__dot wish-item__dot--${item.color}`;

      const text = document.createElement('span');
      text.className = 'wish-item__text';
      text.textContent = item.text;

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'wish-item__del';
      remove.setAttribute('aria-label', 'Gỡ đèn ước này');
      remove.textContent = '×';
      remove.addEventListener('click', () => {
        wishes = wishes.filter((w) => w.id !== item.id);
        writeWishes(wishes);
        lanternsScene.setWishes(wishes);
        renderList();
      });

      row.append(dot, text, remove);
      listEl.appendChild(row);
    }
  }

  colorsEl?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-lantern-color]');
    if (!btn) return;
    selectedColor = btn.dataset.lanternColor || 'gold';
    renderColors();
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const raw = input.value.replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!raw) {
      onToast?.('Hãy viết một điều ước trước khi thả đèn nhé');
      input.focus();
      return;
    }

    const entry = {
      id: `w-${Date.now()}`,
      text: raw,
      color: selectedColor,
    };

    wishes.push(entry);
    if (wishes.length > 12) wishes = wishes.slice(-12);
    writeWishes(wishes);
    lanternsScene.addWishLantern(entry);

    input.value = '';
    renderList();
    dialog.close();
    onRelease?.(entry);
  });

  clearBtn?.addEventListener('click', () => {
    wishes = [];
    writeWishes(wishes);
    lanternsScene.setWishes(wishes);
    renderList();
    onToast?.('Đã dọn bầu trời đèn ước');
  });

  renderPresets();
  renderColors();
  renderList();

  return {
    open() {
      renderColors();
      renderList();
      if (!dialog.open) dialog.showModal();
      window.setTimeout(() => input?.focus({ preventScroll: true }), 40);
    },
  };
}
