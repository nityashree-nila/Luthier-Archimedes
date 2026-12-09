/* =========================================================
   LUTHIER ARCHIMEDES — Procedural Acoustic Audio Engine
   ========================================================= */

(function (global) {
  "use strict";

  class WorkshopAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      try {
        this.muted = localStorage.getItem("luthier_archimedes_muted") === "true";
      } catch (_) {
        this.muted = false;
      }
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
      try {
        localStorage.setItem("luthier_archimedes_muted", String(this.muted));
      } catch (_) {}
      return this.muted;
    }

    toggleMute() {
      return this.setMuted(!this.muted);
    }

    playTone(freq, duration, type = "triangle", gainPeak = 0.14, delay = 0, slideTo = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playRotate(snapped = false) {
      // Crisp wooden fret click + warm string overtone
      this.playTone(190, 0.055, "triangle", 0.12, 0, 120);
      this.playTone(snapped ? 440 : 330, 0.09, "sine", 0.06, 0.01);
    }

    playGearEngage() {
      this.playTone(293.66, 0.12, "triangle", 0.11, 0);
      this.playTone(440.0, 0.18, "sine", 0.09, 0.04);
      this.playTone(587.33, 0.22, "sine", 0.08, 0.08);
    }

    playWaterRelease() {
      this.playTone(380, 0.11, "sine", 0.11, 0, 620);
      this.playTone(520, 0.09, "sine", 0.07, 0.04, 760);
    }

    playLiftRise() {
      this.playTone(330, 0.14, "sine", 0.08, 0, 495);
      this.playTone(495, 0.14, "triangle", 0.06, 0.06, 660);
    }

    playCleanPass(streak = 1) {
      const root = 392 * Math.pow(1.06, Math.min(streak - 1, 6));
      const notes = [root, root * 1.25, root * 1.5, root * 2];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.28, idx === 3 ? "sine" : "triangle", 0.11, idx * 0.055);
      });
    }

    playDissonance() {
      // Detuned snapped string tension twang
      this.playTone(155, 0.34, "sawtooth", 0.12, 0, 95);
      this.playTone(164, 0.34, "sawtooth", 0.11, 0, 88);
      this.playTone(233, 0.22, "square", 0.05, 0.02, 130);
    }

    playPhaseComplete() {
      const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
      chord.forEach((freq, i) => {
        this.playTone(freq, 0.55, "triangle", 0.11, i * 0.07);
      });
    }

    playTimerExpire() {
      [293.66, 246.94, 207.65, 164.81].forEach((freq, i) => {
        this.playTone(freq, 0.28, "triangle", 0.1, i * 0.11);
      });
    }
  }

  global.WorkshopAudio = WorkshopAudio;
})(window);
