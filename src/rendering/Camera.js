import { lerp, clamp } from '../utils/math.js';

export class Camera {
  constructor(viewWidth, viewHeight) {
    this.x = 0;
    this.y = 0;
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
    this.worldWidth = viewWidth;
    this.worldHeight = viewHeight;
    this.shakeX = 0;
    this.shakeY = 0;
    this.shakeMagnitude = 0;
    this.shakeDuration = 0;
    this.shakeTimer = 0;
  }

  setWorldBounds(w, h) {
    this.worldWidth = w;
    this.worldHeight = h;
  }

  follow(targetX, targetY, dt) {
    const desiredX = targetX - this.viewWidth / 2;
    const desiredY = targetY - this.viewHeight / 2;
    this.x = lerp(this.x, desiredX, 8 * dt);
    this.y = lerp(this.y, desiredY, 8 * dt);

    // Clamp to world bounds
    this.x = clamp(this.x, 0, Math.max(0, this.worldWidth - this.viewWidth));
    this.y = clamp(this.y, 0, Math.max(0, this.worldHeight - this.viewHeight));
  }

  triggerShake(magnitude, duration) {
    this.shakeMagnitude = magnitude;
    this.shakeDuration = duration;
    this.shakeTimer = duration;
  }

  updateShake(dt) {
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      const t = this.shakeTimer / this.shakeDuration;
      const mag = this.shakeMagnitude * t;
      this.shakeX = (Math.random() - 0.5) * mag * 2;
      this.shakeY = (Math.random() - 0.5) * mag * 2;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }
  }

  begin(ctx) {
    ctx.save();
    ctx.translate(
      Math.round(-this.x + this.shakeX),
      Math.round(-this.y + this.shakeY)
    );
  }

  end(ctx) {
    ctx.restore();
  }

  // Convert screen position to world position
  screenToWorld(sx, sy) {
    return { x: sx + this.x, y: sy + this.y };
  }
}
