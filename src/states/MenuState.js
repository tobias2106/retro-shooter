export class MenuState {
  constructor(stateMachine, scoreSystem, canvas) {
    this.sm = stateMachine;
    this.scoreSystem = scoreSystem;
    this.canvas = canvas;
    this.blinkTimer = 0;
    this.blinkOn = true;
    this.titlePulse = 0;
  }

  enter() {
    this.blinkTimer = 0;
    this.blinkOn = true;
    this.titlePulse = 0;
  }

  exit() {}

  update(dt) {
    this.blinkTimer += dt;
    if (this.blinkTimer >= 0.5) {
      this.blinkTimer = 0;
      this.blinkOn = !this.blinkOn;
    }
    this.titlePulse += dt * 2;
  }

  render(ctx) {
    const W = this.canvas.width;
    const H = this.canvas.height;

    // Background
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, W, H);

    // Scanline effect
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (let y = 0; y < H; y += 3) {
      ctx.fillRect(0, y, W, 1);
    }

    // Star field
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 60; i++) {
      const sx = (i * 137 + 13) % W;
      const sy = (i * 211 + 7) % H;
      const size = i % 3 === 0 ? 2 : 1;
      ctx.fillRect(sx, sy, size, size);
    }

    // Title
    const pulse = Math.sin(this.titlePulse) * 0.15 + 0.85;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#00ffff';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('RETRO', W / 2, H / 2 - 60);
    ctx.fillStyle = '#ff4488';
    ctx.fillText('SHOOTER', W / 2, H / 2 - 20);
    ctx.restore();

    // Subtitle
    ctx.fillStyle = '#4488ff';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TOP-DOWN ARCADE', W / 2, H / 2 + 10);

    // Blink prompt
    if (this.blinkOn) {
      ctx.fillStyle = '#ffdd44';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('[ CLICK OR PRESS ENTER TO START ]', W / 2, H / 2 + 40);
    }

    // High score
    ctx.fillStyle = '#888888';
    ctx.font = '9px monospace';
    ctx.fillText(`HIGH SCORE: ${this.scoreSystem.highScore}`, W / 2, H / 2 + 65);

    // Controls
    ctx.fillStyle = '#555577';
    ctx.font = '8px monospace';
    ctx.fillText('ARROWS/WASD: MOVE   MOUSE: AIM   CLICK: SHOOT   ESC: PAUSE', W / 2, H - 15);

    // Pixel decoration corners
    ctx.fillStyle = '#00ffff';
    [[0,0],[W-8,0],[0,H-8],[W-8,H-8]].forEach(([x,y]) => {
      ctx.fillRect(x, y, 8, 8);
    });
  }

  handleInput(input) {
    if (input.isKeyDown('Enter') || input.wasMouseJustPressed(0)) {
      this.sm.transition('play', { levelIndex: 0 });
    }
  }
}
