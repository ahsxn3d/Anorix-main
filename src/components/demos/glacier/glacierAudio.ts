// Pure Web Audio API procedural arctic soundscape + crystalline UI SFX (zero external files)

export class GlacierAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private lfoOsc: OscillatorNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
      this.buildAmbientBed();
    }
    return this.ctx;
  }

  private buildAmbientBed(): void {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;

    // 1) Filtered pink-ish arctic wind noise buffer (4 seconds looping)
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.03;
      b6 = white * 0.115926;
    }

    const wind = ctx.createBufferSource();
    wind.buffer = buffer;
    wind.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 1.4;

    // Slow LFO modulating wind sweep
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 190;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    this.lfoOsc = lfo;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.32;

    wind.connect(filter);
    filter.connect(windGain);
    windGain.connect(this.masterGain);
    wind.start();
    this.windSource = wind;

    // 2) Subtle cold crystalline sub-pad (A2 + E3 + B3)
    const freqs = [110, 164.81, 246.94];
    for (let i = 0; i < freqs.length; i++) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freqs[i];
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.045 : 0.018;
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start();
      this.padOscs.push(osc);
    }
  }

  public toggle(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    this.enabled = !this.enabled;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.enabled ? 0.65 : 0.0001, now, 0.25);

    if (this.enabled) {
      this.playChime(880, 0.08, 0.35);
    }
    return this.enabled;
  }

  private playChime(freq: number, volume: number, duration: number): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.005, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const g2 = ctx.createGain();
    g2.gain.value = 0.22;

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.02);
    osc2.stop(now + duration + 0.02);
  }

  public playHover(): void {
    this.playChime(1318.5, 0.045, 0.28);
  }

  public playInspect(): void {
    this.playChime(659.25, 0.06, 0.55);
    setTimeout(() => this.playChime(987.77, 0.055, 0.65), 65);
  }

  public playReturn(): void {
    this.playChime(587.33, 0.05, 0.42);
  }

  public playStation(): void {
    this.playChime(1046.5, 0.04, 0.36);
  }

  public dispose(): void {
    try {
      this.windSource?.stop();
      this.lfoOsc?.stop();
      for (const osc of this.padOscs) osc.stop();
      void this.ctx?.close();
    } catch {
      // ignore close errors
    }
    this.ctx = null;
    this.masterGain = null;
    this.windSource = null;
    this.lfoOsc = null;
    this.padOscs = [];
    this.enabled = false;
  }
}
