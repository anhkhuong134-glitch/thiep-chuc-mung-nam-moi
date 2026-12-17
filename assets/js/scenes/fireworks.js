/**
 * fireworks.js — pháo hoa 11 kiểu nổ (thêm sao kawaii, trái tim, hoa mai), tia lửa pháo bông và đại tiệc.
 */

import { rand, randInt, pick, TAU } from '../util.js';

const TYPES = [
  'peony',
  'ring',
  'willow',
  'palm',
  'double',
  'chrysanthemum',
  'heart',
  'blossom',
  'star',
  'strobe',
  'spiral',
];

export class Fireworks {
  constructor({ reduced = false, onBoom = null } = {}) {
    this.reduced = reduced;
    this.onBoom = onBoom;
    this.rockets = [];
    this.particles = [];
    this.flashes = [];
    this.finaleTimers = [];
    this.maxParticles = reduced ? 450 : 1200;
    this.active = false;
    this.nextAuto = 1.4;
    this.w = 1;
    this.h = 1;
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
  }

  setActive(value) {
    this.active = value;
    this.nextAuto = 0.6;
  }

  launchAt(x, y, options = {}) {
    const targetY = Math.min(Math.max(y, this.h * 0.08), this.h * 0.62);
    this.launch(x, targetY, options);
  }

  launch(x, targetY, { hue = null, type = null } = {}) {
    if (!this.h || this.rockets.length > 14) return;

    const duration = rand(0.68, 1.05);
    const drift = rand(-40, 40);
    const startY = this.h + 8;

    this.rockets.push({
      x,
      y: startY,
      tx: x + drift,
      ty: targetY,
      vx: drift / duration,
      vy: (targetY - startY) / duration,
      hue: hue ?? rand(0, 360),
      type: type ?? pick(TYPES),
      life: 0,
      duration,
      trail: [],
    });
  }

  volley(count = 4) {
    const total = this.reduced ? Math.min(2, count) : count;

    for (let i = 0; i < total; i++) {
      window.setTimeout(() => {
        this.launch(rand(this.w * 0.1, this.w * 0.9), rand(this.h * 0.12, this.h * 0.45), {
          hue: rand(0, 360),
        });
      }, i * 220 + rand(0, 160));
    }
  }

  finale() {
    for (const id of this.finaleTimers) window.clearTimeout(id);
    this.finaleTimers = [];

    if (this.reduced) {
      this.burstNow(this.w * 0.5, this.h * 0.3, 44, 'blossom');
      return;
    }

    const schedule = [
      { delay: 0, x: 0.2, y: 0.36, type: 'star', hue: 46 },
      { delay: 160, x: 0.8, y: 0.36, type: 'star', hue: 335 },
      { delay: 420, x: 0.5, y: 0.24, type: 'blossom', hue: 344 },
      { delay: 850, x: 0.32, y: 0.26, type: 'heart', hue: 346 },
      { delay: 1050, x: 0.68, y: 0.26, type: 'heart', hue: 332 },
      { delay: 1550, x: 0.16, y: 0.32, type: 'chrysanthemum', hue: 195 },
      { delay: 1700, x: 0.5, y: 0.2, type: 'strobe', hue: 45 },
      { delay: 1850, x: 0.84, y: 0.32, type: 'chrysanthemum', hue: 280 },
      { delay: 2450, x: 0.36, y: 0.22, type: 'willow', hue: 44 },
      { delay: 2620, x: 0.64, y: 0.22, type: 'willow', hue: 44 },
      { delay: 3000, x: 0.5, y: 0.28, type: 'double', hue: 340 },
    ];

    for (const cue of schedule) {
      const id = window.setTimeout(() => {
        this.launch(this.w * cue.x, this.h * cue.y, { hue: cue.hue, type: cue.type });
      }, cue.delay);
      this.finaleTimers.push(id);
    }
  }

  burstNow(x, y, hue = rand(0, 360), type = pick(TYPES)) {
    this.#burst(x, y, hue, type);
    this.onBoom?.();
  }

  spawnSpark(x, y) {
    if (this.reduced) return;
    const count = 3;
    const baseHue = rand(320, 410) % 360;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;
      const angle = rand(0, TAU);
      const speed = rand(26, 95);
      const life = rand(0.24, 0.48);
      this.particles.push({
        x: x + rand(-3, 3),
        y: y + rand(-3, 3),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        life,
        max: life,
        size: rand(1.2, 2.2),
        drag: 2.2,
        gravity: 95,
        streak: true,
        strobe: false,
        phase: 0,
        color: `hsl(${(baseHue + rand(-12, 16) + 360) % 360} 100% ${rand(70, 88)}%)`,
      });
    }
  }

  update(dt) {
    if (this.active && !this.reduced) {
      this.nextAuto -= dt;
      if (this.nextAuto <= 0) {
        this.nextAuto = rand(1.2, 2.8);
        this.launch(rand(this.w * 0.08, this.w * 0.92), rand(this.h * 0.1, this.h * 0.42));
      }
    }

    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const rocket = this.rockets[i];

      rocket.life += dt;
      rocket.trail.push({ x: rocket.x, y: rocket.y });
      if (rocket.trail.length > 7) rocket.trail.shift();

      rocket.x += rocket.vx * dt;
      rocket.y += rocket.vy * dt;
      rocket.vy += 30 * dt;

      if (rocket.y <= rocket.ty || rocket.life >= rocket.duration) {
        this.rockets.splice(i, 1);
        this.#burst(rocket.x, rocket.y, rocket.hue, rocket.type);
        this.onBoom?.();
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      particle.life -= dt;
      if (particle.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      const damp = Math.exp(-particle.drag * dt);
      particle.vx *= damp;
      particle.vy = particle.vy * damp + particle.gravity * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
    }

    for (let i = this.flashes.length - 1; i >= 0; i--) {
      this.flashes[i].life -= dt;
      if (this.flashes[i].life <= 0) this.flashes.splice(i, 1);
    }
  }

  #burst(x, y, hue, type) {
    const scale = this.reduced ? 0.55 : 1;
    let baseCount = randInt(64, 88);
    if (type === 'palm') baseCount = 46;
    else if (type === 'double') baseCount = 62;
    else if (type === 'willow') baseCount = 58;
    else if (type === 'chrysanthemum') baseCount = 86;
    else if (type === 'heart') baseCount = 64;
    else if (type === 'blossom' || type === 'star') baseCount = 70;
    else if (type === 'spiral') baseCount = 72;

    const count = Math.round(baseCount * scale);
    const secondHue = (hue + rand(90, 210)) % 360;
    const golden = type === 'willow';

    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;

      let vx;
      let vy;
      let particleHue = hue;
      let life = rand(1.15, 1.9);
      let drag = rand(1.3, 1.7);
      let gravity = rand(48, 70);
      let streak = false;
      const strobe = type === 'strobe';

      if (type === 'heart') {
        const t = (i / count) * TAU;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const speedScale = this.reduced ? 7.5 : 10.5;
        vx = hx * speedScale + rand(-6, 6);
        vy = hy * speedScale + rand(-6, 6);
        particleHue = i % 3 === 0 ? 45 : rand(336, 356);
        drag = 1.6;
        gravity = 32;
        life = rand(1.4, 1.85);
      } else if (type === 'star') {
        const idx = i % 10;
        const nextIdx = (idx + 1) % 10;
        const frac = (i / count);
        const rA = idx % 2 === 0 ? 195 : 88;
        const rB = nextIdx % 2 === 0 ? 195 : 88;
        const aA = (idx / 10) * TAU - Math.PI / 2;
        const aB = (nextIdx / 10) * TAU - Math.PI / 2;
        const lerpT = ((i % Math.max(1, Math.floor(count / 10))) / Math.max(1, Math.floor(count / 10)));
        const sp = (rA + (rB - rA) * lerpT) * (this.reduced ? 0.72 : 1);
        const ang = aA + (aB - aA) * lerpT;
        vx = Math.cos(ang) * sp + rand(-4, 4);
        vy = Math.sin(ang) * sp + rand(-4, 4);
        particleHue = (hue + frac * 60) % 360;
        drag = 1.45;
        gravity = 36;
      } else if (type === 'blossom') {
        if (i < count * 0.2) {
          const a = rand(0, TAU);
          const sp = rand(20, 62);
          vx = Math.cos(a) * sp;
          vy = Math.sin(a) * sp;
          particleHue = rand(40, 50);
        } else {
          const a = ((i - count * 0.2) / (count * 0.8)) * TAU;
          const r = 135 + 68 * Math.cos(5 * a);
          const sp = r * (this.reduced ? 0.72 : 1);
          vx = Math.cos(a) * sp + rand(-5, 5);
          vy = Math.sin(a) * sp + rand(-5, 5);
          particleHue = hue > 25 && hue < 65 ? rand(42, 50) : rand(336, 355);
        }
        drag = 1.45;
        gravity = 38;
        streak = true;
      } else if (type === 'spiral') {
        const a = (i / count) * TAU * 3;
        const sp = (60 + (i / count) * 185) * (this.reduced ? 0.75 : 1);
        vx = Math.cos(a) * sp;
        vy = Math.sin(a) * sp;
        particleHue = (hue + (i / count) * 110) % 360;
        streak = true;
      } else if (type === 'chrysanthemum') {
        const ringLayer = i % 2 === 0 ? 1 : 0.62;
        const a = (i / count) * TAU + rand(-0.03, 0.03);
        const sp = 225 * ringLayer * (this.reduced ? 0.75 : 1);
        vx = Math.cos(a) * sp;
        vy = Math.sin(a) * sp;
        particleHue = i % 2 === 0 ? hue : 45;
        streak = true;
        drag = 1.25;
        life = rand(1.3, 1.95);
      } else {
        const angle =
          type === 'ring' || type === 'double'
            ? (i / count) * TAU + rand(-0.02, 0.02)
            : rand(0, TAU);

        let speed;
        if (type === 'ring') speed = 215;
        else if (type === 'double') speed = i % 2 === 0 ? 225 : 135;
        else if (type === 'palm') speed = rand(60, 165);
        else speed = rand(70, 240);
        if (this.reduced) speed *= 0.75;

        vx = Math.cos(angle) * speed + rand(-8, 8);
        vy = Math.sin(angle) * speed + rand(-8, 8);
        life = rand(1.15, 1.9) * (golden ? 1.48 : 1);
        particleHue = golden ? rand(38, 48) : type === 'double' && i % 2 === 0 ? secondHue : hue;
        drag = golden ? 2.1 : type === 'palm' ? 1.15 : rand(1.3, 1.7);
        gravity = golden ? 30 : type === 'palm' ? 52 : rand(48, 70);
        streak = type === 'palm' || golden;
      }

      this.particles.push({
        x,
        y,
        vx,
        vy,
        life,
        max: life,
        size: rand(1.2, 2.5),
        drag,
        gravity,
        streak,
        strobe,
        phase: rand(0, TAU),
        color: `hsl(${particleHue} 100% ${rand(62, 78)}%)`,
      });
    }

    this.flashes.push({
      x,
      y,
      radius: rand(75, 138) * scale,
      life: 0.5,
      max: 0.5,
      hue: golden ? 42 : hue,
    });

    if (this.particles.length > this.maxParticles) {
      this.particles.splice(0, this.particles.length - this.maxParticles);
    }
  }

  draw(ctx, t = 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const flash of this.flashes) {
      const a = flash.life / flash.max;
      const radius = flash.radius * (1.4 - a * 0.4);
      const gradient = ctx.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, radius);
      gradient.addColorStop(0, `hsla(${flash.hue}, 100%, 82%, ${0.32 * a})`);
      gradient.addColorStop(1, 'hsla(0, 0%, 100%, 0)');

      ctx.globalAlpha = 1;
      ctx.fillStyle = gradient;
      ctx.fillRect(flash.x - radius, flash.y - radius, radius * 2, radius * 2);
    }

    for (const rocket of this.rockets) {
      ctx.fillStyle = `hsl(${rocket.hue} 100% 84%)`;

      for (let i = 0; i < rocket.trail.length; i++) {
        const point = rocket.trail[i];
        ctx.globalAlpha = (i / rocket.trail.length) * 0.55;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 1.6, 0, TAU);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(rocket.x, rocket.y, 2.3, 0, TAU);
      ctx.fill();
    }

    for (const particle of this.particles) {
      const a = particle.life / particle.max;
      let alpha = a * a * 0.95;
      if (particle.strobe && a < 0.72) {
        alpha *= 0.35 + 0.65 * Math.abs(Math.sin(t * 24 + particle.phase));
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;

      if (particle.streak) {
        ctx.strokeStyle = particle.color;
        ctx.lineWidth = particle.size * 0.8;
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(particle.x - particle.vx * 0.036, particle.y - particle.vy * 0.036);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * (0.45 + a * 0.55), 0, TAU);
        ctx.fill();
      }
    }

    for (let i = 0; i < this.particles.length; i += 3) {
      const particle = this.particles[i];
      const a = particle.life / particle.max;
      ctx.globalAlpha = a * a * 0.12;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * 3, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
