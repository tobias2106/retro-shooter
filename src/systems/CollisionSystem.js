import { distanceSq } from '../utils/math.js';

function aabbOverlap(a, b) {
  return a.left < b.right && a.right > b.left &&
         a.top  < b.bottom && a.bottom > b.top;
}

function circleVsAABB(cx, cy, radius, rect) {
  const nearX = Math.max(rect.left, Math.min(cx, rect.right));
  const nearY = Math.max(rect.top,  Math.min(cy, rect.bottom));
  const dx = cx - nearX;
  const dy = cy - nearY;
  return dx * dx + dy * dy <= radius * radius;
}

export class CollisionSystem {
  /**
   * Check player bullets vs enemies.
   * Returns array of { enemy, bullet } hits.
   */
  checkBulletsVsEnemies(bullets, enemies) {
    const hits = [];
    bullets.forEach(bullet => {
      if (!bullet.alive || bullet.owner !== 'player') return;
      const r = bullet.width / 2;
      enemies.forEach(enemy => {
        if (!enemy.alive || enemy.isDead) return;
        if (circleVsAABB(bullet.x, bullet.y, r, enemy)) {
          hits.push({ enemy, bullet });
          bullet.alive = false;
        }
      });
    });
    return hits;
  }

  /**
   * Check enemy bullets vs player.
   */
  checkEnemyBulletsVsPlayer(bullets, player) {
    if (player.dead || player.isInvincible()) return [];
    const hits = [];
    bullets.forEach(bullet => {
      if (!bullet.alive || bullet.owner !== 'enemy') return;
      const r = bullet.width / 2;
      if (circleVsAABB(bullet.x, bullet.y, r, player)) {
        hits.push({ bullet });
        bullet.alive = false;
      }
    });
    return hits;
  }

  /**
   * Check enemies touching player (melee).
   */
  checkEnemiesVsPlayer(enemies, player) {
    if (player.dead || player.isInvincible()) return [];
    const hits = [];
    enemies.forEach(enemy => {
      if (!enemy.alive || enemy.isDead) return;
      if (aabbOverlap(enemy, player)) {
        hits.push({ enemy });
      }
    });
    return hits;
  }
}
