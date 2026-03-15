import { BaseEnemy } from './BaseEnemy.js';
import { angleBetween, distance } from '../../utils/math.js';

const DETECT_RANGE = 200;
const CHARGE_SPEED = 240;
const PATROL_SPEED = 45;
const CHARGE_DURATION = 1.0;

export class Charger extends BaseEnemy {
  constructor() {
    super(22, 22);
    this.health = 100;
    this.maxHealth = 100;
    this.speed = PATROL_SPEED;
    this.scoreValue = 200;
    this.state = 'patrol'; // patrol | charging
    this.chargeTimer = 0;
    this.chargeAngle = 0;
    this.patrolAngle = Math.random() * Math.PI * 2;
    this.patrolTimer = 0;
    this.patrolTurnTime = 1.5 + Math.random() * 2;
  }

  resetState() {
    this.health = 100;
    this.maxHealth = 100;
    this.state = 'patrol';
    this.chargeTimer = 0;
    this.patrolAngle = Math.random() * Math.PI * 2;
    this.patrolTimer = 0;
  }

  update(dt, player, worldWidth, worldHeight) {
    if (this.isDead) {
      this.updateAnimation(dt);
      this.updateDeath(dt);
      return;
    }

    const dist = distance(this.x, this.y, player.x, player.y);

    if (this.state === 'patrol') {
      // Random patrol with occasional turns
      this.patrolTimer += dt;
      if (this.patrolTimer >= this.patrolTurnTime) {
        this.patrolTimer = 0;
        this.patrolTurnTime = 1.0 + Math.random() * 2;
        this.patrolAngle += (Math.random() - 0.5) * Math.PI;
      }

      // Bounce off world edges
      const margin = 40;
      if (this.x < margin || this.x > worldWidth - margin) {
        this.patrolAngle = Math.PI - this.patrolAngle;
      }
      if (this.y < margin || this.y > worldHeight - margin) {
        this.patrolAngle = -this.patrolAngle;
      }

      this.facing = this.patrolAngle;
      this.vx = Math.cos(this.patrolAngle) * PATROL_SPEED;
      this.vy = Math.sin(this.patrolAngle) * PATROL_SPEED;

      // Detect player
      if (dist < DETECT_RANGE) {
        this.state = 'charging';
        this.chargeTimer = CHARGE_DURATION;
        this.chargeAngle = angleBetween(this.x, this.y, player.x, player.y);
        this.facing = this.chargeAngle;
      }
    } else if (this.state === 'charging') {
      this.chargeTimer -= dt;
      if (this.chargeTimer <= 0) {
        this.state = 'patrol';
        this.patrolAngle = Math.random() * Math.PI * 2;
      }
      this.vx = Math.cos(this.chargeAngle) * CHARGE_SPEED;
      this.vy = Math.sin(this.chargeAngle) * CHARGE_SPEED;
      this.facing = this.chargeAngle;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this.updateAnimation(dt);
  }

  getAssetPrefix() { return 'charger'; }
  getFrameCount() { return 1; }
  getWalkFrameName() { return this.state === 'charging' ? 'charge' : 'patrol'; }
  getDeathFrameName() { return 'die0'; }
}
