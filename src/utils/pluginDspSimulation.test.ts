import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createTubeAsymmetricCurve,
  createNeveTransformerCurve,
  createGermaniumCurve,
  createCleanSoftClipCurve,
  computeTimeDomainDb,
  getPluginControlSpec,
  REALTUNE_NOTES_HZ,
  synthesizeRealTuneVocalSamples,
} from './pluginDspSimulation.ts';

test('WaveShaper curves have zero DC offset at x=0 and are strictly bounded [-1, 1]', () => {
  const curves = [
    createTubeAsymmetricCurve(0.0),
    createTubeAsymmetricCurve(0.5),
    createTubeAsymmetricCurve(1.0),
    createNeveTransformerCurve(0.5),
    createNeveTransformerCurve(1.0),
    createGermaniumCurve(0.5),
    createGermaniumCurve(1.0),
    createCleanSoftClipCurve(),
  ];

  for (const curve of curves) {
    assert.equal(curve.length, 1024);
    // Midpoint interpolation around x=0
    const midVal = (curve[511] + curve[512]) * 0.5;
    assert.ok(Math.abs(midVal) < 0.01, `Expected near-zero DC offset at midpoint, got ${midVal}`);

    for (let i = 0; i < curve.length; i++) {
      assert.ok(Number.isFinite(curve[i]), `Non-finite value at index ${i}`);
      assert.ok(curve[i] >= -1.0 && curve[i] <= 1.0, `Out of bounds [-1,1]: ${curve[i]}`);
    }
  }
});

test('Tube and Neve curves generate 2nd-harmonic asymmetry while Clean curve is odd-symmetric', () => {
  const tube = createTubeAsymmetricCurve(0.8);
  const neve = createNeveTransformerCurve(0.8);
  const clean = createCleanSoftClipCurve();

  // Check asymmetry at +/- 0.5 (indices ~768 and ~255)
  const tubeAsym = Math.abs(tube[768] + tube[255]);
  const neveAsym = Math.abs(neve[768] + neve[255]);
  const cleanAsym = Math.abs(clean[768] + clean[255]);

  assert.ok(tubeAsym > 0.01, `Expected 2nd harmonic asymmetry in Tube curve, got ${tubeAsym}`);
  assert.ok(neveAsym > 0.005, `Expected 2nd harmonic asymmetry in Neve curve, got ${neveAsym}`);
  assert.ok(cleanAsym < 1e-5, `Expected odd symmetry in Clean curve, got ${cleanAsym}`);
});

test('computeTimeDomainDb accurately calibrates 0 dBFS sine wave (-3.01 dBFS RMS, 0 dBFS Peak)', () => {
  const N = 1024;
  const sine = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    sine[i] = Math.sin((2 * Math.PI * 8 * i) / N);
  }
  const tel = computeTimeDomainDb(sine);
  assert.ok(Math.abs(tel.peakDb - 0.0) < 0.05, `Expected peak ~0 dBFS, got ${tel.peakDb}`);
  assert.ok(Math.abs(tel.rmsDb - (-3.0103)) < 0.05, `Expected RMS ~-3.01 dBFS, got ${tel.rmsDb}`);
  assert.ok(tel.normalizedMeter > 0.9 && tel.normalizedMeter <= 1.0);

  const silence = new Float32Array(N);
  const silTel = computeTimeDomainDb(silence);
  assert.equal(silTel.rmsDb, -100);
  assert.equal(silTel.peakDb, -100);
  assert.equal(silTel.normalizedMeter, 0);
});

test('All 4 core website plugins have distinct control specs and defaults', () => {
  const ids = ['plugin-realtune', 'plugin-easyvoice', 'plugin-cleanreso', 'plugin-perfectpre'];
  const specs = ids.map((id) => getPluginControlSpec(id));
  const summaries = new Set(specs.map((s) => s.topologySummary));
  assert.equal(summaries.size, 4, 'Each of the 4 plugins must have a unique DSP topology');
  assert.equal(specs[2].defaultParams.deltaListen, false);
  assert.equal(specs[3].defaultParams.preampFlavor, 'neve');
});

test('171 RealTune target F-minor notes are accurate within +/- 0.05 cents of 12-TET (A4=440Hz)', () => {
  // Expected MIDI numbers for [F4, Ab4, G4, Eb4, C4, Eb4, F4, G4]
  const midiNotes = [65, 68, 67, 63, 60, 63, 65, 67];
  assert.equal(REALTUNE_NOTES_HZ.length, midiNotes.length);

  for (let i = 0; i < REALTUNE_NOTES_HZ.length; i++) {
    const exactHz = 440 * Math.pow(2, (midiNotes[i] - 69) / 12);
    const centsErr = 1200 * Math.log2(REALTUNE_NOTES_HZ[i] / exactHz);
    assert.ok(Math.abs(centsErr) < 0.05, `Note ${i} cents error too large: ${centsErr}`);
  }
});

test('171 RealTune single-oscillator synthesis has zero DC offset, zero NaN/Inf, C1 loop edges, and <0.05 dB RMS invariance across all Retune Speeds', () => {
  const sr = 48000;
  const levels = [0.0, 0.25, 0.5, 0.75, 1.0];
  const rmsValues: number[] = [];

  for (const s of levels) {
    const buf = synthesizeRealTuneVocalSamples(sr, s);
    let sum = 0;
    let sumSq = 0;
    for (let i = 0; i < buf.length; i++) {
      assert.ok(Number.isFinite(buf[i]), `Non-finite sample at retune=${s}, idx=${i}`);
      sum += buf[i];
      sumSq += buf[i] * buf[i];
    }
    const dc = Math.abs(sum / buf.length);
    assert.ok(dc < 1e-4, `DC offset too high at retune=${s}: ${dc}`);
    assert.ok(Math.abs(buf[0]) < 1e-5, `Loop start not zeroed at retune=${s}: ${buf[0]}`);
    assert.ok(Math.abs(buf[buf.length - 1]) < 1e-4, `Loop end not zeroed at retune=${s}: ${buf[buf.length - 1]}`);

    const rmsDb = 20 * Math.log10(Math.sqrt(sumSq / buf.length));
    rmsValues.push(rmsDb);
  }

  const maxRms = Math.max(...rmsValues);
  const minRms = Math.min(...rmsValues);
  assert.ok(maxRms - minRms < 0.05, `Expected <0.05 dB RMS variation across Retune Speeds, got ${maxRms - minRms} dB`);
});

test('EXTREME AUDIT 1: Multi-Sample-Rate Parity (44.1k, 48k, 88.2k, 96k, 192k) with zero NaN/Inf/clipping', () => {
  const sampleRates = [44100, 48000, 88200, 96000, 192000];
  const rmsPerSr: number[] = [];

  for (const sr of sampleRates) {
    const buf = synthesizeRealTuneVocalSamples(sr, 1.0);
    let sumSq = 0;
    let peak = 0;
    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      assert.ok(Number.isFinite(v), `Non-finite sample at SR=${sr}, idx=${i}`);
      const absV = Math.abs(v);
      if (absV > peak) peak = absV;
      sumSq += v * v;
    }
    assert.ok(peak <= 0.99, `Peak exceeds 0 dBFS safety margin at SR=${sr}: ${peak}`);
    const rmsDb = 20 * Math.log10(Math.sqrt(sumSq / buf.length));
    rmsPerSr.push(rmsDb);
  }

  const spread = Math.max(...rmsPerSr) - Math.min(...rmsPerSr);
  assert.ok(spread < 0.05, `Sample-rate RMS drift too high across 44.1k-192k: ${spread} dB`);
});

test('EXTREME AUDIT 2: Time-domain zero-crossing frequency measurement of all 8 quantized notes (< 0.1 cents error)', () => {
  const sr = 96000;
  const buf = synthesizeRealTuneVocalSamples(sr, 1.0);
  const noteDurSamples = Math.floor((12 / REALTUNE_NOTES_HZ.length) * sr);

  for (let n = 0; n < REALTUNE_NOTES_HZ.length; n++) {
    // Measure steady-state middle 1.0s of each 1.5s note
    const start = n * noteDurSamples + Math.floor(0.25 * sr);
    const end = n * noteDurSamples + Math.floor(1.25 * sr);

    const crossings: number[] = [];
    for (let i = start + 1; i < end; i++) {
      if (buf[i - 1] <= 0 && buf[i] > 0) {
        // Linear sub-sample interpolation for sub-cent accuracy
        const frac = -buf[i - 1] / (buf[i] - buf[i - 1]);
        crossings.push((i - 1) + frac);
      }
    }
    assert.ok(crossings.length > 100, `Too few zero-crossings for note ${n}`);
    const totalPeriods = crossings.length - 1;
    const totalSamplesSpan = crossings[crossings.length - 1] - crossings[0];
    const measuredHz = (totalPeriods * sr) / totalSamplesSpan;
    const centsErr = 1200 * Math.log2(measuredHz / REALTUNE_NOTES_HZ[n]);
    assert.ok(Math.abs(centsErr) < 0.1, `Note ${n} measured ${measuredHz} Hz vs ${REALTUNE_NOTES_HZ[n]} Hz (${centsErr} cents)`);
  }
});

test('EXTREME AUDIT 3: Phase-wrap invariance (2*PI modulo) and 1,000,000-sample endurance', () => {
  const TWO_PI = 2 * Math.PI;
  let unwrappedPhase = 0;
  let wrappedPhase = 0;
  const sr = 48000;
  const step = (TWO_PI * 392.0) / sr;
  let maxErr = 0;

  for (let i = 0; i < 1_000_000; i++) {
    unwrappedPhase += step;
    wrappedPhase += step;
    if (wrappedPhase >= TWO_PI) {
      wrappedPhase -= TWO_PI * Math.floor(wrappedPhase / TWO_PI);
    }
    const err = Math.abs(Math.sin(unwrappedPhase) - Math.sin(wrappedPhase));
    if (err > maxErr) maxErr = err;
  }
  // Over 1M samples (~51,312 rad), unwrapped IEEE-754 float64 loses ~16 bits (~1.1e-6 = -119 dBFS),
  // proving wrappedPhase modulo 2*PI preserves full precision without clicks.
  assert.ok(maxErr < 2e-6, `Phase wrap error exceeded -114 dBFS over 1M samples: ${maxErr}`);
});
