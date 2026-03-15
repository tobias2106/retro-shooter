export class LevelCompleteState {
  constructor(stateMachine, canvas) {
    this.sm = stateMachine;
    this.canvas = canvas;
    this.timer = 0;
    this.levelId = 1;
    this.score = 0;
    this.nextLevelIndex = 0;
    this.hasNext = false;
    this.blinkTimer = 0;
    this.blinkOn = true;
  }

  enter({ levelId, score, nextLevelIndex, hasNext }) {
    this.timer = 0;
    this.levelId = levelId;
    this.score = score;
    this.nextLevelIndex = nextLevelIndex;
    this.hasNext = hasNext;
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
        if (this.hasNext) {
          this.sm.transition('play', { levelIndex: this.nextLevelIndex });
        } else {
          this.sm.transition('menu');
        }
      }
    }
  }

  render(ctx) {
    const W = this.canvas.width;
    const H = this.canvas.height;

    ctx.fillStyle = '#001a0a';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1);

    ctx.fillStyle = '#44ff88';
    ctx.font = 'bold 30px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LEVEL CLEAR!', W / 2, H / 2 - 45);

    ctx.fillStyle = '#88ddff';
    ctx.font = '14px monospace';
    ctx.fillText(`LEVEL ${this.levelId} COMPLETE`, W / 2, H / 2 - 15);

    ctx.fillStyle = '#ffdd44';
    ctx.font = '12px monospace';
    ctx.fillText(`SCORE: ${this.score}`, W / 2, H / 2 + 10);

    if (this.timer > 1.5 && this.blinkOn) {
      ctx.fillStyle = '#aaaaff';
      ctx.font = '10px monospace';
      if (this.hasNext) {
        ctx.fillText('[ CLICK or ENTER → NEXT LEVEL ]', W / 2, H / 2 + 42);
      } else {
        ctx.fillStyle = '#ffdd44';
        ctx.fillText('YOU WIN! [ CLICK or ENTER → MENU ]', W / 2, H / 2 + 42);
      }
    }

    // Stars decoration
    ctx.fillStyle = '#ffdd44';
    for (let i = 0; i < 3; i++) {
      const x = W / 2 - 30 + i * 30;
      this._drawStar(ctx, x, H / 2 + 65, 8);
    }
  }

  _drawStar(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const px = x + Math.cos(angle) * r;
      const py = y + Math.sin(angle) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  handleInput(input) {}
}
