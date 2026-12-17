/**
 * backdrop.js — trời sao lấp lánh pastel, sao băng và mây bông trôi.
 */

import { THEMES } from '../config.js';
import { rand } from '../util.js';

export class Backdrop {
  constructor({ reduced = false } = {}) {
    this.reduced = reduced;
    this.stars = [];
    this.clouds = [];
    this.meteors = [];
    this.nebula = null;
    this.nebulaColors = THEMES.lacquer.nebula;
    this.cloudSprite = null;
    this.ctx = null;
    this.nextMeteor = rand(3.5, 7.5);
    this.w = 1;
    this.h = 1;
  }

  setTheme(themeId) {
    const theme = THEMES[themeId] ?? THEMES.lacquer;
    this.nebulaColors = theme.nebula;
    if (this.ctx) this.#buildNebula();
  }

  #buildNebula() {
    const g = this.ctx.createRadialGradient(
      this.w * 0.5,
      this.h * 0.16,
      0,
      this.w * 0.5,
      this.h * 0.16,
      Math.max(this.w, this.h) * 0.72,
    );
    g.addColorStop(0, this.nebulaColors[0]);
    g.addColorStop(0.45, this.nebulaColors[1]);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    this.nebula = g;
  }

  resize(w, h, ctx) {
    this.w = w;
    this.h = h;
    this.ctx = ctx;

    const starPalette = ['#fff6dc', '#ffc2d6', '#ffe69a', '#d7f3ea'];
    const count = Math.min(155, Math.max(44, Math.round((w * h) / 14000)));
    this.stars = Array.from({ length: count }, () => {
      const hero = Math.random() < 0.12;
      return {
        x: rand(0, w),
        y: rand(0, h * 0.94),
        r: hero ? rand(1.6, 2.4) : rand(0.6, 1.45),
        base: rand(0.3, 0.92),
        speed: rand(0.5, 1.9),
        phase: rand(0, Math.PI * 2),
        hero,
        color: starPalette[Math.floor(Math.random() * starPalette.length)],
      };
    });

    this.clouds = Array.from({ length: 5 }, () => {
      const width = rand(w * 0.25, w * 0.55);
      return {
        x: rand(-w * 0.2, w),
        y: rand(h * 0.06, h * 0.5),
        w: width,
        h: width * rand(0.18, 0.28),
        speed: rand(2, 6) * (this.reduced ? 0.12 : 1) * (Math.random() < 0.5 ? -1 : 1),
        alpha: rand(0.035, 0.075),
      };
    });

    this.#buildNebula();
    if (!this.cloudSprite) this.cloudSprite = makeCloudSprite();
  }

  #spawnMeteor() {
    const fromLeft = Math.random() < 0.55;
    const speed = rand(520, 820);
    const angle = fromLeft ? rand(0.32, 0.62) : Math.PI - rand(0.32, 0.62);
    this.meteors.push({
      x: fromLeft ? rand(this.w * 0.05, this.w * 0.55) : rand(this.w * 0.45, this.w * 0.95),
      y: rand(this.h * 0.04, this.h * 0.28),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      max: rand(0.55, 0.9),
      len: rand(75, 130),
    });
  }

  update(dt) {
    for (const cloud of this.clouds) {
      cloud.x += cloud.speed * dt;
      const half = cloud.w * 0.5;

      if (cloud.speed > 0 && cloud.x - half > this.w) cloud.x = -half;
      if (cloud.speed < 0 && cloud.x + half < 0) cloud.x = this.w + half;
    }

    if (!this.reduced) {
      this.nextMeteor -= dt;
      if (this.nextMeteor <= 0) {
        this.nextMeteor = rand(4.5, 9.5);
        this.#spawnMeteor();
      }
    }

    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.life >= m.max) this.meteors.splice(i, 1);
    }
  }

  draw(ctx, t) {
    if (this.nebula) {
      ctx.fillStyle = this.nebula;
      ctx.fillRect(0, 0, this.w, this.h);
    }

    if (this.cloudSprite) {
      for (const cloud of this.clouds) {
        ctx.globalAlpha = cloud.alpha;
        ctx.drawImage(
          this.cloudSprite,
          cloud.x - cloud.w / 2,
          cloud.y - cloud.h / 2,
          cloud.w,
          cloud.h,
        );
      }
      ctx.globalAlpha = 1;
    }

    for (const star of this.stars) {
      const twinkle = this.reduced ? 1 : 0.65 + 0.35 * Math.sin(t * star.speed + star.phase);
      const alpha = star.base * twinkle;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();

      if (star.hero) {
        // Sao 4 cánh lấp lánh kiểu anime/chibi
        const s = star.r * 3.8;
        ctx.globalAlpha = alpha * 0.68;
        ctx.beginPath();
        ctx.moveTo(star.x, star.y - s);
        ctx.quadraticCurveTo(star.x, star.y, star.x + s, star.y);
        ctx.quadraticCurveTo(star.x, star.y, star.x, star.y + s);
        ctx.quadraticCurveTo(star.x, star.y, star.x - s, star.y);
        ctx.quadraticCurveTo(star.x, star.y, star.x, star.y - s);
        ctx.fill();
      }
    }

    if (this.meteors.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const m of this.meteors) {
        const p = m.life / m.max;
        const fade = Math.sin(p * Math.PI);
        const speed = Math.hypot(m.vx, m.vy) || 1;
        const tx = m.x - (m.vx / speed) * m.len;
        const ty = m.y - (m.vy / speed) * m.len;

        const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
        grad.addColorStop(0, `rgba(255, 246, 214, ${0.88 * fade})`);
        grad.addColorStop(0.35, `rgba(255, 198, 218, ${0.46 * fade})`);
        grad.addColorStop(1, 'rgba(247, 207, 122, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.globalAlpha = 1;
  }
}

function makeCloudSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  const blobs = [
    [92, 88, 92, 44],
    [160, 74, 108, 54],
    [236, 90, 82, 40],
    [178, 106, 124, 38],
  ];

  ctx.filter = 'blur(14px)';
  for (const [x, y, rx, ry] of blobs) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    gradient.addColorStop(0, 'rgba(255, 232, 236, 0.55)');
    gradient.addColorStop(0.55, 'rgba(255, 214, 224, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 200, 210, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}
