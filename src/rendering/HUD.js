export class HUD {
  render(ctx, player, scoreSystem, waveSystem, levelId, canvasWidth, canvasHeight) {
    ctx.imageSmoothingEnabled = false;

    // --- Health bar (bottom-left) ---
    const barX = 10, barY = canvasHeight - 22;
    const barW = 120, barH = 12;
    const hpRatio = player.health / player.maxHealth;

    ctx.fillStyle = '#222';
    ctx.fillRect(barX, barY, barW, barH);

    const hpColor = hpRatio > 0.5 ? '#44dd44' : hpRatio > 0.25 ? '#dddd44' : '#dd2222';
    ctx.fillStyle = hpColor;
    ctx.fillRect(barX, barY, Math.round(barW * hpRatio), barH);

    ctx.strokeStyle = '#888';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.fillStyle = '#fff';
    ctx.font = '8px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`HP ${player.health}/${player.maxHealth}`, barX + 2, barY - 3);

    // --- Score (top-right) ---
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffdd44';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(`SCORE: ${scoreSystem.score}`, canvasWidth - 8, 14);

    ctx.fillStyle = '#aaaaaa';
    ctx.font = '8px monospace';
    ctx.fillText(`HI: ${scoreSystem.highScore}`, canvasWidth - 8, 24);

    if (scoreSystem.multiplier > 1) {
      ctx.fillStyle = '#ff8844';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(`${scoreSystem.multiplier.toFixed(1)}x COMBO`, canvasWidth - 8, 36);
    }

    // --- Wave indicator (top-center) ---
    ctx.textAlign = 'center';
    ctx.fillStyle = '#88ccff';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(
      `LEVEL ${levelId}  WAVE ${waveSystem.getCurrentWaveNumber()}/${waveSystem.getTotalWaves()}`,
      canvasWidth / 2,
      14
    );

    // --- Enemy count ---
    const enemyCount = waveSystem.getEnemies().length;
    ctx.fillStyle = '#cc8888';
    ctx.font = '8px monospace';
    ctx.fillText(`ENEMIES: ${enemyCount}`, canvasWidth / 2, 26);
  }
}
