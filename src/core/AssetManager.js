import { SpriteSheet } from '../rendering/SpriteSheet.js';
import {
  PLAYER_SPRITES, GRUNT_SPRITES, SHOOTER_SPRITES,
  CHARGER_SPRITES, BULLET_SPRITES
} from '../data/sprites.js';

export class AssetManager {
  constructor() {
    this.bitmaps = {};
  }

  async init() {
    const jobs = [];

    const register = (name, spriteData, scale = 3) => {
      const { palette, frames } = spriteData;
      for (const [frameName, frame] of Object.entries(frames)) {
        const key = `${name}_${frameName}`;
        const canvas = SpriteSheet.buildSprite(frame, palette, scale);
        jobs.push(
          createImageBitmap(canvas).then(bmp => {
            this.bitmaps[key] = bmp;
          })
        );
      }
    };

    register('player', PLAYER_SPRITES, 3);
    register('grunt', GRUNT_SPRITES, 3);
    register('shooter', SHOOTER_SPRITES, 3);
    register('charger', CHARGER_SPRITES, 3);
    register('bullet_player', BULLET_SPRITES.player, 3);
    register('bullet_enemy', BULLET_SPRITES.enemy, 3);

    await Promise.all(jobs);
  }

  get(key) {
    return this.bitmaps[key] || null;
  }
}
