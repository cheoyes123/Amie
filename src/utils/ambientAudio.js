class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.activeCleanup = null;
    this.volume = 0.55;
    this.isPlaying = false;
    this.currentTrack = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  createNoiseBuffer(type = 'pink', seconds = 4) {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = this.ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      if (type === 'brown') {
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 3.2;
        }
      } else {
        // Pink noise (Paul Kellet's refined method)
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.09;
          b6 = white * 0.115926;
        }
      }
    }
    return buffer;
  }

  startNoiseLayer({ type = 'pink', filterType = 'lowpass', freq = 600, q = 0.7, gain = 0.4 }) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(type, 5);
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, this.ctx.currentTime);
    filter.Q.setValueAtTime(q, this.ctx.currentTime);

    const layerGain = this.ctx.createGain();
    layerGain.gain.setValueAtTime(gain, this.ctx.currentTime);

    src.connect(filter);
    filter.connect(layerGain);
    layerGain.connect(this.masterGain);
    src.start();

    return {
      src,
      filter,
      layerGain,
      stop: () => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // already stopped
        }
      },
    };
  }

  buildLofi() {
    const disposables = [];
    // Soft vinyl crackle & room warmth
    const vinyl = this.startNoiseLayer({
      type: 'pink',
      filterType: 'bandpass',
      freq: 1400,
      q: 1.2,
      gain: 0.045,
    });
    const warmth = this.startNoiseLayer({
      type: 'brown',
      filterType: 'lowpass',
      freq: 260,
      q: 0.5,
      gain: 0.18,
    });
    disposables.push(() => vinyl.stop(), () => warmth.stop());

    // Gentle Rhodes-style chord progression (Fmaj7 -> Em7 -> Dm9 -> Cmaj7)
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94],
    ];
    let step = 0;

    const padFilter = this.ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(540, this.ctx.currentTime);
    padFilter.connect(this.masterGain);

    const triggerChord = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const freqs = chords[step % chords.length];
      step += 1;

      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 4, now);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.038, now + 0.9);
        g.gain.exponentialRampToValueAtTime(0.002, now + 5.2);

        osc.connect(g);
        g.connect(padFilter);
        osc.start(now);
        osc.stop(now + 5.4);
      });
    };

    triggerChord();
    const timer = setInterval(triggerChord, 5200);
    disposables.push(() => clearInterval(timer));

    return () => disposables.forEach((fn) => fn());
  }

  buildRain() {
    const base = this.startNoiseLayer({
      type: 'brown',
      filterType: 'lowpass',
      freq: 620,
      q: 0.6,
      gain: 0.45,
    });
    const drizzle = this.startNoiseLayer({
      type: 'pink',
      filterType: 'bandpass',
      freq: 1750,
      q: 0.9,
      gain: 0.14,
    });

    // Subtle slow LFO modulating drizzle airiness
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(0.11, this.ctx.currentTime);
    lfoGain.gain.setValueAtTime(260, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(drizzle.filter.frequency);
    lfo.start();

    return () => {
      base.stop();
      drizzle.stop();
      try {
        lfo.stop();
      } catch {
        // noop
      }
    };
  }

  buildCafe() {
    const murmur = this.startNoiseLayer({
      type: 'pink',
      filterType: 'lowpass',
      freq: 420,
      q: 0.8,
      gain: 0.36,
    });
    const roomAir = this.startNoiseLayer({
      type: 'brown',
      filterType: 'bandpass',
      freq: 220,
      q: 0.7,
      gain: 0.25,
    });

    // Occasional soft warm chime resonance
    const timer = setInterval(() => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const notes = [523.25, 587.33, 659.25, 783.99];
      osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)], now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.015, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 2.5);
    }, 4500);

    return () => {
      murmur.stop();
      roomAir.stop();
      clearInterval(timer);
    };
  }

  buildForest() {
    const wind = this.startNoiseLayer({
      type: 'pink',
      filterType: 'bandpass',
      freq: 440,
      q: 1.4,
      gain: 0.24,
    });

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(0.08, this.ctx.currentTime);
    lfoGain.gain.setValueAtTime(170, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(wind.filter.frequency);
    lfo.start();

    // Gentle 432Hz harmonic pad
    const drone1 = this.ctx.createOscillator();
    const drone2 = this.ctx.createOscillator();
    const droneGain = this.ctx.createGain();
    drone1.type = 'sine';
    drone2.type = 'sine';
    drone1.frequency.setValueAtTime(216, this.ctx.currentTime);
    drone2.frequency.setValueAtTime(324, this.ctx.currentTime);
    droneGain.gain.setValueAtTime(0.025, this.ctx.currentTime);

    drone1.connect(droneGain);
    drone2.connect(droneGain);
    droneGain.connect(this.masterGain);
    drone1.start();
    drone2.start();

    return () => {
      wind.stop();
      try {
        lfo.stop();
        drone1.stop();
        drone2.stop();
      } catch {
        // noop
      }
    };
  }

  play(trackId) {
    this.ensureContext();
    this.stopNodesOnly();

    this.currentTrack = trackId;
    this.isPlaying = true;

    const builders = {
      lofi: () => this.buildLofi(),
      rain: () => this.buildRain(),
      cafe: () => this.buildCafe(),
      forest: () => this.buildForest(),
    };

    const builder = builders[trackId] || builders.lofi;
    this.activeCleanup = builder();

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.5);
  }

  stopNodesOnly() {
    if (this.activeCleanup) {
      this.activeCleanup();
      this.activeCleanup = null;
    }
  }

  pause() {
    this.isPlaying = false;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0, now + 0.25);
    setTimeout(() => {
      if (!this.isPlaying) {
        this.stopNodesOnly();
      }
    }, 280);
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.ctx && this.masterGain && this.isPlaying) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
