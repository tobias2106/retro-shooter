export class GameOverState {
  constructor(stateMachine, scoreSystem, canvas) {
    this.sm = stateMachine;
    this.scoreSystem = scoreSystem;
    this.canvas = canvas;
    this.timer = 0;
    this.finalScore = 0;
    this.isHighScore = false;
    this.blinkTimer = 0;
    this.blinkOn = true;
  }

  enter({ score, highScore }) {
    this.timer = 0;
    this.finalScore = score || 0;
    this.isHighScore = this.finalScore >= (highScore || 0);
    this.blinkTimer = 0;
    this.blinkOn = true;
  }

  exit() {}

  update(dt, input) {
    this.timer += dt;
    this.blinkTimer += dt;
    if (this.blinkTimer >= 0.5) {
      this.blinkTimer = 0;
      this.blinkOn = !this.blinkOn;
    }

    if (this.timer > 1.5) {
      if (input.isKeyDown('Enter') || input.wasMouseJustPressed(0)) {
        this.sm.transition('menu');
      }
      if (input.isKeyDown('KeyR')) {
        this.sm.transition('play', { levelIndex: 0 });
      }
    }
  }

  render(ctx) {
    const W = this.canvas.width;
    const H = this.canvas.height;

    ctx.fillStyle = '#0a0005';
    ctx.fillRect(0, 0, W, H);

    // Scanlines
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1);

    ctx.fillStyle = '#ff2222';
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', W / 2, H / 2 - 50);

    ctx.fillStyle = '#ffdd44';
    ctx.font = '14px monospace';
    ctx.fillText(`SCORE: ${this.finalScore}`, W / 2, H / 2 - 10);

    if (this.isHighScore) {
      ctx.fillStyle = '#ff8844';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('NEW HIGH SCORE!', W / 2, H / 2 + 12);
    }

    ctx.fillStyle = '#888888';
    ctx.font = '9px monospace';
    ctx.fillText(`BEST: ${this.scoreSystem.highScore}`, W / 2, H / 2 + 28);

    if (this.timer > 1.5 && this.blinkOn) {
      ctx.fillStyle = '#aaaaff';
      ctx.font = '10px monospace';
      ctx.fillText('[ CLICK or ENTER → MENU ]  [ R → RESTART ]', W / 2, H / 2 + 55);
    }
  }

  handleInput(input) {}
}
