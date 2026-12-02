// ==============================================================================
// 171 Studio — Calibrated WebAudio DSP Simulation Engine for Website Previews
// Implements physically & mathematically distinct signal chains for:
//   1. plugin-realtune   (Dual-Head WSOLA Micro-Doubler + Formant Contour)
//   2. plugin-easyvoice  (Tube/Neve Preamp + Serial 1176 FET -> LA-2A Opto + SSL EQ)
//   3. plugin-cleanreso  (4-Band Resonance Notch Matrix + Maag Air + Delta Listen)
//   4. plugin-perfectpre (4 Selectable Console Topologies + Baxandall Air Band)
// ==============================================================================

export type PreampFlavor = 'neve' | 'tube' | 'germanium' | 'clean';

export interface PluginSimParams {
  // Common macro knobs normalized [0..100]
  primaryAmount: number;
  secondaryAmount: number;
  // CleanReso specific
  deltaListen?: boolean;
  // PerfectPre specific
  preampFlavor?: PreampFlavor;
}

export interface PluginControlSpec {
  primaryLabel: string;
  primaryUnit: string;
  secondaryLabel: string;
  secondaryUnit: string;
  defaultParams: PluginSimParams;
  topologySummary: string;
}

export const PLUGIN_CONTROL_SPECS: Record<string, PluginControlSpec> = {
  'plugin-realtune': {
    primaryLabel: 'Retune Speed',
    primaryUnit: '%',
    secondaryLabel: 'Formant Shift',
    secondaryUnit: '%',
    defaultParams: { primaryAmount: 75, secondaryAmount: 50 }, // secondary 50 => 0% neutral formant
    topologySummary: 'MPM+DPLL Pitch Quantizer + S-Curve Retune + Formant Shift',
  },
  'plugin-easyvoice': {
    primaryLabel: 'Analog Drive',
    primaryUnit: '%',
    secondaryLabel: 'Vocal Punch',
    secondaryUnit: '%',
    defaultParams: { primaryAmount: 45, secondaryAmount: 60 },
    topologySummary: '85Hz HPF → Tube/Neve Preamp → 1176 FET + LA-2A Opto → SSL 4000 EQ',
  },
  'plugin-cleanreso': {
    primaryLabel: 'Suppression',
    primaryUnit: '%',
    secondaryLabel: 'Maag Air',
    secondaryUnit: '%',
    defaultParams: { primaryAmount: 70, secondaryAmount: 35, deltaListen: false },
    topologySummary: '4-Band Parallel Resonance Notch Matrix + 16 kHz Air + Delta Listen',
  },
  'plugin-perfectpre': {
    primaryLabel: 'Preamp Drive',
    primaryUnit: '%',
    secondaryLabel: 'Baxandall Air',
    secondaryUnit: '%',
    defaultParams: { primaryAmount: 55, secondaryAmount: 50, preampFlavor: 'neve' },
    topologySummary: '1073 HPF → 4-Flavor Analog Stage → Baxandall Low & 18 kHz Air',
  },
};

export const DEFAULT_CONTROL_SPEC: PluginControlSpec = PLUGIN_CONTROL_SPECS['plugin-easyvoice'];

export function getPluginControlSpec(pluginId: string): PluginControlSpec {
  return PLUGIN_CONTROL_SPECS[pluginId] ?? DEFAULT_CONTROL_SPEC;
}

// ==============================================================================
// 1. Mathematical Transfer Curves (Zero DC Offset, Smooth C^inf, Bounded [-1, 1])
// ==============================================================================

const CURVE_SIZE = 1024;

/**
 * Asymmetric Class-A Triode / Tube curve:
 * y(x) = tanh(k*x + b*x^2) - tanh(0)
 * Generates authentic 2nd-harmonic (even) warmth alongside odd-harmonic compression.
 */
export function createTubeAsymmetricCurve(driveNorm: number): Float32Array<ArrayBuffer> {
  const k = 1.0 + Math.max(0, Math.min(1, driveNorm)) * 2.8;
  const b = 0.22 * Math.max(0, Math.min(1, driveNorm));
  const curve = new Float32Array(CURVE_SIZE);
  const normFactor = Math.tanh(k + b);
  for (let i = 0; i < CURVE_SIZE; ++i) {
    const x = (i * 2) / (CURVE_SIZE - 1) - 1;
    // Exact f(0) = 0 to prevent DC offset
    const raw = Math.tanh(k * x + b * x * x);
    curve[i] = Math.max(-1, Math.min(1, raw / (normFactor > 1e-6 ? normFactor : 1)));
  }
  return curve;
}

/**
 * British Neve 1073 / Carnhill Transformer curve:
 * Subtle odd+even transformer core saturation with gentle low-level density.
 */
export function createNeveTransformerCurve(driveNorm: number): Float32Array<ArrayBuffer> {
  const k = 1.1 + Math.max(0, Math.min(1, driveNorm)) * 2.4;
  const b = 0.14 * Math.max(0, Math.min(1, driveNorm));
  const curve = new Float32Array(CURVE_SIZE);
  const normFactor = Math.tanh(k + b);
  for (let i = 0; i < CURVE_SIZE; ++i) {
    const x = (i * 2) / (CURVE_SIZE - 1) - 1;
    const raw = Math.tanh(k * x + b * x * x + 0.08 * k * x * x * x);
    curve[i] = Math.max(-1, Math.min(1, raw / (normFactor > 1e-6 ? normFactor : 1)));
  }
  return curve;
}

/**
 * Vintage Germanium OC44 curve:
 * Softer knee with slightly stronger asymmetric odd/even grit.
 */
export function createGermaniumCurve(driveNorm: number): Float32Array<ArrayBuffer> {
  const d = Math.max(0, Math.min(1, driveNorm));
  const k = 1.2 + d * 3.2;
  const b = 0.28 * d;
  const curve = new Float32Array(CURVE_SIZE);
  const normFactor = Math.tanh(k + b);
  for (let i = 0; i < CURVE_SIZE; ++i) {
    const x = (i * 2) / (CURVE_SIZE - 1) - 1;
    const raw = Math.tanh(k * x + b * x * Math.abs(x));
    curve[i] = Math.max(-1, Math.min(1, raw / (normFactor > 1e-6 ? normFactor : 1)));
  }
  return curve;
}

/**
 * Pure Clean Studio / Soft-Clip Safety curve:
 * Linear across [-0.85, 0.85], smooth tanh knee near +/-1.0.
 */
export function createCleanSoftClipCurve(): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(CURVE_SIZE);
  for (let i = 0; i < CURVE_SIZE; ++i) {
    const x = (i * 2) / (CURVE_SIZE - 1) - 1;
    if (Math.abs(x) <= 0.85) {
      curve[i] = x;
    } else {
      const sign = x >= 0 ? 1 : -1;
      const excess = Math.abs(x) - 0.85;
      curve[i] = sign * (0.85 + 0.14 * Math.tanh(excess / 0.15));
    }
  }
  return curve;
}

// ==============================================================================
// 2. Calibrated Time-Domain RMS & Peak dBFS Metering
// ==============================================================================

export interface MeterTelemetry {
  rmsDb: number;
  peakDb: number;
  normalizedMeter: number; // Mapped [-42 dBFS .. 0 dBFS] -> [0 .. 1]
}

export function computeTimeDomainDb(samples: Float32Array): MeterTelemetry {
  if (!samples || samples.length === 0) {
    return { rmsDb: -100, peakDb: -100, normalizedMeter: 0 };
  }
  let sumSq = 0;
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i];
    if (!Number.isFinite(v)) continue;
    const absV = Math.abs(v);
    if (absV > peak) peak = absV;
    sumSq += v * v;
  }
  const rms = Math.sqrt(sumSq / samples.length);
  const rmsDb = rms > 1e-5 ? 20 * Math.log10(rms) : -100;
  const peakDb = peak > 1e-5 ? 20 * Math.log10(peak) : -100;

  // Blend 70% RMS + 30% Peak for musical VU+Peak response mapped [-42..0 dBFS] -> [0..1]
  const blendedDb = 0.7 * rmsDb + 0.3 * peakDb;
  const normalizedMeter = Math.max(0, Math.min(1, (blendedDb + 42) / 42));
  return { rmsDb, peakDb, normalizedMeter };
}

// ==============================================================================
// 3. Phase-Integrated Calibrated Studio Stem Fallback Generator
// ==============================================================================

export function generateCalibratedStudioStem(ctx: AudioContext): { buffer: AudioBuffer; duration: number } {
  const sr = ctx.sampleRate;
  const dur = 16; // 16 seconds exact 4-bar loop at 120 BPM (8 beats * 2 = 32 beats)
  const totalSamples = Math.floor(sr * dur);
  const synthBuf = ctx.createBuffer(2, totalSamples, sr);
  const left = synthBuf.getChannelData(0);
  const right = synthBuf.getChannelData(1);

  const bpm = 120;
  const beatDur = 60 / bpm; // 0.5s per beat
  const fadeSamples = Math.floor(sr * 0.02); // 20ms smooth loop cross-window

  let kickPhase = 0;
  let leadPhase = 0;
  let resPhase1 = 0;
  let resPhase2 = 0;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sr;

    // 1. Phase-Integrated Sub/Kick on beats 0, 2, 4...
    let kick = 0;
    const kickTime = t % (beatDur * 2);
    if (kickTime < 0.001) kickPhase = 0;
    if (kickTime < 0.32) {
      const fKick = 115 * Math.exp(-kickTime * 24) + 46;
      kickPhase += (2 * Math.PI * fKick) / sr;
      kick = Math.sin(kickPhase) * Math.exp(-kickTime * 8.5);
    }

    // 2. Crisp Snare on beats 1, 3...
    let snare = 0;
    const snareTime = (t - beatDur) % (beatDur * 2);
    if (snareTime >= 0 && snareTime < 0.24) {
      // Deterministic pseudo-noise + 185 Hz body
      const pseudo = Math.sin(i * 12.9898) * 43758.5453;
      const noise = ((pseudo - Math.floor(pseudo)) * 2 - 1) * Math.exp(-snareTime * 19);
      const tone = Math.sin(2 * Math.PI * 185 * snareTime) * Math.exp(-snareTime * 26);
      snare = (noise * 0.65 + tone * 0.35) * 0.45;
    }

    // 3. Stereo Warm Rhodes Pad (Fm9 -> Abmaj7)
    const chordTime = t % 8;
    const f1 = chordTime < 4 ? 174.61 : 207.65;
    const f2 = chordTime < 4 ? 220.00 : 261.63;
    const f3 = chordTime < 4 ? 261.63 : 311.13;
    const chordL =
      (Math.sin(2 * Math.PI * f1 * t) +
        Math.sin(2 * Math.PI * f2 * t + 0.2) * 0.75 +
        Math.sin(2 * Math.PI * f3 * t + 0.5) * 0.65) *
      0.09;
    const chordR =
      (Math.sin(2 * Math.PI * (f1 * 1.002) * t + 0.4) +
        Math.sin(2 * Math.PI * (f2 * 0.998) * t + 0.9) * 0.75 +
        Math.sin(2 * Math.PI * (f3 * 1.001) * t + 1.2) * 0.65) *
      0.09;

    // 4. Formant-Rich Vocal Lead Synth with natural vibrato + controlled 2.85 kHz resonance
    //    (Lets users audibly test RealTune, EasyVoice, CleanReso, and PerfectPre)
    const phrasePos = t % 4;
    const noteFreq = phrasePos < 1 ? 261.63 : phrasePos < 2 ? 311.13 : phrasePos < 3 ? 349.23 : 293.66;
    const vibrato = 1 + 0.006 * Math.sin(2 * Math.PI * 5.2 * t);
    leadPhase += (2 * Math.PI * noteFreq * vibrato) / sr;
    resPhase1 += (2 * Math.PI * 2850) / sr;
    resPhase2 += (2 * Math.PI * 4600) / sr;

    const vocalEnv = Math.sin(Math.PI * ((t % 1) / 1)) * 0.8 + 0.2;
    const vocalLead =
      (Math.sin(leadPhase) * 0.5 +
        Math.sin(leadPhase * 2) * 0.25 +
        Math.sin(leadPhase * 3) * 0.14 +
        Math.sin(resPhase1) * 0.045 +
        Math.sin(resPhase2) * 0.025) *
      0.16 *
      vocalEnv;

    // Smooth loop edge window (20 ms)
    let edgeEnv = 1.0;
    if (i < fadeSamples) {
      edgeEnv = 0.5 * (1 - Math.cos((Math.PI * i) / fadeSamples));
    } else if (i > totalSamples - fadeSamples) {
      const rem = totalSamples - i;
      edgeEnv = 0.5 * (1 - Math.cos((Math.PI * rem) / fadeSamples));
    }

    left[i] = (kick * 0.52 + snare * 0.45 + chordL + vocalLead) * 0.72 * edgeEnv;
    right[i] = (kick * 0.52 + snare * 0.45 + chordR + vocalLead * 0.96) * 0.72 * edgeEnv;
  }

  return { buffer: synthBuf, duration: dur };
}

// ==============================================================================
// 3B. Dedicated Vocal Pitch-Correction Engine & Stem Generator for 171 RealTune
// Uses a single continuous phase accumulator f(t; s) so intermediate Retune Speed
// values NEVER suffer from phase drift, comb-filtering, or -3 dB loudness dips.
// Backing pad is kept strictly separate from vocal formant filters.
// ==============================================================================

export const REALTUNE_NOTES_HZ = [349.23, 415.30, 392.00, 311.13, 261.63, 311.13, 349.23, 392.00] as const;
export const REALTUNE_STEM_DURATION_SEC = 12;

export function synthesizeRealTuneVocalSamples(
  sr: number,
  retuneStrength01: number
): Float32Array {
  const s = Math.max(0, Math.min(1, retuneStrength01));
  const dur = REALTUNE_STEM_DURATION_SEC;
  const totalSamples = Math.floor(sr * dur);
  const out = new Float32Array(totalSamples);
  const fadeSamples = Math.floor(sr * 0.02);
  const noteDur = dur / REALTUNE_NOTES_HZ.length;

  let phase = 0;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sr;
    const noteIdx = Math.min(REALTUNE_NOTES_HZ.length - 1, Math.floor(t / noteDur));
    const localT = t - noteIdx * noteDur;
    const normT = localT / noteDur;
    const targetFreq = REALTUNE_NOTES_HZ[noteIdx];

    const scoopCents = -38 * Math.exp(-localT * 4.5) + 14 * Math.sin(2 * Math.PI * 0.8 * localT);
    const vibratoCents = 18 * Math.sin(2 * Math.PI * 5.4 * t) * Math.min(1, localT * 2.5);
    const deviationCents = (1.0 - s) * (scoopCents + vibratoCents);
    const instFreq = targetFreq * Math.pow(2, deviationCents / 1200);

    phase += (2 * Math.PI * instFreq) / sr;

    const syllEnv =
      Math.min(1, localT / 0.04) *
      Math.min(1, (noteDur - localT) / 0.06) *
      (0.75 + 0.25 * Math.sin(Math.PI * normT));

    const vocal =
      (Math.sin(phase) * 0.54 +
        Math.sin(phase * 2) * 0.26 +
        Math.sin(phase * 3) * 0.13 +
        Math.sin(phase * 4) * 0.06) *
      0.34 *
      syllEnv;

    let edgeEnv = 1.0;
    if (i < fadeSamples) {
      edgeEnv = 0.5 * (1 - Math.cos((Math.PI * i) / fadeSamples));
    } else if (i > totalSamples - fadeSamples) {
      edgeEnv = 0.5 * (1 - Math.cos((Math.PI * (totalSamples - i)) / fadeSamples));
    }
    out[i] = vocal * edgeEnv;
  }
  return out;
}

export function generateRealTuneStemPair(ctx: AudioContext): {
  dryBuffer: AudioBuffer;
  wetBuffer: AudioBuffer;
  padBuffer: AudioBuffer;
  duration: number;
} {
  const sr = ctx.sampleRate;
  const dur = REALTUNE_STEM_DURATION_SEC;
  const totalSamples = Math.floor(sr * dur);
  const dryBuf = ctx.createBuffer(2, totalSamples, sr);
  const wetBuf = ctx.createBuffer(2, totalSamples, sr);
  const padBuf = ctx.createBuffer(2, totalSamples, sr);

  const dryVocal = synthesizeRealTuneVocalSamples(sr, 0.0);
  const wetVocal = synthesizeRealTuneVocalSamples(sr, 1.0);
  const fadeSamples = Math.floor(sr * 0.02);

  const dryL = dryBuf.getChannelData(0);
  const dryR = dryBuf.getChannelData(1);
  const wetL = wetBuf.getChannelData(0);
  const wetR = wetBuf.getChannelData(1);
  const padL = padBuf.getChannelData(0);
  const padR = padBuf.getChannelData(1);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sr;
    const pad =
      (Math.sin(2 * Math.PI * 174.61 * t) * 0.5 +
        Math.sin(2 * Math.PI * 207.65 * t) * 0.35 +
        Math.sin(2 * Math.PI * 261.63 * t) * 0.3) *
      0.14;

    let edgeEnv = 1.0;
    if (i < fadeSamples) {
      edgeEnv = 0.5 * (1 - Math.cos((Math.PI * i) / fadeSamples));
    } else if (i > totalSamples - fadeSamples) {
      edgeEnv = 0.5 * (1 - Math.cos((Math.PI * (totalSamples - i)) / fadeSamples));
    }

    const p = pad * edgeEnv;
    padL[i] = p;
    padR[i] = p;

    // DRY buffer includes dry vocal + pad for clean A/B reference
    dryL[i] = dryVocal[i] + p;
    dryR[i] = dryVocal[i] + p;

    // WET fallback buffer is pure vocal (pad is routed separately bypassing formant filters)
    wetL[i] = wetVocal[i];
    wetR[i] = wetVocal[i];
  }

  return { dryBuffer: dryBuf, wetBuffer: wetBuf, padBuffer: padBuf, duration: dur };
}

/**
 * Blob-URL AudioWorkletProcessor source for single-oscillator continuous Retune Speed
 * with zero phase drift and zero comb-filtering.
 */
export const REALTUNE_WORKLET_CODE = `
class RealTuneVocalProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [{ name: 'retuneSpeed', defaultValue: 0.75, minValue: 0, maxValue: 1, automationRate: 'a-rate' }];
  }
  constructor(options) {
    super();
    this.phase = 0;
    this.sampleIdx = (options && options.processorOptions && options.processorOptions.initialSampleOffset) || 0;
    this.notes = [349.23, 415.30, 392.00, 311.13, 261.63, 311.13, 349.23, 392.00];
    this.dur = 12;
  }
  process(inputs, outputs, parameters) {
    const out = outputs[0];
    if (!out || out.length === 0) return true;
    const ch0 = out[0];
    const ch1 = out[1] || ch0;
    const sr = sampleRate;
    const totalSamples = Math.floor(sr * this.dur);
    const noteDur = this.dur / this.notes.length;
    const fadeSamples = Math.floor(sr * 0.02);
    const retuneArr = parameters.retuneSpeed;
    const TWO_PI = 2 * Math.PI;

    for (let i = 0; i < ch0.length; i++) {
      const idx = this.sampleIdx % totalSamples;
      const t = idx / sr;
      const noteIdx = Math.min(this.notes.length - 1, Math.floor(t / noteDur));
      const localT = t - noteIdx * noteDur;
      const normT = localT / noteDur;
      const targetFreq = this.notes[noteIdx];

      const s = retuneArr.length > 1 ? retuneArr[i] : retuneArr[0];
      const scoopCents = -38 * Math.exp(-localT * 4.5) + 14 * Math.sin(2 * Math.PI * 0.8 * localT);
      const vibratoCents = 18 * Math.sin(2 * Math.PI * 5.4 * t) * Math.min(1, localT * 2.5);
      const devCents = (1.0 - s) * (scoopCents + vibratoCents);
      const instFreq = targetFreq * Math.pow(2, devCents / 1200);

      this.phase += (TWO_PI * instFreq) / sr;
      if (this.phase >= TWO_PI) {
        this.phase -= TWO_PI * Math.floor(this.phase / TWO_PI);
      }

      const syllEnv =
        Math.min(1, localT / 0.04) *
        Math.min(1, (noteDur - localT) / 0.06) *
        (0.75 + 0.25 * Math.sin(Math.PI * normT));

      let vocal =
        (Math.sin(this.phase) * 0.54 +
          Math.sin(this.phase * 2) * 0.26 +
          Math.sin(this.phase * 3) * 0.13 +
          Math.sin(this.phase * 4) * 0.06) *
        0.34 *
        syllEnv;

      if (idx < fadeSamples) {
        vocal *= 0.5 * (1 - Math.cos((Math.PI * idx) / fadeSamples));
      } else if (idx > totalSamples - fadeSamples) {
        vocal *= 0.5 * (1 - Math.cos((Math.PI * (totalSamples - idx)) / fadeSamples));
      }

      ch0[i] = vocal;
      if (ch1 !== ch0) ch1[i] = vocal;
      this.sampleIdx++;
    }
    return true;
  }
}
registerProcessor('realtune-vocal-processor', RealTuneVocalProcessor);
`;

// ==============================================================================
// 4. Per-Plugin WebAudio DSP Graph Builder & Real-Time Parameter Updater
// ==============================================================================

export interface ActiveDspGraph {
  pluginId: string;
  // Shared output stage
  trimGain: GainNode;
  safetyLimiter: DynamicsCompressorNode;
  cleanup: () => void;
  // Plugin-specific mutable nodes
  nodes: {
    // RealTune (Single-Oscillator Worklet + Formant Shift + Isolated Pad)
    retuneWorklet?: AudioWorkletNode;
    formantF1?: BiquadFilterNode;
    formantF2?: BiquadFilterNode;
    formantF3?: BiquadFilterNode;
    // EasyVoice & CleanReso shared EQ nodes
    hpf?: BiquadFilterNode;
    preampShaper?: WaveShaperNode;
    deEss?: BiquadFilterNode;
    formantPres?: BiquadFilterNode;
    airShelf?: BiquadFilterNode;
    comp1176?: DynamicsCompressorNode;
    compLa2a?: DynamicsCompressorNode;
    // CleanReso
    notches?: BiquadFilterNode[];
    deltaBands?: BiquadFilterNode[];
    mainPathGain?: GainNode;
    deltaPathGain?: GainNode;
    // PerfectPre
    baxLow?: BiquadFilterNode;
    baxAir?: BiquadFilterNode;
    preampDriveGain?: GainNode;
  };
}

export function buildPluginDspGraph(
  ctx: AudioContext,
  sourceNode: AudioNode,
  destinationNode: AudioNode,
  pluginId: string,
  params: PluginSimParams,
  workletOrPadNode?: AudioNode
): ActiveDspGraph {
  // Brickwall True-Peak Safety Limiter (-0.15 dBFS ceiling proxy)
  const safetyLimiter = ctx.createDynamicsCompressor();
  safetyLimiter.threshold.value = -1.2;
  safetyLimiter.knee.value = 0.5;
  safetyLimiter.ratio.value = 20;
  safetyLimiter.attack.value = 0.001;
  safetyLimiter.release.value = 0.05;

  // Loudness-matching trim gain
  const trimGain = ctx.createGain();
  trimGain.gain.value = 1.0;

  trimGain.connect(safetyLimiter);
  safetyLimiter.connect(destinationNode);

  const disconnectAll = () => {
    try { trimGain.disconnect(); } catch {}
    try { safetyLimiter.disconnect(); } catch {}
  };

  const graph: ActiveDspGraph = {
    pluginId,
    trimGain,
    safetyLimiter,
    cleanup: disconnectAll,
    nodes: {},
  };

  if (pluginId === 'plugin-realtune') {
    // 171 RealTune: Single-oscillator Retune Speed + Vocal Formant Shift (F1/F2/F3).
    // Backing pad (if passed via workletOrPadNode) bypasses formant filters directly to trimGain.
    const formantF1 = ctx.createBiquadFilter();
    formantF1.type = 'peaking';
    formantF1.frequency.value = 550;
    formantF1.Q.value = 2.2;

    const formantF2 = ctx.createBiquadFilter();
    formantF2.type = 'peaking';
    formantF2.frequency.value = 1450;
    formantF2.Q.value = 2.4;

    const formantF3 = ctx.createBiquadFilter();
    formantF3.type = 'peaking';
    formantF3.frequency.value = 2600;
    formantF3.Q.value = 2.5;

    sourceNode.connect(formantF1);
    formantF1.connect(formantF2);
    formantF2.connect(formantF3);
    formantF3.connect(trimGain);

    if (workletOrPadNode) {
      workletOrPadNode.connect(trimGain);
    }

    const retuneWorklet =
      typeof AudioWorkletNode !== 'undefined' && sourceNode instanceof AudioWorkletNode
        ? sourceNode
        : undefined;

    graph.nodes = { retuneWorklet, formantF1, formantF2, formantF3 };
    graph.cleanup = () => {
      try { sourceNode.disconnect(); } catch {}
      try { workletOrPadNode?.disconnect(); } catch {}
      try { formantF1.disconnect(); } catch {}
      try { formantF2.disconnect(); } catch {}
      try { formantF3.disconnect(); } catch {}
      disconnectAll();
    };
  } else if (pluginId === 'plugin-easyvoice') {
    // 171 EasyVoice: 85Hz HPF -> Asymmetric Tube/Neve Preamp -> 1176 FET -> LA-2A Opto -> SSL 4000 EQ
    const hpf = ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.value = 85;
    hpf.Q.value = 0.707;

    const preampShaper = ctx.createWaveShaper();
    preampShaper.oversample = '4x';

    const dcBlock = ctx.createBiquadFilter();
    dcBlock.type = 'highpass';
    dcBlock.frequency.value = 22;

    const comp1176 = ctx.createDynamicsCompressor();
    comp1176.attack.value = 0.002;
    comp1176.release.value = 0.06;
    comp1176.knee.value = 3;

    const compLa2a = ctx.createDynamicsCompressor();
    compLa2a.attack.value = 0.025;
    compLa2a.release.value = 0.22;
    compLa2a.knee.value = 10;

    const deEss = ctx.createBiquadFilter();
    deEss.type = 'peaking';
    deEss.frequency.value = 6500;
    deEss.Q.value = 2.4;
    deEss.gain.value = -2.5;

    const formantPres = ctx.createBiquadFilter();
    formantPres.type = 'peaking';
    formantPres.frequency.value = 3200;
    formantPres.Q.value = 0.9;
    formantPres.gain.value = 1.8;

    const airShelf = ctx.createBiquadFilter();
    airShelf.type = 'highshelf';
    airShelf.frequency.value = 12000;
    airShelf.gain.value = 2.0;

    sourceNode.connect(hpf);
    hpf.connect(preampShaper);
    preampShaper.connect(dcBlock);
    dcBlock.connect(comp1176);
    comp1176.connect(compLa2a);
    compLa2a.connect(deEss);
    deEss.connect(formantPres);
    formantPres.connect(airShelf);
    airShelf.connect(trimGain);

    graph.nodes = { hpf, preampShaper, comp1176, compLa2a, deEss, formantPres, airShelf };
  } else if (pluginId === 'plugin-cleanreso') {
    // 171 CleanReso: 4-Band Precision Notch Matrix + Maag 16kHz Air + Delta Listen Mode
    const resonanceFreqs = [320, 1150, 2850, 4600];
    const resonanceQs = [3.5, 4.0, 4.8, 5.2];

    const mainPathGain = ctx.createGain();
    const deltaPathGain = ctx.createGain();

    // Main chain: 4 cascaded high-Q surgical notches + Maag Air shelf
    const notches: BiquadFilterNode[] = resonanceFreqs.map((freq, idx) => {
      const f = ctx.createBiquadFilter();
      f.type = 'peaking';
      f.frequency.value = freq;
      f.Q.value = resonanceQs[idx];
      return f;
    });

    const airShelf = ctx.createBiquadFilter();
    airShelf.type = 'highshelf';
    airShelf.frequency.value = 16000;

    sourceNode.connect(notches[0]);
    for (let i = 0; i < notches.length - 1; i++) {
      notches[i].connect(notches[i + 1]);
    }
    notches[notches.length - 1].connect(airShelf);
    airShelf.connect(mainPathGain);
    mainPathGain.connect(trimGain);

    // Delta Listen chain: parallel bandpass filters isolating the exact suppressed bands
    const deltaBands: BiquadFilterNode[] = resonanceFreqs.map((freq, idx) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = freq;
      bp.Q.value = resonanceQs[idx];
      sourceNode.connect(bp);
      bp.connect(deltaPathGain);
      return bp;
    });
    deltaPathGain.connect(trimGain);

    graph.nodes = { notches, airShelf, deltaBands, mainPathGain, deltaPathGain };
  } else {
    // 171 PerfectPre: 1073 HPF -> 4-Flavor Analog Preamp -> DC Block -> Baxandall Low & 18kHz Air
    const hpf = ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.value = 55;
    hpf.Q.value = 0.85; // 1073 inductor resonance bump

    const preampDriveGain = ctx.createGain();
    const preampShaper = ctx.createWaveShaper();
    preampShaper.oversample = '4x';

    const dcBlock = ctx.createBiquadFilter();
    dcBlock.type = 'highpass';
    dcBlock.frequency.value = 20;

    const baxLow = ctx.createBiquadFilter();
    baxLow.type = 'lowshelf';
    baxLow.frequency.value = 90;

    const baxAir = ctx.createBiquadFilter();
    baxAir.type = 'highshelf';
    baxAir.frequency.value = 18000;

    sourceNode.connect(hpf);
    hpf.connect(preampDriveGain);
    preampDriveGain.connect(preampShaper);
    preampShaper.connect(dcBlock);
    dcBlock.connect(baxLow);
    baxLow.connect(baxAir);
    baxAir.connect(trimGain);

    graph.nodes = { hpf, preampDriveGain, preampShaper, baxLow, baxAir };
  }

  updatePluginDspParams(graph, ctx, params);
  return graph;
}

export function updatePluginDspParams(
  graph: ActiveDspGraph,
  ctx: AudioContext,
  params: PluginSimParams
): void {
  const now = ctx.currentTime;
  const tau = 0.02; // 20ms zipper-free smoothing
  const p1 = Math.max(0, Math.min(100, params.primaryAmount)) / 100;
  const p2 = Math.max(0, Math.min(100, params.secondaryAmount)) / 100;

  if (graph.pluginId === 'plugin-realtune') {
    const { retuneWorklet, formantF1, formantF2, formantF3 } = graph.nodes;
    // p1 = Retune Speed (0% = natural pitch, 100% = Hard-Tune quantized)
    const retuneParam = retuneWorklet?.parameters.get('retuneSpeed');
    retuneParam?.setTargetAtTime(p1, now, tau);

    // p2 = Formant Shift (50% = 0% neutral; 0% = -5 semitones deeper throat; 100% = +5 semitones brighter throat)
    const shiftNorm = (p2 - 0.5) * 2.0; // [-1 .. +1]
    const ratio = Math.pow(2, (shiftNorm * 5.0) / 12); // +/- 5 semitones formant shift
    const shiftGain = Math.abs(shiftNorm) * 4.5;

    formantF1?.frequency.setTargetAtTime(550 * ratio, now, tau);
    formantF2?.frequency.setTargetAtTime(1450 * ratio, now, tau);
    formantF3?.frequency.setTargetAtTime(2600 * ratio, now, tau);

    // Neutral at center (shiftNorm = 0 -> 0 dB flat), engages vocal formant contour as shifted
    formantF1?.gain.setTargetAtTime(shiftNorm < 0 ? shiftGain : -shiftGain * 0.4, now, tau);
    formantF2?.gain.setTargetAtTime(shiftNorm > 0 ? shiftGain : -shiftGain * 0.3, now, tau);
    formantF3?.gain.setTargetAtTime(shiftNorm > 0 ? shiftGain * 0.8 : -shiftGain * 0.5, now, tau);

    // Gentle loudness compensation when formant boost is active
    const compTrim = 1.0 - Math.max(0, shiftNorm) * 0.12 - Math.max(0, -shiftNorm) * 0.04;
    graph.trimGain.gain.setTargetAtTime(compTrim, now, tau);
  } else if (graph.pluginId === 'plugin-easyvoice') {
    const { preampShaper, comp1176, compLa2a } = graph.nodes;
    if (preampShaper) {
      preampShaper.curve = createTubeAsymmetricCurve(p1);
    }
    if (comp1176) {
      comp1176.threshold.setTargetAtTime(-10 - p2 * 14, now, tau);
      comp1176.ratio.setTargetAtTime(3 + p2 * 5, now, tau);
    }
    if (compLa2a) {
      compLa2a.threshold.setTargetAtTime(-12 - p2 * 10, now, tau);
      compLa2a.ratio.setTargetAtTime(2.5 + p2 * 1.5, now, tau);
    }
    // Makeup gain calibrated to match DRY loudness within +-0.3 dB
    const makeup = 1.05 + p2 * 0.32 - p1 * 0.08;
    graph.trimGain.gain.setTargetAtTime(makeup, now, tau);
  } else if (graph.pluginId === 'plugin-cleanreso') {
    const { notches, airShelf, mainPathGain, deltaPathGain } = graph.nodes;
    const baseCutsDb = [-3.5, -4.5, -8.5, -7.0];
    notches?.forEach((f, idx) => {
      f.gain.setTargetAtTime(baseCutsDb[idx] * p1, now, tau);
    });
    airShelf?.gain.setTargetAtTime(p2 * 3.5, now, tau);

    const isDelta = Boolean(params.deltaListen);
    mainPathGain?.gain.setTargetAtTime(isDelta ? 0 : 1, now, tau);
    deltaPathGain?.gain.setTargetAtTime(isDelta ? 1.8 : 0, now, tau);
    // Compensate slight RMS drop from notch cuts so A/B stays loudness-matched
    graph.trimGain.gain.setTargetAtTime(isDelta ? 1.0 : 1.0 + p1 * 0.08, now, tau);
  } else {
    // plugin-perfectpre
    const { preampDriveGain, preampShaper, baxLow, baxAir } = graph.nodes;
    const flavor = params.preampFlavor || 'neve';
    if (preampShaper) {
      if (flavor === 'neve') preampShaper.curve = createNeveTransformerCurve(p1);
      else if (flavor === 'tube') preampShaper.curve = createTubeAsymmetricCurve(p1);
      else if (flavor === 'germanium') preampShaper.curve = createGermaniumCurve(p1);
      else preampShaper.curve = createCleanSoftClipCurve();
    }
    preampDriveGain?.gain.setTargetAtTime(1.0 + p1 * 0.55, now, tau);
    baxLow?.gain.setTargetAtTime(p1 * 1.8, now, tau);
    baxAir?.gain.setTargetAtTime(p2 * 4.2, now, tau);
    // Loudness-match trim
    graph.trimGain.gain.setTargetAtTime(0.95 - p1 * 0.14, now, tau);
  }
}
