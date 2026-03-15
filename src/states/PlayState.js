import { Player } from '../entities/Player.js';
import { Bullet } from '../entities/Bullet.js';
import { Pool } from '../utils/pool.js';
import { Camera } from '../rendering/Camera.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { WaveSystem } from '../systems/WaveSystem.js';
import { HUD } from '../rendering/HUD.js';
import { LEVELS } from '../data/levels.js';
import { angleBetween } from '../utils/math.js';

const PLAYER_BULLET_DAMAGE = 25;
const ENEMY_BULLET_DAMAGE = 12;
const MELEE_DAMAGE_PER_SEC = 15;
const MELEE_DAMAGE_INTERVAL = 0.5;

export class PlayState {
  constructor(stateMachine, assets, input, renderer, scoreSystem, canvas) {
    this.sm = stateMachine;
    this.assets = assets;
    this.input = input;
    this.renderer = renderer;
    this.scoreSystem = scoreSystem;
    this.canvas = canvas;

    this.player = new Player();
    this.bulletPool = new Pool(() => new Bullet(), 200);
    this.camera = new Camera(canvas.width, canvas.height);
    this.collisionSystem = new CollisionSystem();
    this.particleSystem = new ParticleSystem();
    this.waveSystem = new WaveSystem();
    this.hud = new HUD();

    this.levelIndex = 0;
    this.levelData = null;
    this.paused = false;
    this._meleeTimer = 0;
    this._levelCompleteTimer = 0;
    this._levelCompleteDelay = 2.0;
    this._levelCompleting = false;
    this._gameOverPending = false;
    this._gameOverTimer = 0;
    this._pauseKeyHeld = false;
  }

  enter({ levelIndex = 0, resume = false } = {}) {
    if (resume) {
      this.paused = false;
      return;
    }

    this.levelIndex = levelIndex;
    this.levelData = LEVELS[levelIndex];
    if (!this.levelData) {
      // No more levels — go to menu
      this.sm.transition('menu');
      return;
    }

    this.scoreSystem.reset();
    this.player.reset(this.levelData.playerStart.x, this.levelData.playerStart.y);
    this.bulletPool.releaseAll();
    this.particleSystem.pool.releaseAll();
    this.camera.setWorldBounds(this.levelData.worldWidth, this.levelData.worldHeight);
    this.camera.x = this.player.x - this.canvas.width / 2;
    this.camera.y = this.player.y - this.canvas.height / 2;

    this.renderer.buildBackground(
      this.levelData.worldWidth,
      this.levelData.worldHeight,
      this.levelData.bgColor,
      this.levelData.tileColor
    );

    this.waveSystem.startLevel(this.levelData);
    this.paused = false;
    this._meleeTimer = 0;
    this._levelCompleting = false;
    this._levelCompleteTimer = 0;
    this._gameOverPending = false;
    this._gameOverTimer = 0;
    this._pauseKeyHeld = false;
  }

  exit() {}

  update(dt) {
    this.input.update();

    // Pause toggle
    if (this.input.isKeyDown('Escape') || this.input.isKeyDown('KeyP')) {
      if (!this._pauseKeyHeld) {
        this._pauseKeyHeld = true;
        this.sm.transition('pause');
        return;
      }
    } else {
      this._pauseKeyHeld = false;
    }

    if (this._levelCompleting) {
      this._levelCompleteTimer += dt;
      if (this._levelCompleteTimer >= this._levelCompleteDelay) {
        const nextIndex = this.levelIndex + 1;
        this.sm.transition('levelComplete', {
          levelId: this.levelData.id,
          score: this.scoreSystem.score,
          nextLevelIndex: nextIndex,
          hasNext: nextIndex < LEVELS.length
        });
      }
      return;
    }

    // Get mouse in world space
    const mouseWorld = this.input.getMouseWorldPos(this.camera);

    // Update player
    this.player.update(dt, this.input, mouseWorld,
      this.levelData.worldWidth, this.levelData.worldHeight);

    // Shooting
    if (!this.player.dead && this.input.isMouseDown(0) && this.player.canShoot()) {
      this._spawnPlayerBullet(mouseWorld);
      this.player.onShoot();
    }

    // Update bullets
    this.bulletPool.forEach((bullet) => {
      bullet.update(dt);
      // Cull out-of-bounds bullets
      if (bullet.x < 0 || bullet.x > this.levelData.worldWidth ||
          bullet.y < 0 || bullet.y > this.levelData.worldHeight) {
        bullet.alive = false;
      }
      if (!bullet.alive) this.bulletPool.release(bullet);
    });

    // Update enemies
    this.waveSystem.update(dt, this.player,
      this.levelData.worldWidth, this.levelData.worldHeight);

    // --- Shooter enemies fire ---
    this.waveSystem.getEnemies().forEach(enemy => {
      if (enemy.wantsToFire) {
        this._spawnEnemyBullet(enemy.x, enemy.y, enemy.fireAngle);
        enemy.wantsToFire = false;
      }
    });

    // --- Collision detection ---
    const bullets = this.bulletPool.active;
    const enemies = this.waveSystem.getEnemies();

    // Player bullets vs enemies
    const bulletHits = this.collisionSystem.checkBulletsVsEnemies(bullets, enemies);
    bulletHits.forEach(({ enemy, bullet }) => {
      const killed = enemy.takeDamage(PLAYER_BULLET_DAMAGE);
      this.particleSystem.emitHit(bullet.x, bullet.y);
      if (killed) {
        const pts = this.scoreSystem.addKill(enemy.scoreValue);
        this.particleSystem.emitDeath(enemy.x, enemy.y, this._getEnemyColor(enemy));
        this.particleSystem.emitScoreFloat(enemy.x, enemy.y - 20, `+${pts}`);
        this.camera.triggerShake(3, 0.15);
      }
    });

    // Enemy bullets vs player
    const playerHits = this.collisionSystem.checkEnemyBulletsVsPlayer(bullets, this.player);
    playerHits.forEach(({ bullet }) => {
      const tookDamage = this.player.takeDamage(ENEMY_BULLET_DAMAGE);
      if (tookDamage) {
        this.scoreSystem.onDamage();
        this.particleSystem.emitHit(this.player.x, this.player.y);
        this.camera.triggerShake(5, 0.2);
      }
    });

    // Enemies melee vs player
    this._meleeTimer -= dt;
    if (this._meleeTimer <= 0) {
      this._meleeTimer = MELEE_DAMAGE_INTERVAL;
      const meleeHits = this.collisionSystem.checkEnemiesVsPlayer(enemies, this.player);
      meleeHits.forEach(() => {
        const tookDamage = this.player.takeDamage(MELEE_DAMAGE_PER_SEC * MELEE_DAMAGE_INTERVAL);
        if (tookDamage) {
          this.scoreSystem.onDamage();
          this.camera.triggerShake(4, 0.15);
        }
      });
    }

    // Update score & particles
    this.scoreSystem.update(dt);
    this.particleSystem.update(dt);

    // Update camera
    this.camera.follow(this.player.x, this.player.y, dt);
    this.camera.updateShake(dt);

    // Check game over
    if (this.player.dead && !this._gameOverPending) {
      this._gameOverPending = true;
      this._gameOverTimer = 1.5;
    }
    if (this._gameOverPending) {
      this._gameOverTimer -= dt;
      if (this._gameOverTimer <= 0) {
        this._gameOverPending = false;
        this.sm.transition('gameOver', {
          score: this.scoreSystem.score,
          highScore: this.scoreSystem.highScore
        });
      }
    }

    // Check level complete
    if (this.waveSystem.levelComplete && !this._levelCompleting) {
      this._levelCompleting = true;
      this._levelCompleteTimer = 0;
    }
  }

  _spawnPlayerBullet(mouseWorld) {
    const bullet = this.bulletPool.obtain();
    if (!bullet) return;
    const angle = angleBetween(this.player.x, this.player.y, mouseWorld.x, mouseWorld.y);
    // Spawn from front of player
    const spawnDist = 14;
    bullet.init(
      this.player.x + Math.cos(this.player.facing) * spawnDist,
      this.player.y + Math.sin(this.player.facing) * spawnDist,
      angle, 'player', PLAYER_BULLET_DAMAGE
    );
    this.particleSystem.emitMuzzleFlash(
      this.player.x + Math.cos(this.player.facing) * 14,
      this.player.y + Math.sin(this.player.facing) * 14,
      angle
    );
  }

  _spawnEnemyBullet(x, y, angle) {
    const bullet = this.bulletPool.obtain();
    if (!bullet) return;
    bullet.init(x, y, angle, 'enemy', ENEMY_BULLET_DAMAGE);
  }

  _getEnemyColor(enemy) {
    const type = enemy.constructor.name.toLowerCase();
    if (type === 'grunt') return '#ff6666';
    if (type === 'shooter') return '#cc88ff';
    if (type === 'charger') return '#ffaa44';
    return '#ffffff';
  }

  render(ctx) {
    this.renderer.clear();

    this.camera.begin(ctx);

    // Background
    this.renderer.drawBackground(this.camera);

    // Bullets (below entities)
    this.bulletPool.forEach(bullet => bullet.render(ctx, this.assets));

    // Enemies + player sorted by Y
    const enemies = this.waveSystem.getEnemies();
    const drawables = [...enemies, this.player];
    const sorted = drawables.sort((a, b) => a.y - b.y);
    for (const e of sorted) {
      if (e.render) e.render(ctx, this.assets);
    }

    // Particles
    this.particleSystem.render(ctx);

    this.camera.end(ctx);

    // HUD (screen space)
    this.hud.render(ctx, this.player, this.scoreSystem, this.waveSystem,
      this.levelData.id, this.canvas.width, this.canvas.height);

    // Level complete overlay
    if (this._levelCompleting) {
      ctx.fillStyle = 'rgba(0,255,100,0.12)';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.fillStyle = '#44ff88';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WAVE CLEAR!', this.canvas.width / 2, this.canvas.height / 2 - 10);
    }
  }
}
