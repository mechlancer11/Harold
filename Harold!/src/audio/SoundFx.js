// SoundFx — tiny Web Audio synth so we have sound with zero audio assets.
// Created on a user gesture (the menu PLAY button) so the AudioContext is
// allowed to make noise. Stored in the Phaser registry and reused across
// scene restarts.
export default class SoundFx {
  constructor() {
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = AC ? new AC() : null;
    this.muted = false;
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  // One oscillator "blip" with an attack/decay envelope.
  tone(freq, dur, type = 'sine', gain = 0.2, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  knock() {
    this.tone(95, 0.13, 'square', 0.32, 0);
    this.tone(85, 0.13, 'square', 0.32, 0.19);
  }

  ding() {
    this.tone(880, 0.10, 'sine', 0.22, 0);
    this.tone(1320, 0.14, 'sine', 0.16, 0.05);
  }

  buzz() {
    this.tone(150, 0.20, 'sawtooth', 0.22, 0);
    this.tone(110, 0.20, 'sawtooth', 0.18, 0.02);
  }

  slam() {
    this.tone(70, 0.42, 'square', 0.5, 0);
    this.tone(48, 0.5, 'sawtooth', 0.4, 0.02);
  }

  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.24, i * 0.1));
  }

  lid() {
    this.tone(320, 0.05, 'square', 0.22, 0);
    this.tone(200, 0.09, 'square', 0.18, 0.04);
  }
}
