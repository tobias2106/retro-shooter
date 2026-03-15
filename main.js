import { GameLoop } from './src/core/GameLoop.js';
import { StateMachine } from './src/core/StateMachine.js';
import { InputManager } from './src/core/InputManager.js';
import { AssetManager } from './src/core/AssetManager.js';
import { Renderer } from './src/rendering/Renderer.js';
import { ScoreSystem } from './src/systems/ScoreSystem.js';
import { MenuState } from './src/states/MenuState.js';
import { PlayState } from './src/states/PlayState.js';
import { PauseState } from './src/states/PauseState.js';
import { LevelCompleteState } from './src/states/LevelCompleteState.js';
import { GameOverState } from './src/states/GameOverState.js';

async function main() {
  // Canvas setup
  const canvas = document.getElementById('gameCanvas');
  canvas.width = 640;
  canvas.height = 360;
  canvas.style.imageRendering = 'pixelated';

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Show loading screen
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, 640, 360);
  ctx.fillStyle = '#00ffff';
  ctx.font = '14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LOADING...', 320, 180);

  // Core systems
  const assets = new AssetManager();
  await assets.init();

  const input = new InputManager(canvas);
  const renderer = new Renderer(canvas);
  const scoreSystem = new ScoreSystem();
  const sm = new StateMachine();

  // Create states
  const menuState      = new MenuState(sm, scoreSystem, canvas);
  const playState      = new PlayState(sm, assets, input, renderer, scoreSystem, canvas);
  const pauseState     = new PauseState(sm, canvas);
  const levelComplete  = new LevelCompleteState(sm, canvas);
  const gameOverState  = new GameOverState(sm, scoreSystem, canvas);

  sm.register('menu', menuState);
  sm.register('play', playState);
  sm.register('pause', pauseState);
  sm.register('levelComplete', levelComplete);
  sm.register('gameOver', gameOverState);

  // Wire up pause state to render play behind it
  pauseState.render = (ctx) => {
    // Draw play state first (frozen)
    playState.render(ctx);
    // Then overlay
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#00ffff';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', W / 2, H / 2 - 20);
    ctx.fillStyle = '#ffdd44';
    ctx.font = '11px monospace';
    ctx.fillText('[ ESC or P to RESUME ]', W / 2, H / 2 + 15);
  };

  // Per-state update shims so states can access input
  const origMenuUpdate = menuState.update.bind(menuState);
  menuState.update = (dt) => {
    input.update();
    origMenuUpdate(dt);
    menuState.handleInput(input);
  };

  pauseState.update = (dt) => {
    input.update();
    if (input.isKeyDown('Escape') || input.isKeyDown('KeyP')) {
      if (!pauseState._keyHeld) {
        pauseState._keyHeld = true;
        sm.transition('play', { resume: true });
      }
    } else {
      pauseState._keyHeld = false;
    }
  };

  const origGOUpdate = gameOverState.update.bind(gameOverState);
  gameOverState.update = (dt) => {
    input.update();
    origGOUpdate(dt, input);
  };

  const origLCUpdate = levelComplete.update.bind(levelComplete);
  levelComplete.update = (dt) => {
    input.update();
    origLCUpdate(dt, input);
  };

  // Start at menu
  sm.transition('menu');

  // Game loop
  const loop = new GameLoop(
    (dt) => sm.update(dt),
    ()   => sm.render(ctx)
  );
  loop.start();
}

main().catch(err => {
  console.error('Failed to start game:', err);
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ff0000';
  ctx.font = '12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ERROR: ' + err.message, 320, 180);
  ctx.fillText('Check console for details', 320, 200);
});
