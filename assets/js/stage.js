/**
 * stage.js — một vòng lặp requestAnimationFrame cho mọi lớp cảnh.
 * Mỗi lớp cần: resize(w, h, ctx) | update(dt, t) | draw(ctx, t, w, h)
 */

export class Stage {
  constructor(canvas, { reduced = false } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.layers = [];
    this.reduced = reduced;
    this.w = 0;
    this.h = 0;
    this.dpr = 1;
    this.elapsed = 0;
    this.last = 0;
    this.raf = 0;
    this.running = false;
    this.observer = null;

    this._loop = this._loop.bind(this);
    this._resize = this._resize.bind(this);
    this._onVisibility = () => {
      if (document.hidden) this.stop();
      else this.start();
    };
  }

  add(layer) {
    this.layers.push(layer);
    if (this.w > 0) layer.resize?.(this.w, this.h, this.ctx);
    return this;
  }

  mount() {
    this._resize();
    this.observer = new ResizeObserver(this._resize);
    this.observer.observe(this.canvas);
    window.addEventListener('orientationchange', this._resize);
    document.addEventListener('visibilitychange', this._onVisibility);
    this.start();
    return this;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this._loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  renderOnce() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    for (const layer of this.layers) layer.update?.(0, this.elapsed);
    for (const layer of this.layers) layer.draw?.(ctx, this.elapsed, this.w, this.h);
  }

  _resize() {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (width === this.w && height === this.h && dpr === this.dpr) return;

    this.w = width;
    this.h = height;
    this.dpr = dpr;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (const layer of this.layers) layer.resize?.(width, height, this.ctx);

    if (!this.running) this.renderOnce();
  }

  _loop(now) {
    if (!this.running) return;

    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    this.elapsed += dt;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    for (const layer of this.layers) layer.update?.(dt, this.elapsed);
    for (const layer of this.layers) layer.draw?.(ctx, this.elapsed, this.w, this.h);

    this.raf = requestAnimationFrame(this._loop);
  }

  destroy() {
    this.stop();
    this.observer?.disconnect();
    window.removeEventListener('orientationchange', this._resize);
    document.removeEventListener('visibilitychange', this._onVisibility);
  }
}
