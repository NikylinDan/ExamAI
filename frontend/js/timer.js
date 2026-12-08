/** FR-4: Таймер обратного отсчёта. */

class ExamTimer {
  constructor(displayEl, timeLimit, onExpire) {
    this.displayEl = displayEl;
    this.timeLeft = timeLimit;
    this.onExpire = onExpire;
    this.interval = null;
  }

  start() {
    this.update();
    this.interval = setInterval(() => {
      this.timeLeft--;
      this.update();
      if (this.timeLeft <= 0) {
        this.stop();
        this.onExpire?.();
      }
    }, 1000);
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  update() {
    const m = Math.floor(this.timeLeft / 60);
    const s = this.timeLeft % 60;
    this.displayEl.textContent =
      `${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
    this.displayEl.classList.toggle('warning', this.timeLeft < 60);
  }

  getElapsed() {
    return this.totalTime - this.timeLeft;
  }
}