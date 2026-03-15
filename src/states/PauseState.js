export class PauseState {
  constructor(stateMachine, canvas) {
    this.sm = stateMachine;
    this.canvas = canvas;
  }

  enter() {}
  exit() {}

  update(dt, input) {
    if (input.isKeyDown('Escape') || input.isKeyDown('KeyP')) {
      this.sm.transition('play', { resume: true });
    }
  }

  render(ctx, playStateRenderFn) {
    // Draw the game behind the pause overlay
    if (playStateRenderFn) playStateRenderFn(ctx);

    const W = this.canvas.width;
    const H = this.canvas.height;

    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#00ffff';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', W / 2, H / 2 - 20);

    ctx.fillStyle = '#ffdd44';
    ctx.font = '11px monospace';
    ctx.fillText('[ ESC or P to RESUME ]', W / 2, H / 2 + 15);

    ctx.fillStyle = '#888888';
    ctx.font = '9px monospace';
    ctx.fillText('Press ESC to resume', W / 2, H / 2 + 35);
  }

  handleInput(input) {
    if (input.isKeyDown('Escape') || input.isKeyDown('KeyP')) {
      this.sm.transition('play', { resume: true });
    }
  }
}
