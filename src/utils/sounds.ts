"use client";

class NeuralAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambienceOsc: OscillatorNode | null = null;
  private isInitialized = false;
  private sequencerTimer: any = null;
  private beatCount = 0;

  private init() {
    if (this.isInitialized || typeof window === "undefined") return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
    this.masterGain.gain.value = 0.2; // Slightly lower master for beats
    this.isInitialized = true;
  }

  public async startAmbience() {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    // Low neural hum
    this.ambienceOsc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    
    this.ambienceOsc.type = 'sine';
    this.ambienceOsc.frequency.value = 40;
    
    filter.type = 'lowpass';
    filter.frequency.value = 300;
    
    this.ambienceOsc.connect(filter);
    filter.connect(this.masterGain);
    this.ambienceOsc.start();

    // Start Rhythmic Tech Beats
    this.startSequencer();
  }

  private startSequencer() {
    if (!this.ctx || !this.masterGain) return;
    
    const bpm = 120;
    const interval = 60 / bpm / 2; // 1/8 notes

    this.sequencerTimer = setInterval(() => {
      this.playBeat(this.beatCount);
      this.beatCount = (this.beatCount + 1) % 16;
    }, interval * 1000);
  }

  private playBeat(step: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Kick on 1, 5, 9, 13
    if (step % 4 === 0) {
      const kick = this.ctx.createOscillator();
      const kickGain = this.ctx.createGain();
      kick.connect(kickGain);
      kickGain.connect(this.masterGain);

      kick.frequency.setValueAtTime(150, now);
      kick.frequency.exponentialRampToValueAtTime(0.01, now + 0.15);
      kickGain.gain.setValueAtTime(0.3, now);
      kickGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

      kick.start(now);
      kick.stop(now + 0.15);
    }

    // Hat on off-beats
    if (step % 2 === 1) {
      const noise = this.ctx.createBufferSource();
      const bufferSize = this.ctx.sampleRate * 0.05;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      
      noise.buffer = buffer;
      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'highpass';
      noiseFilter.frequency.value = 7000;
      
      const noiseGain = this.ctx.createGain();
      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.masterGain);

      noiseGain.gain.setValueAtTime(0.05, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      noise.start(now);
      noise.stop(now + 0.05);
    }

    // Techy chirp on 7 and 15
    if (step === 7 || step === 15) {
      const chirp = this.ctx.createOscillator();
      const chirpGain = this.ctx.createGain();
      chirp.connect(chirpGain);
      chirpGain.connect(this.masterGain);

      chirp.type = 'sawtooth';
      chirp.frequency.setValueAtTime(880, now);
      chirp.frequency.exponentialRampToValueAtTime(2200, now + 0.02);
      chirpGain.gain.setValueAtTime(0.02, now);
      chirpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

      chirp.start(now);
      chirp.stop(now + 0.02);
    }
  }

  public stopAmbience() {
    if (this.ambienceOsc) {
      this.ambienceOsc.stop();
      this.ambienceOsc = null;
    }
    if (this.sequencerTimer) {
      clearInterval(this.sequencerTimer);
      this.sequencerTimer = null;
    }
  }

  public playSFX(type: 'click' | 'hover' | 'complete' | 'sync') {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.masterGain);

    const now = this.ctx.currentTime;

    switch (type) {
      case 'hover':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
        osc.start(now);
        osc.stop(now + 0.02);
        break;
      case 'click':
        osc.type = 'square';
        osc.frequency.setValueAtTime(600, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
        break;
      case 'sync':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.1);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      case 'complete':
        const sweep = this.ctx.createOscillator();
        const sweepGain = this.ctx.createGain();
        sweep.connect(sweepGain);
        sweepGain.connect(this.masterGain);
        sweep.type = 'sine';
        sweep.frequency.setValueAtTime(220, now);
        sweep.frequency.exponentialRampToValueAtTime(880, now + 1);
        sweepGain.gain.setValueAtTime(0.2, now);
        sweepGain.gain.linearRampToValueAtTime(0, now + 1);
        sweep.start(now);
        sweep.stop(now + 1);
        break;
    }
  }

  public setVolume(val: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = val;
    }
  }
}

export const audioEngine = typeof window !== "undefined" ? new NeuralAudioEngine() : null;

export const playSFX = (type: any) => {
  if (audioEngine) audioEngine.playSFX(type);
};
