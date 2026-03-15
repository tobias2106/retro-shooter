const COMBO_TIMEOUT = 3.0;
const SCORE_KEY = 'retroShooterHighScore';

export class ScoreSystem {
  constructor() {
    this.score = 0;
    this.highScore = 0;
    this.multiplier = 1;
    this.comboTimer = 0;
    this.comboKills = 0;

    try {
      const saved = localStorage.getItem(SCORE_KEY);
      if (saved) this.highScore = parseInt(saved, 10) || 0;
    } catch (_) {}
  }

  reset() {
    this.score = 0;
    this.multiplier = 1;
    this.comboTimer = 0;
    this.comboKills = 0;
  }

  addKill(baseValue) {
    const points = Math.round(baseValue * this.multiplier);
    this.score += points;
    this.comboKills += 1;
    this.comboTimer = COMBO_TIMEOUT;
    this.multiplier = 1 + Math.floor(this.comboKills / 2) * 0.5;
    this.multiplier = Math.min(this.multiplier, 5); // cap at 5x
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.saveHighScore();
    }
    return points;
  }

  onDamage() {
    // Reset combo on taking damage
    this.multiplier = 1;
    this.comboKills = 0;
    this.comboTimer = 0;
  }

  update(dt) {
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboTimer = 0;
        this.multiplier = 1;
        this.comboKills = 0;
      }
    }
  }

  saveHighScore() {
    try {
      localStorage.setItem(SCORE_KEY, String(this.highScore));
    } catch (_) {}
  }

  getDisplayMultiplier() {
    return this.multiplier;
  }
}
