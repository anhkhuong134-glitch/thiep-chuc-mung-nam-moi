/**
 * petals.js — cánh hoa, bông mai mũm mĩm và trái tim pastel rơi nhẹ.
 */

import { THEMES } from '../config.js';
import { rand, TAU } from '../util.js';

export class Petals {
  constructor({ reduced = false } = {}) {
    this.reduced = reduced;
    this.mode = 'mixed';
    this.items = [];
    this.bursts = [];
    this.w = 1;
    this.h = 1;
  }

  setTheme(themeId) {
    const theme = THEMES[themeId] ?? THEMES.lacquer;
    this.mode = theme.petalMode;
    for (const item of this.items) {
      const style = this.#pickStyle();
      item.fill = style.fill;
      item.center = style.center;
    }
  }

  resize(w, h) {
    this.w = w;
    this.h = h;

    const density = this.reduced ? 20000 : 7800;
    const count = Math.min(38, Math.max(12, Math.round((w * h) / density)));
    this.items = Array.from({ length: count }, () => this.#spawn(true));
  }

  #pickStyle() {
    switch (this.mode) {
      case 'gold':
        return {
          fill: `hsl(${rand(42, 50)} 96% ${rand(70, 80)}%)`,
          center: '#e87a38',
        };
      case 'pink':
        return {
          fill: `hsl(${rand(338, 352)} 94% ${rand(80, 88)}%)`,
          center: '#ffe082',
        };
      case 'jade':
        return Math.random() < 0.45
          ? { fill: `hsl(${rand(160, 174)} 74% ${rand(78, 88)}%)`, center: '#ffe082' }
          : { fill: `hsl(${rand(44, 50)} 88% 78%)`, center: '#fff9e6' };
      case 'starlight':
        return Math.random() < 0.5
          ? { fill: `hsl(${rand(42, 48)} 92% 78%)`, center: '#fff6d8' }
          : { fill: `hsl(${rand(265, 290)} 88% 86%)`, center: '#ffe082' };
      default:
        return Math.random() < 0.34
          ? { fill: `hsl(${rand(40, 49)} 90% 76%)`, center: '#e87a38' }
          : { fill: `hsl(${rand(338, 354)} 92% 84%)`, center: '#ffe082' };
    }
  }

  #pickKind() {
    const r = Math.random();
    if (r < 0.34) return 'blossom';
    if (r < 0.48) return 'heart';
    return 'petal';
  }

  #spawn(initial) {
    const style = this.#pickStyle();
    return {
      x: rand(-20, this.w + 20),
      y: initial ? rand(-this.h * 0.2, this.h) : rand(-60, -10),
      size: rand(5, 10.5),
      vy: rand(14, 34) * (this.reduced ? 0.35 : 1),
      vx: rand(-7, 7),
      sway: rand(6, 22),
      swaySpeed: rand(0.5, 1.4),
      phase: rand(0, TAU),
      rot: rand(0, TAU),
      spin: rand(-1.1, 1.1) * (this.reduced ? 0.3 : 1),
      alpha: rand(0.5, 0.94),
      kind: this.#pickKind(),
      fill: style.fill,
      center: style.center,
    };
  }

  burst(x, y, count = 18) {
    if (this.reduced) return;
    const total = Math.min(count, 28);
    for (let i = 0; i < total; i++) {
      if (this.bursts.length > 95) this.bursts.shift();
      const angle = rand(0, TAU);
      const speed = rand(65, 220);
      const style = this.#pickStyle();
      this.bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(22, 74),
        size: rand(5.2, 9.4),
        rot: rand(0, TAU),
        spin: rand(-3.5, 3.5),
        life: rand(1.1, 2.0),
        max: 2.0,
        kind: Math.random() < 0.5 ? 'heart' : 'blossom',
        fill: style.fill,
        center: style.center,
      });
    }
  }

  update(dt, t) {
    for (let i = 0; i < this.items.length; i++) {
      const petal = this.items[i];

      petal.y += petal.vy * dt;
      petal.x += (petal.vx + Math.sin(t * petal.swaySpeed + petal.phase) * petal.sway) * dt;
      petal.rot += petal.spin * dt;

      if (petal.y > this.h + 24) {
        this.items[i] = this.#spawn(false);
      } else if (petal.x < -40) {
        petal.x = this.w + 40;
      } else if (petal.x > this.w + 40) {
        petal.x = -40;
      }
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.bursts.splice(i, 1);
        continue;
      }
      const damp = Math.exp(-2.1 * dt);
      b.vx *= damp;
      b.vy = b.vy * damp + 65 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.spin * dt;
    }
  }

  #drawOne(ctx, petal, alpha) {
    const s = petal.size;
    ctx.save();
    ctx.translate(petal.x, petal.y);
    ctx.rotate(petal.rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = petal.fill;

    if (petal.kind === 'blossom') {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU - Math.PI / 2;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(a) * s * 0.56,
          Math.sin(a) * s * 0.56,
          s * 0.48,
          s * 0.34,
          a,
          0,
          TAU,
        );
        ctx.fill();
      }
      ctx.fillStyle = petal.center;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.28, 0, TAU);
      ctx.fill();
    } else if (petal.kind === 'heart') {
      const hs = s * 0.68;
      ctx.beginPath();
      ctx.moveTo(0, hs * 0.7);
      ctx.bezierCurveTo(hs * 1.2, -hs * 0.1, hs * 0.85, -hs * 1.15, 0, -hs * 0.35);
      ctx.bezierCurveTo(-hs * 0.85, -hs * 1.15, -hs * 1.2, -hs * 0.1, 0, hs * 0.7);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.92, -s * 0.58, s * 0.78, s * 0.66, 0, s);
      ctx.bezierCurveTo(-s * 0.78, s * 0.66, -s * 0.92, -s * 0.58, 0, -s);
      ctx.fill();

      ctx.globalAlpha = alpha * 0.35;
      ctx.fillStyle = '#fff6e9';
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.18, s * 0.5, 0, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  draw(ctx) {
    for (const petal of this.items) {
      this.#drawOne(ctx, petal, petal.alpha);
    }
    for (const b of this.bursts) {
      const fade = Math.min(1, b.life / 0.6);
      this.#drawOne(ctx, b, 0.92 * fade);
    }
    ctx.globalAlpha = 1;
  }
}
