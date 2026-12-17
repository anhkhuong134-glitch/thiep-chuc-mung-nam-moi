/**
 * lanterns.js — lồng đèn chibi mặt cười bay lên + đèn trời mang điều ước năm mới.
 */

import { rand, TAU, truncate } from '../util.js';

const LANTERN_PALETTES = {
  gold: {
    halo0: 'rgba(255, 212, 130, 0.64)',
    halo1: 'rgba(255, 155, 80, 0.2)',
    edge: '#a84122',
    mid: '#ff9b54',
    core: '#ffe29a',
    label: '#ffe9b5',
  },
  crimson: {
    halo0: 'rgba(255, 132, 148, 0.6)',
    halo1: 'rgba(232, 58, 88, 0.22)',
    edge: '#781028',
    mid: '#ff4d6d',
    core: '#ffbbc6',
    label: '#ffd7e0',
  },
  pink: {
    halo0: 'rgba(255, 184, 214, 0.62)',
    halo1: 'rgba(245, 114, 168, 0.2)',
    edge: '#882052',
    mid: '#ff7aa8',
    core: '#ffe6f0',
    label: '#ffd7e0',
  },
  jade: {
    halo0: 'rgba(138, 244, 214, 0.58)',
    halo1: 'rgba(42, 188, 154, 0.2)',
    edge: '#135449',
    mid: '#32bfa6',
    core: '#d2faf0',
    label: '#c9f7ea',
  },
};

export class Lanterns {
  constructor({ reduced = false } = {}) {
    this.reduced = reduced;
    this.items = [];
    this.wishes = [];
    this.sprites = {};
    this.w = 1;
    this.h = 1;
  }

  resize(w, h) {
    this.w = w;
    this.h = h;

    if (!this.sprites.gold) {
      for (const [key, palette] of Object.entries(LANTERN_PALETTES)) {
        this.sprites[key] = makeChibiLanternSprite(palette);
      }
    }

    const count = this.reduced ? 5 : Math.min(12, Math.max(6, Math.round(w / 150)));
    this.items = Array.from({ length: count }, () => this.#spawn(true));

    for (const wish of this.wishes) {
      wish.x = Math.min(Math.max(wish.x, 48), Math.max(48, w - 48));
    }
  }

  #spawn(initial) {
    return {
      x: rand(this.w * 0.04, this.w * 0.96),
      y: initial ? rand(0, this.h) : this.h + rand(40, 220),
      size: rand(15, 26),
      vy: rand(6, 15) * (this.reduced ? 0.3 : 1),
      sway: rand(8, 22),
      swaySpeed: rand(0.25, 0.7),
      phase: rand(0, TAU),
      alpha: rand(0.55, 0.9),
    };
  }

  setWishes(list = []) {
    this.wishes = list.slice(0, 14).map((entry, idx) => ({
      id: entry.id || `w-${idx}`,
      text: String(entry.text || '').trim(),
      short: truncate(entry.text || '', 26),
      color: LANTERN_PALETTES[entry.color] ? entry.color : 'gold',
      x: rand(this.w * 0.12, this.w * 0.88),
      y: rand(this.h * 0.16, this.h * 0.88),
      size: rand(27, 33),
      vy: rand(14, 22) * (this.reduced ? 0.3 : 1),
      sway: rand(10, 22),
      swaySpeed: rand(0.3, 0.65),
      phase: rand(0, TAU),
      highlight: 0,
      screenX: 0,
      screenY: 0,
    }));
  }

  addWishLantern(entry) {
    const color = LANTERN_PALETTES[entry.color] ? entry.color : 'gold';
    const item = {
      id: entry.id || String(Date.now()),
      text: String(entry.text || '').trim(),
      short: truncate(entry.text || '', 26),
      color,
      x: rand(this.w * 0.22, this.w * 0.78),
      y: this.h - 40,
      size: 32,
      vy: (this.reduced ? 8 : 26),
      sway: rand(10, 20),
      swaySpeed: rand(0.35, 0.65),
      phase: rand(0, TAU),
      highlight: 2.2,
      screenX: this.w * 0.5,
      screenY: this.h - 40,
    };

    this.wishes.push(item);
    if (this.wishes.length > 14) this.wishes.shift();
    return item;
  }

  hitTest(px, py) {
    for (let i = this.wishes.length - 1; i >= 0; i--) {
      const wish = this.wishes[i];
      const d = Math.hypot(px - wish.screenX, py - wish.screenY);
      if (d <= 44) {
        wish.highlight = 2.5;
        return wish;
      }
    }
    return null;
  }

  update(dt, t) {
    for (let i = 0; i < this.items.length; i++) {
      const lantern = this.items[i];
      lantern.y -= lantern.vy * dt;

      if (lantern.y < -140) this.items[i] = this.#spawn(false);
    }

    for (const wish of this.wishes) {
      wish.y -= wish.vy * dt;
      if (wish.highlight > 0) wish.highlight = Math.max(0, wish.highlight - dt);
      wish.screenX = wish.x + Math.sin(t * wish.swaySpeed + wish.phase) * wish.sway;
      wish.screenY = wish.y;

      if (wish.y < -130) {
        wish.y = this.h + rand(90, 180);
        wish.x = rand(this.w * 0.1, this.w * 0.9);
      }
    }
  }

  draw(ctx, t) {
    const defaultSprite = this.sprites.gold;
    if (!defaultSprite) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const lantern of this.items) {
      const flicker = 0.84 + 0.16 * Math.sin(t * 2.1 + lantern.phase);
      const x = lantern.x + Math.sin(t * lantern.swaySpeed + lantern.phase) * lantern.sway;
      const w = lantern.size * 2.15;
      const h = w * 1.32;

      ctx.globalAlpha = lantern.alpha * flicker;
      ctx.drawImage(defaultSprite, x - w / 2, lantern.y - h / 2, w, h);
    }

    for (const wish of this.wishes) {
      const sprite = this.sprites[wish.color] ?? defaultSprite;
      const flicker = 0.9 + 0.1 * Math.sin(t * 2.6 + wish.phase);
      const boost = wish.highlight > 0 ? 1 + 0.14 * Math.sin(wish.highlight * 8) : 1;
      const x = wish.screenX;
      const y = wish.screenY;
      const w = wish.size * 2.3 * boost;
      const h = w * 1.32;

      ctx.globalAlpha = Math.min(1, 0.96 * flicker);
      ctx.drawImage(sprite, x - w / 2, y - h / 2, w, h);
    }

    ctx.restore();

    if (this.wishes.length > 0) {
      ctx.save();
      ctx.font = '600 11px "Quicksand", "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (const wish of this.wishes) {
        if (!wish.short) continue;
        const palette = LANTERN_PALETTES[wish.color] ?? LANTERN_PALETTES.gold;
        const label = `✦ ${wish.short}`;
        const labelY = wish.screenY + wish.size * 1.65;
        const textW = ctx.measureText(label).width;
        const padX = 11;
        const boxW = textW + padX * 2;
        const boxH = 22;

        ctx.globalAlpha = wish.highlight > 0 ? 0.98 : 0.78;
        ctx.fillStyle = 'rgba(34, 10, 26, 0.76)';
        roundedRect(ctx, wish.screenX - boxW / 2, labelY - boxH / 2, boxW, boxH, 11);
        ctx.fill();

        ctx.strokeStyle = wish.highlight > 0 ? 'rgba(255, 233, 181, 0.9)' : 'rgba(255, 200, 220, 0.42)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = palette.label;
        ctx.fillText(label, wish.screenX, labelY + 0.5);
      }

      ctx.restore();
    }

    ctx.globalAlpha = 1;
  }
}

function roundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function makeChibiLanternSprite(palette) {
  const W = 104;
  const H = 136;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const halo = ctx.createRadialGradient(W / 2, H * 0.44, 2, W / 2, H * 0.44, W * 0.72);
  halo.addColorStop(0, palette.halo0);
  halo.addColorStop(0.45, palette.halo1);
  halo.addColorStop(1, 'rgba(255, 120, 60, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  const bw = W * 0.54;
  const bh = H * 0.45;
  const x = (W - bw) / 2;
  const y = H * 0.25;

  const body = ctx.createLinearGradient(x, 0, x + bw, 0);
  body.addColorStop(0, palette.edge);
  body.addColorStop(0.28, palette.mid);
  body.addColorStop(0.5, palette.core);
  body.addColorStop(0.72, palette.mid);
  body.addColorStop(1, palette.edge);

  ctx.fillStyle = body;
  roundedRect(ctx, x, y, bw, bh, bw * 0.44);
  ctx.fill();

  // Khuôn mặt chibi cười trên lồng đèn
  ctx.strokeStyle = 'rgba(72, 16, 28, 0.65)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  // Mắt cười ^ ^
  ctx.beginPath();
  ctx.arc(W / 2 - 9, y + bh * 0.48, 3.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2 + 9, y + bh * 0.48, 3.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  // Miệng w nhỏ
  ctx.beginPath();
  ctx.arc(W / 2, y + bh * 0.54, 3.4, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  // Má hồng
  ctx.fillStyle = 'rgba(255, 120, 155, 0.45)';
  ctx.beginPath();
  ctx.ellipse(W / 2 - 14, y + bh * 0.56, 3.8, 2.2, 0, 0, TAU);
  ctx.ellipse(W / 2 + 14, y + bh * 0.56, 3.8, 2.2, 0, 0, TAU);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 226, 160, 0.88)';
  roundedRect(ctx, x + bw * 0.15, y - 4, bw * 0.7, 5, 2.5);
  ctx.fill();
  roundedRect(ctx, x + bw * 0.15, y + bh - 1, bw * 0.7, 5, 2.5);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 200, 120, 0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(W / 2, y + bh + 4);
  ctx.lineTo(W / 2, y + bh + 18);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 180, 90, 0.92)';
  ctx.beginPath();
  ctx.arc(W / 2, y + bh + 20, 3, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 210, 140, 0.7)';
  ctx.beginPath();
  ctx.arc(W / 2, y - 2, 4, Math.PI, TAU);
  ctx.stroke();

  return canvas;
}
