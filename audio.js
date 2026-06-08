class SonicSeasoningEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.currentMode = null;
    this.noiseBuffer = null;
    
    // Node references for cleanup and dynamic updates
    this.activeNodes = {
      oscillators: [],
      filters: [],
      modulators: [],
      gains: []
    };

    // State parameters (x, y coordinates from XY Pad: 0.0 to 1.0)
    this.padX = 0.5;
    this.padY = 0.5;
  }

  init() {
    if (this.ctx) return;
    
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    
    // Connect routing
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
    
    this.generateNoiseBuffer();
  }

  generateNoiseBuffer() {
    const bufferSize = 2 * this.ctx.sampleRate;
    this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
  }

  start() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val) {
    if (!this.masterGain) return;
    this.masterGain.gain.linearRampToValueAtTime(val, this.ctx.currentTime + 0.1);
  }

  stopAllNodes() {
    // Fade out active nodes to avoid clicks
    const fadeOutTime = 0.15;
    const now = this.ctx.currentTime;
    
    // Copy references to local arrays for stopping asynchronously
    const oscillatorsToStop = [...this.activeNodes.oscillators];
    const gainsToStop = [...this.activeNodes.gains];
    
    // Clear tracking arrays immediately to prevent race conditions with setMode
    this.activeNodes.oscillators = [];
    this.activeNodes.filters = [];
    this.activeNodes.modulators = [];
    this.activeNodes.gains = [];

    gainsToStop.forEach(gainNode => {
      try {
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(gainNode.gain.value, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + fadeOutTime);
      } catch (e) {
        // Safe catch for nodes already ramped down or disconnected
      }
    });

    oscillatorsToStop.forEach(osc => {
      try {
        osc.stop(now + fadeOutTime + 0.05);
      } catch (e) {}
    });
  }

  setMode(mode) {
    if (!this.ctx) this.init();
    this.start();
    
    if (this.currentMode === mode) return;
    
    this.stopAllNodes();
    this.currentMode = mode;
    
    // Wait for fade out of previous sound
    setTimeout(() => {
      switch (mode) {
        case 'sweet':
          this.playSweet();
          break;
        case 'bitter':
          this.playBitter();
          break;
        case 'sour':
          this.playSour();
          break;
        case 'crispy':
          this.playCrispy();
          break;
      }
    }, 180);
  }

  updateParameters(x, y) {
    this.padX = x;
    this.padY = y;
    
    if (!this.ctx || !this.currentMode) return;
    
    const now = this.ctx.currentTime;
    
    if (this.currentMode === 'sweet') {
      // X maps to Base Frequency (700Hz to 1500Hz)
      const baseFreq = 700 + x * 800;
      // Y maps to LFO depth / Vibrato speed (0.5Hz to 8Hz)
      const lfoSpeed = 0.5 + y * 7.5;
      
      if (this.activeNodes.oscillators[0]) {
        this.activeNodes.oscillators[0].frequency.exponentialRampToValueAtTime(baseFreq, now + 0.1);
      }
      if (this.activeNodes.oscillators[1]) {
        this.activeNodes.oscillators[1].frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.1);
      }
      if (this.activeNodes.modulators[0]) {
        this.activeNodes.modulators[0].frequency.linearRampToValueAtTime(lfoSpeed, now + 0.1);
      }
    } 
    
    else if (this.currentMode === 'bitter') {
      // X maps to Filter Cutoff (80Hz to 400Hz)
      const cutoff = 80 + x * 320;
      // Y maps to Distortion amount / Resonance (Q: 1 to 12)
      const qValue = 1 + y * 11;
      
      if (this.activeNodes.filters[0]) {
        this.activeNodes.filters[0].frequency.exponentialRampToValueAtTime(cutoff, now + 0.1);
        this.activeNodes.filters[0].Q.linearRampToValueAtTime(qValue, now + 0.1);
      }
    } 
    
    else if (this.currentMode === 'sour') {
      // X maps to Pitch frequency (1200Hz to 2600Hz)
      const baseFreq = 1200 + x * 1400;
      // Y maps to fast Pitch modulation speed (8Hz to 25Hz)
      const modSpeed = 8 + y * 17;
      
      if (this.activeNodes.oscillators[0]) {
        this.activeNodes.oscillators[0].frequency.exponentialRampToValueAtTime(baseFreq, now + 0.1);
      }
      if (this.activeNodes.modulators[0]) {
        this.activeNodes.modulators[0].frequency.linearRampToValueAtTime(modSpeed, now + 0.1);
      }
    } 
    
    else if (this.currentMode === 'crispy') {
      // X maps to High-pass filter cutoff (3000Hz to 9000Hz)
      const cutoff = 3000 + x * 6000;
      // Y maps to envelope trigger rate/crackle frequency (speed of chewing texture)
      // Parameter updated dynamically in playback loop
    }
  }

  // --- Mode Implementations ---

  playSweet() {
    const now = this.ctx.currentTime;
    
    // Main soft carrier (Sine wave)
    const baseFreq = 700 + this.padX * 800;
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, now);
    
    // Overtone for music box / bell chime character
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now); // Perfect fifth or octave
    
    // Vibrato LFO
    const lfoSpeed = 0.5 + this.padY * 7.5;
    const vibratoLFO = this.ctx.createOscillator();
    vibratoLFO.type = 'sine';
    vibratoLFO.frequency.setValueAtTime(lfoSpeed, now);
    
    const vibratoGain = this.ctx.createGain();
    vibratoGain.gain.setValueAtTime(15, now); // Vibrato depth (Hz)
    
    // Envelope / Volume control
    const gainNode1 = this.ctx.createGain();
    gainNode1.gain.setValueAtTime(0.0001, now);
    gainNode1.gain.exponentialRampToValueAtTime(0.25, now + 0.5);
    
    const gainNode2 = this.ctx.createGain();
    gainNode2.gain.setValueAtTime(0.0001, now);
    gainNode2.gain.exponentialRampToValueAtTime(0.08, now + 0.3);

    // Audio node routing
    vibratoLFO.connect(vibratoGain);
    vibratoGain.connect(osc1.frequency); // Modulate pitch
    vibratoGain.connect(osc2.frequency);
    
    osc1.connect(gainNode1);
    osc2.connect(gainNode2);
    
    gainNode1.connect(this.masterGain);
    gainNode2.connect(this.masterGain);
    
    // Play
    osc1.start(now);
    osc2.start(now);
    vibratoLFO.start(now);
    
    // Save node references
    this.activeNodes.oscillators.push(osc1, osc2);
    this.activeNodes.modulators.push(vibratoLFO);
    this.activeNodes.gains.push(gainNode1, gainNode2);
  }

  playBitter() {
    const now = this.ctx.currentTime;
    
    const baseFreq = 95; // Deep rumble
    
    // Warm Sawtooth node
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(baseFreq, now);
    
    // Slight detune Square node for chorus/width
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(baseFreq - 2, now);
    
    // Lowpass filter
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const cutoff = 80 + this.padX * 320;
    const qValue = 1 + this.padY * 11;
    filter.frequency.setValueAtTime(cutoff, now);
    filter.Q.setValueAtTime(qValue, now);
    
    // Waveshaper distortion
    const distortion = this.ctx.createWaveShaper();
    distortion.curve = this.makeDistortionCurve(30);
    distortion.oversample = '4x';
    
    // Envelope gain
    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(0.35, now + 0.3);
    
    // Routing
    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(distortion);
    distortion.connect(gainNode);
    gainNode.connect(this.masterGain);
    
    osc1.start(now);
    osc2.start(now);
    
    this.activeNodes.oscillators.push(osc1, osc2);
    this.activeNodes.filters.push(filter);
    this.activeNodes.gains.push(gainNode);
  }

  makeDistortionCurve(amount) {
    const k = typeof amount === 'number' ? amount : 50;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  playSour() {
    const now = this.ctx.currentTime;
    
    const baseFreq = 1200 + this.padX * 1400;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle'; // Sharp but cleaner than saw
    osc.frequency.setValueAtTime(baseFreq, now);
    
    // Pitch jitter / Fast LFO for sour/prickling feeling
    const modSpeed = 8 + this.padY * 17;
    const fmOsc = this.ctx.createOscillator();
    fmOsc.type = 'sine';
    fmOsc.frequency.setValueAtTime(modSpeed, now);
    
    const fmGain = this.ctx.createGain();
    fmGain.gain.setValueAtTime(40, now); // fast pitch wobble depth
    
    // Volume rapid pulsing (tremolo) to give metallic sensation
    const tremoloOsc = this.ctx.createOscillator();
    tremoloOsc.type = 'sawtooth';
    tremoloOsc.frequency.setValueAtTime(modSpeed * 0.7, now);
    
    const tremoloGain = this.ctx.createGain();
    tremoloGain.gain.setValueAtTime(0.2, now);
    
    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(0.18, now + 0.2);
    
    // Modulations routing
    fmOsc.connect(fmGain);
    fmGain.connect(osc.frequency);
    
    // Routing
    osc.connect(gainNode);
    gainNode.connect(this.masterGain);
    
    // Play
    osc.start(now);
    fmOsc.start(now);
    
    this.activeNodes.oscillators.push(osc);
    this.activeNodes.modulators.push(fmOsc);
    this.activeNodes.gains.push(gainNode);
  }

  playCrispy() {
    const now = this.ctx.currentTime;
    
    // White noise playback
    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = this.noiseBuffer;
    noiseSource.loop = true;
    
    // High-pass filter to capture high-freq crunchy chew crackles
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    const cutoff = 3000 + this.padX * 6000;
    filter.frequency.setValueAtTime(cutoff, now);
    filter.Q.setValueAtTime(3, now);
    
    // Volume envelopes that create irregular crackling soundscapes
    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.02, now); // Low ambient level
    
    noiseSource.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);
    
    noiseSource.start(now);
    
    this.activeNodes.oscillators.push(noiseSource);
    this.activeNodes.filters.push(filter);
    this.activeNodes.gains.push(gainNode);
    
    // Start procedural crackle generation loop
    this.runCrispyCrackleLoop(gainNode);
  }

  runCrispyCrackleLoop(gainNode) {
    if (this.currentMode !== 'crispy' || !this.ctx) return;
    
    const now = this.ctx.currentTime;
    
    // Create random tiny envelope spikes mimicking food texture / crunch
    const crackleInterval = 40 + Math.random() * (200 - this.padY * 160); // fast crackles if high Y
    const duration = 0.01 + Math.random() * 0.04;
    const peakGain = 0.05 + Math.random() * 0.22;
    
    try {
      gainNode.gain.cancelScheduledValues(now);
      gainNode.gain.setValueAtTime(gainNode.gain.value, now);
      gainNode.gain.linearRampToValueAtTime(peakGain, now + 0.002);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);
    } catch (e) {}

    // Schedule next crackle
    setTimeout(() => {
      this.runCrispyCrackleLoop(gainNode);
    }, crackleInterval);
  }

  // Trigger manual single crunch sound on tap/interaction
  triggerCrunchBurst() {
    if (!this.ctx || this.currentMode !== 'crispy') return;
    
    const now = this.ctx.currentTime;
    const crunchSource = this.ctx.createBufferSource();
    crunchSource.buffer = this.noiseBuffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6000 + Math.random() * 2000, now);
    
    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.linearRampToValueAtTime(0.3, now + 0.005);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    
    crunchSource.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);
    
    crunchSource.start(now);
    crunchSource.stop(now + 0.15);
  }
}

// Expose globally
window.SonicSeasoningEngine = SonicSeasoningEngine;
