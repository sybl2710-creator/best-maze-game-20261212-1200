export class RunState {
  constructor() {
    this.state = 'title'; // 'title', 'playing', 'paused', 'win'
    this.difficulty = 1; // 1: Mudah, 2: Sedang, 3: Sulit
    this.seed = 42;
    this.timer = 0;
    this.steps = 0;
    this.fireflies = []; // array of {r, c, x, y, collected, pulse}
    this.firefliesCollected = 0;
    this.starRating = 3;
    this.bestTimes = { 1: null, 2: null, 3: null };
    this.loadBestTimes();
  }

  loadBestTimes() {
    try {
      const saved = localStorage.getItem('lentera_senja_bests');
      if (saved) {
        this.bestTimes = JSON.parse(saved);
      }
    } catch {
      // ignore
    }
  }

  saveBestTimes() {
    try {
      localStorage.setItem('lentera_senja_bests', JSON.stringify(this.bestTimes));
    } catch {
      // ignore
    }
  }

  recordWin() {
    const currentBest = this.bestTimes[this.difficulty];
    if (currentBest === null || this.timer < currentBest) {
      this.bestTimes[this.difficulty] = this.timer;
      this.saveBestTimes();
    }
    // Calculate star rating based on timer & fireflies
    let stars = 3;
    if (this.firefliesCollected < 5) stars = 1;
    else if (this.timer > 120) stars = 2;
    this.starRating = stars;
  }
}
