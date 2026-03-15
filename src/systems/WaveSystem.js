import { Grunt } from '../entities/enemies/Grunt.js';
import { Shooter } from '../entities/enemies/Shooter.js';
import { Charger } from '../entities/enemies/Charger.js';
import { Pool } from '../utils/pool.js';

const SPAWN_MARGIN = 40;

function spawnAtEdge(worldWidth, worldHeight) {
  const edge = Math.floor(Math.random() * 4);
  const margin = SPAWN_MARGIN;
  switch (edge) {
    case 0: return { x: Math.random() * worldWidth, y: margin };
    case 1: return { x: Math.random() * worldWidth, y: worldHeight - margin };
    case 2: return { x: margin, y: Math.random() * worldHeight };
    case 3: return { x: worldWidth - margin, y: Math.random() * worldHeight };
  }
}

export class WaveSystem {
  constructor() {
    this.gruntPool   = new Pool(() => new Grunt(),   30);
    this.shooterPool = new Pool(() => new Shooter(), 20);
    this.chargerPool = new Pool(() => new Charger(), 20);

    this.activeEnemies = [];
    this.waveIndex = 0;
    this.levelData = null;
    this.waveComplete = false;
    this.levelComplete = false;
    this.spawnDelay = 0;
    this.pendingSpawns = [];
  }

  startLevel(levelData) {
    this.levelData = levelData;
    this.waveIndex = 0;
    this.waveComplete = false;
    this.levelComplete = false;
    this.activeEnemies = [];
    this._releaseAll();
    this._spawnWave(0);
  }

  _releaseAll() {
    this.gruntPool.releaseAll();
    this.shooterPool.releaseAll();
    this.chargerPool.releaseAll();
  }

  _spawnWave(index) {
    const wave = this.levelData.waves[index];
    if (!wave) return;
    this.waveComplete = false;

    for (const group of wave.enemies) {
      for (let i = 0; i < group.count; i++) {
        const pos = spawnAtEdge(this.levelData.worldWidth, this.levelData.worldHeight);
        this._spawnEnemy(group.type, pos.x, pos.y);
      }
    }
  }

  _spawnEnemy(type, x, y) {
    let enemy = null;
    switch (type) {
      case 'grunt':   enemy = this.gruntPool.obtain();   break;
      case 'shooter': enemy = this.shooterPool.obtain(); break;
      case 'charger': enemy = this.chargerPool.obtain(); break;
    }
    if (!enemy) return;
    enemy.init(x, y);
    this.activeEnemies.push(enemy);
  }

  update(dt, player, worldWidth, worldHeight) {
    // Update all active enemies
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const e = this.activeEnemies[i];
      if (e instanceof Charger) {
        e.update(dt, player, worldWidth, worldHeight);
      } else {
        e.update(dt, player);
      }

      // Remove fully dead enemies
      if (!e.alive) {
        this._releaseEnemy(e);
        this.activeEnemies.splice(i, 1);
      }
    }

    // Check wave cleared
    if (!this.waveComplete && !this.levelComplete && this.activeEnemies.length === 0) {
      const nextWave = this.waveIndex + 1;
      if (nextWave < this.levelData.waves.length) {
        this.waveIndex = nextWave;
        this._spawnWave(nextWave);
      } else {
        this.levelComplete = true;
      }
    }
  }

  _releaseEnemy(enemy) {
    if (enemy instanceof Grunt) this.gruntPool.release(enemy);
    else if (enemy instanceof Shooter) this.shooterPool.release(enemy);
    else if (enemy instanceof Charger) this.chargerPool.release(enemy);
  }

  getEnemies() { return this.activeEnemies; }

  getCurrentWaveNumber() { return this.waveIndex + 1; }
  getTotalWaves() { return this.levelData ? this.levelData.waves.length : 0; }
}
