import { BaseEnemy } from './BaseEnemy.js';
import { angleBetween, distance } from '../../utils/math.js';

export class Grunt extends BaseEnemy {
  constructor() {
    super(20, 20);
    this.health = 60;
    this.maxHealth = 60;
    this.speed = 70;
    this.scoreValue = 100;
    this.meleeDamage = 10;
    this.meleeRange = 18;
  }

  resetState() {
    this.health = 60;
    this.maxHealth = 60;
  }

  update(dt, player) {
    if (this.isDead) {
      this.updateAnimation(dt);
      this.updateDeath(dt);
      return;
    }

    // Beeline toward player
    const angle = angleBetween(this.x, this.y, player.x, player.y);
    this.facing = angle;
    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this.updateAnimation(dt);
  }

  getAssetPrefix() { return 'grunt'; }
  getFrameCount() { return 2; }
  getWalkFrameName() { return `walk${this.animFrame}`; }
}
