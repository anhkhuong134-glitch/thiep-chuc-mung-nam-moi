/**
 * lucky.js — lì xì đầu xuân, mỗi ngày mở một bao, kèm lộc may mắn.
 */

import { randomLuckyNumber, randomLuckyReward, randomWish } from './wishes.js';

const STORAGE_KEY = 'thiep-xuan:lucky';

function dayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

function readToday() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null');
    return saved && saved.day === dayKey() ? saved : null;
  } catch {
    return null;
  }
}

function writeToday(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* localStorage có thể bị chặn — bỏ qua */
  }
}

export function initLucky({ grid, result, wishEl, numEl, rewardEl, applyBtn, onReveal, onApplyWish }) {
  const buttons = [...grid.querySelectorAll('.lucky')];
  let today = readToday();
  let busy = false;

  const showResult = (pick) => {
    result.hidden = false;
    wishEl.textContent = pick.wish;
    numEl.textContent = pick.number;
    if (rewardEl) rewardEl.textContent = pick.reward || 'Lộc Đầu Xuân';
  };

  const paint = () => {
    buttons.forEach((button, index) => {
      button.classList.toggle('is-picked', today?.index === index);
      button.disabled = today !== null;
    });
  };

  if (today) paint();

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      if (busy || today) return;
      busy = true;

      const pick = {
        day: dayKey(),
        index: Number(button.dataset.index),
        wish: randomWish(),
        number: randomLuckyNumber(),
        reward: randomLuckyReward(),
      };

      today = pick;
      writeToday(pick);
      paint();
      onReveal?.(button);

      window.setTimeout(() => {
        showResult(pick);
        busy = false;
      }, 500);
    });
  });

  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      if (!today?.wish) return;
      onApplyWish?.(today.wish);
    });
  }

  return {
    sync() {
      if (today) {
        paint();
        showResult(today);
      }
    },
    getToday() {
      return today;
    },
  };
}
