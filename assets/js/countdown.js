/**
 * countdown.js — đếm ngược tới giao thừa.
 * Hết giờ thì đổi nhãn thành lời chúc.
 */

import { pad2 } from './util.js';

export function initCountdown(root, targetISO) {
  if (!root) return () => {};

  const target = new Date(targetISO).getTime();
  const units = {
    days: root.querySelector('[data-unit="days"]'),
    hours: root.querySelector('[data-unit="hours"]'),
    minutes: root.querySelector('[data-unit="minutes"]'),
    seconds: root.querySelector('[data-unit="seconds"]'),
  };
  const label = root.querySelector('[data-role="label"]');
  let timer = 0;

  const tick = () => {
    const diff = target - Date.now();

    if (!Number.isFinite(target) || diff <= 0) {
      root.classList.add('is-now');
      if (label) label.textContent = 'Giao thừa đã điểm — chúc mừng năm mới!';
      window.clearInterval(timer);
      return;
    }

    const total = Math.floor(diff / 1000);
    if (units.days) units.days.textContent = pad2(Math.floor(total / 86400));
    if (units.hours) units.hours.textContent = pad2(Math.floor((total % 86400) / 3600));
    if (units.minutes) units.minutes.textContent = pad2(Math.floor((total % 3600) / 60));
    if (units.seconds) units.seconds.textContent = pad2(total % 60);
  };

  tick();
  timer = window.setInterval(tick, 1000);

  return () => window.clearInterval(timer);
}
