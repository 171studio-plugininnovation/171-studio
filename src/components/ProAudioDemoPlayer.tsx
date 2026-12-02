import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Play, Pause, Volume2, VolumeX, Sliders, Ear } from 'lucide-react';
import { getAssetUrl } from '../utils/assetPath';
import {
  ActiveDspGraph,
  PluginSimParams,
  PreampFlavor,
  REALTUNE_WORKLET_CODE,
  buildPluginDspGraph,
  computeTimeDomainDb,
  generateCalibratedStudioStem,
  generateRealTuneStemPair,
  getPluginControlSpec,
  updatePluginDspParams,
} from '../utils/pluginDspSimulation';

export interface ProAudioDemoPlayerProps {
  pluginId: string;
  pluginName: string;
  category?: string;
  compact?: boolean;
}

export const ProAudioDemoPlayer: React.FC<ProAudioDemoPlayerProps> = ({
  pluginId,
  pluginName,
  compact = false,
}) => {
  const controlSpec = useMemo(() => getPluginControlSpec(pluginId), [pluginId]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isWet, setIsWet] = useState(true); // Default to WET (processed with 171 DSP)
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [meterLevel, setMeterLevel] = useState<number>(0);
  const [peakDbReadout, setPeakDbReadout] = useState<number>(-100);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(16);

  // Per-plugin interactive DSP parameters
  const [simParams, setSimParams] = useState<PluginSimParams>(controlSpec.defaultParams);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const dryGainNodeRef = useRef<GainNode | null>(null);
  const wetGainNodeRef = useRef<GainNode | null>(null);
  const masterGainNodeRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const timeDomainBufRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const drySourceRef = useRef<AudioBufferSourceNode | null>(null);
  const wetSourceRef = useRef<AudioNode | null>(null);
  const padSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const dspGraphRef = useRef<ActiveDspGraph | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const wetAudioBufferRef = useRef<AudioBuffer | null>(null);
  const padAudioBufferRef = useRef<AudioBuffer | null>(null);
  const workletReadyRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);
  const startTimeRef = useRef<number>(0);
  const pauseTimeRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const smoothMeterRef = useRef<number>(0);

  // Reset simParams when pluginId changes
  useEffect(() => {
    setSimParams(controlSpec.defaultParams);
  }, [controlSpec]);

  // Apply real-time parameter updates to active DSP graph
  useEffect(() => {
    if (dspGraphRef.current && audioCtxRef.current) {
      updatePluginDspParams(dspGraphRef.current, audioCtxRef.current, simParams);
    }
  }, [simParams]);

  // Initialize or get Web Audio Context & Load/Synthesize High-Definition Audio Demo Stem
  const initAudioEngine = async () => {
    if (audioCtxRef.current) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.value = isMuted ? 0 : volume;
    masterGain.connect(ctx.destination);
    masterGainNodeRef.current = masterGain;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    masterGain.connect(analyser);
    analyserRef.current = analyser;
    timeDomainBufRef.current = new Float32Array(analyser.fftSize);

    const dryGain = ctx.createGain();
    dryGain.gain.value = isWet ? 0 : 1;
    dryGain.connect(masterGain);
    dryGainNodeRef.current = dryGain;

    const wetGain = ctx.createGain();
    wetGain.gain.value = isWet ? 1 : 0;
    wetGain.connect(masterGain);
    wetGainNodeRef.current = wetGain;

    // 171 RealTune uses a dedicated sample-aligned DRY (natural pitch drift) vs WET (single-oscillator worklet + isolated pad)
    if (pluginId === 'plugin-realtune') {
      const { dryBuffer, wetBuffer, padBuffer, duration: rtDur } = generateRealTuneStemPair(ctx);
      audioBufferRef.current = dryBuffer;
      wetAudioBufferRef.current = wetBuffer;
      padAudioBufferRef.current = padBuffer;
      setDuration(rtDur);

      if (ctx.audioWorklet && typeof AudioWorkletNode !== 'undefined') {
        try {
          const blob = new Blob([REALTUNE_WORKLET_CODE], { type: 'application/javascript' });
          const url = URL.createObjectURL(blob);
          await ctx.audioWorklet.addModule(url);
          URL.revokeObjectURL(url);
          workletReadyRef.current = true;
        } catch {
          workletReadyRef.current = false;
        }
      }
      return;
    }

    // Try loading studio stem MP3
    try {
      const audioUrl = getAssetUrl('/assets/the-god-cypher/audio/11 Piotre ft. Resla - Dolce & Gabbana.mp3');
      const response = await fetch(audioUrl);
      if (response.ok) {
        const arrayBuf = await response.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrayBuf);
        const sampleRate = decoded.sampleRate;
        const segmentDuration = Math.min(25, decoded.duration);
        const segSamples = Math.max(1, Math.floor(sampleRate * segmentDuration));
        const fadeSamples = Math.floor(sampleRate * 0.02); // 20ms smooth loop fade
        const previewBuffer = ctx.createBuffer(decoded.numberOfChannels, segSamples, sampleRate);

        for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
          const srcData = decoded.getChannelData(ch);
          const destData = previewBuffer.getChannelData(ch);
          const offset = Math.max(0, Math.min(srcData.length - segSamples, Math.floor(sampleRate * 12)));
          for (let i = 0; i < segSamples; i++) {
            let env = 1.0;
            if (i < fadeSamples) {
              env = 0.5 * (1 - Math.cos((Math.PI * i) / fadeSamples));
            } else if (i > segSamples - fadeSamples) {
              env = 0.5 * (1 - Math.cos((Math.PI * (segSamples - i)) / fadeSamples));
            }
            destData[i] = (srcData[offset + i] || 0) * env;
          }
        }
        audioBufferRef.current = previewBuffer;
        setDuration(segmentDuration);
        return;
      }
    } catch {
      // Fallback: Synthesize calibrated studio acoustic groove with vocal-formant lead
    }

    const { buffer, duration: synthDur } = generateCalibratedStudioStem(ctx);
    audioBufferRef.current = buffer;
    setDuration(synthDur);
  };

  const cleanupSources = () => {
    if (drySourceRef.current) {
      try { drySourceRef.current.stop(); } catch {}
      try { drySourceRef.current.disconnect(); } catch {}
      drySourceRef.current = null;
    }
    if (wetSourceRef.current) {
      try {
        if ('stop' in wetSourceRef.current && typeof (wetSourceRef.current as AudioBufferSourceNode).stop === 'function') {
          (wetSourceRef.current as AudioBufferSourceNode).stop();
        }
      } catch {}
      try { wetSourceRef.current.disconnect(); } catch {}
      wetSourceRef.current = null;
    }
    if (padSourceRef.current) {
      try { padSourceRef.current.stop(); } catch {}
      try { padSourceRef.current.disconnect(); } catch {}
      padSourceRef.current = null;
    }
    if (dspGraphRef.current) {
      dspGraphRef.current.cleanup();
      dspGraphRef.current = null;
    }
  };

  const startPlayback = async () => {
    await initAudioEngine();
    if (!isMountedRef.current) return;
    const ctx = audioCtxRef.current;
    if (!ctx || !audioBufferRef.current) return;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (!isMountedRef.current) return;

    cleanupSources();

    const buffer = audioBufferRef.current;

    // DRY Chain: clean reference audio
    const drySrc = ctx.createBufferSource();
    drySrc.buffer = buffer;
    drySrc.loop = true;
    drySrc.connect(dryGainNodeRef.current!);
    drySourceRef.current = drySrc;

    const offset = pauseTimeRef.current % buffer.duration;

    // WET Chain: Dedicated per-plugin 171 Studio WebAudio DSP Engine
    if (pluginId === 'plugin-realtune') {
      let padSrc: AudioBufferSourceNode | undefined;
      if (padAudioBufferRef.current) {
        padSrc = ctx.createBufferSource();
        padSrc.buffer = padAudioBufferRef.current;
        padSrc.loop = true;
        padSourceRef.current = padSrc;
      }

      if (workletReadyRef.current && typeof AudioWorkletNode !== 'undefined') {
        const initialSampleOffset = Math.floor(offset * ctx.sampleRate);
        const workletNode = new AudioWorkletNode(ctx, 'realtune-vocal-processor', {
          numberOfInputs: 0,
          numberOfOutputs: 1,
          outputChannelCount: [2],
          parameterData: {
            retuneSpeed: Math.max(0, Math.min(1, simParams.primaryAmount / 100)),
          },
          processorOptions: { initialSampleOffset },
        });
        dspGraphRef.current = buildPluginDspGraph(ctx, workletNode, wetGainNodeRef.current!, pluginId, simParams, padSrc);
        wetSourceRef.current = workletNode;
      } else {
        const wetBufSrc = ctx.createBufferSource();
        wetBufSrc.buffer = wetAudioBufferRef.current || buffer;
        wetBufSrc.loop = true;
        dspGraphRef.current = buildPluginDspGraph(ctx, wetBufSrc, wetGainNodeRef.current!, pluginId, simParams, padSrc);
        wetSourceRef.current = wetBufSrc;
        wetBufSrc.start(0, offset);
      }

      drySrc.start(0, offset);
      padSrc?.start(0, offset);
    } else {
      const wetSrc = ctx.createBufferSource();
      wetSrc.buffer = buffer;
      wetSrc.loop = true;
      dspGraphRef.current = buildPluginDspGraph(ctx, wetSrc, wetGainNodeRef.current!, pluginId, simParams);
      wetSourceRef.current = wetSrc;

      drySrc.start(0, offset);
      wetSrc.start(0, offset);
    }

    startTimeRef.current = ctx.currentTime - offset;

    setIsPlaying(true);
    startMeterLoop();
  };

  const stopPlayback = () => {
    if (audioCtxRef.current) {
      pauseTimeRef.current = audioCtxRef.current.currentTime - startTimeRef.current;
    }
    cleanupSources();
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setIsPlaying(false);
    setMeterLevel(0);
    setPeakDbReadout(-100);
    smoothMeterRef.current = 0;
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback();
    }
  };

  // Smooth Loudness-Matched A/B Crossfade between DRY and WET
  const toggleDryWet = (toWet: boolean) => {
    setIsWet(toWet);
    if (!audioCtxRef.current || !dryGainNodeRef.current || !wetGainNodeRef.current) return;
    const now = audioCtxRef.current.currentTime;
    const fadeTime = 0.035; // 35ms seamless click-free crossfade

    const currentDry = dryGainNodeRef.current.gain.value;
    const currentWet = wetGainNodeRef.current.gain.value;
    dryGainNodeRef.current.gain.cancelScheduledValues(now);
    wetGainNodeRef.current.gain.cancelScheduledValues(now);

    if (toWet) {
      dryGainNodeRef.current.gain.setValueAtTime(currentDry, now);
      dryGainNodeRef.current.gain.linearRampToValueAtTime(0, now + fadeTime);
      wetGainNodeRef.current.gain.setValueAtTime(currentWet, now);
      wetGainNodeRef.current.gain.linearRampToValueAtTime(1, now + fadeTime);
    } else {
      dryGainNodeRef.current.gain.setValueAtTime(currentDry, now);
      dryGainNodeRef.current.gain.linearRampToValueAtTime(1, now + fadeTime);
      wetGainNodeRef.current.gain.setValueAtTime(currentWet, now);
      wetGainNodeRef.current.gain.linearRampToValueAtTime(0, now + fadeTime);
    }
  };

  // Calibrated Time-Domain RMS/Peak dBFS Meter Loop
  const startMeterLoop = () => {
    const update = () => {
      if (analyserRef.current && timeDomainBufRef.current && audioCtxRef.current) {
        analyserRef.current.getFloatTimeDomainData(timeDomainBufRef.current);
        const telemetry = computeTimeDomainDb(timeDomainBufRef.current);

        // IEC-inspired fast attack, smooth release ballistics
        const target = telemetry.normalizedMeter;
        const alpha = target > smoothMeterRef.current ? 0.45 : 0.14;
        smoothMeterRef.current += alpha * (target - smoothMeterRef.current);

        setMeterLevel(smoothMeterRef.current);
        setPeakDbReadout(telemetry.peakDb);

        const current = (audioCtxRef.current.currentTime - startTimeRef.current) % duration;
        setCurrentTime(Math.max(0, current));
      }
      animFrameRef.current = requestAnimationFrame(update);
    };
    animFrameRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      cleanupSources();
      if (audioCtxRef.current) {
        try { audioCtxRef.current.close(); } catch {}
        audioCtxRef.current = null;
      }
      dryGainNodeRef.current = null;
      wetGainNodeRef.current = null;
      masterGainNodeRef.current = null;
      analyserRef.current = null;
      timeDomainBufRef.current = null;
      audioBufferRef.current = null;
      wetAudioBufferRef.current = null;
      padAudioBufferRef.current = null;
      workletReadyRef.current = false;
      pauseTimeRef.current = 0;
    };
  }, [pluginId]);

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    if (newVol > 0 && isMuted) setIsMuted(false);
    if (masterGainNodeRef.current && audioCtxRef.current) {
      masterGainNodeRef.current.gain.setTargetAtTime(newVol, audioCtxRef.current.currentTime, 0.015);
    }
  };

  return (
    <div className={`rounded-2xl border transition-all duration-300 relative overflow-hidden ${
      compact
        ? 'p-3 bg-neutral-950/90 border-neutral-800'
        : 'p-4 sm:p-5 bg-gradient-to-b from-neutral-900 via-neutral-950 to-black border-amber-500/40 shadow-2xl'
    }`}>
      {/* Top Brushed Rack Screw Rivets */}
      {!compact && (
        <>
          <div className="absolute top-2 left-2 w-2 h-2 rounded-full border border-neutral-700 bg-neutral-900 pointer-events-none opacity-40 flex items-center justify-center">
            <div className="w-1 h-0.5 bg-neutral-500" />
          </div>
          <div className="absolute top-2 right-2 w-2 h-2 rounded-full border border-neutral-700 bg-neutral-900 pointer-events-none opacity-40 flex items-center justify-center">
            <div className="w-1 h-0.5 bg-neutral-500" />
          </div>
        </>
      )}

      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-2 w-2 relative shrink-0">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isPlaying ? (isWet ? 'bg-amber-400' : 'bg-blue-400') : 'bg-neutral-600'} opacity-75`} />
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isPlaying ? (isWet ? 'bg-amber-400' : 'bg-blue-400') : 'bg-neutral-600'}`} />
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-300 font-bold flex items-center gap-1.5 truncate">
            <span>A/B DSP ENGINE:</span>
            <span className="text-amber-400 truncate">{pluginName}</span>
          </span>
          <span className="hidden md:inline-block text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            LOUDNESS MATCHED
          </span>
        </div>

        {/* Calibrated dBFS VU/Peak LED Bar */}
        <div className="flex items-center gap-1 bg-black/80 px-2 py-1 rounded border border-neutral-800">
          <span className="text-[9px] font-mono text-neutral-500 mr-1">
            {isPlaying && peakDbReadout > -90 ? `${peakDbReadout.toFixed(1)} dB` : 'VU:'}
          </span>
          {[0.14, 0.30, 0.45, 0.60, 0.74, 0.86, 0.96].map((threshold, idx) => {
            const isLit = isPlaying && meterLevel >= threshold;
            const isClip = idx >= 5;
            const isWarm = idx >= 3 && idx < 5;
            return (
              <span
                key={idx}
                className={`w-1.5 h-3 rounded-[1px] transition-colors duration-75 ${
                  isLit
                    ? isClip
                      ? 'bg-red-500 shadow-[0_0_6px_#ef4444]'
                      : isWarm
                      ? 'bg-amber-400 shadow-[0_0_5px_#fbbf24]'
                      : 'bg-emerald-400 shadow-[0_0_5px_#34d399]'
                    : 'bg-neutral-800'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Main Controls Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Play/Pause Button */}
        <button
          type="button"
          onClick={togglePlay}
          className={`w-full sm:w-auto px-4 py-2 rounded-xl font-heading font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md ${
            isPlaying
              ? 'bg-neutral-800 hover:bg-neutral-700 text-amber-300 border border-amber-500/50'
              : 'bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black shadow-amber-500/20'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>PAUSA</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>ASCOLTA DEMO</span>
            </>
          )}
        </button>

        {/* Tactile Hardware A/B Switch: DRY vs WET */}
        <div className="flex items-center justify-center gap-1.5 p-1 rounded-xl bg-black border border-neutral-800 shadow-inner w-full sm:w-auto">
          <button
            type="button"
            onClick={() => toggleDryWet(false)}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-[10.5px] font-mono font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              !isWet
                ? 'bg-neutral-800 text-blue-300 border border-blue-500/40 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-300'
            }`}
            title="Ascolta traccia grezza prima del trattamento"
          >
            <span className={`w-1.5 h-1.5 rounded-full ${!isWet ? 'bg-blue-400 shadow-[0_0_6px_#60a5fa]' : 'bg-neutral-700'}`} />
            <span>DRY</span>
          </button>

          <button
            type="button"
            onClick={() => toggleDryWet(true)}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-[10.5px] font-mono font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              isWet
                ? 'bg-gradient-to-r from-amber-500/30 to-amber-600/30 text-amber-300 border border-amber-500/60 shadow-sm shadow-amber-500/20'
                : 'text-neutral-500 hover:text-neutral-300'
            }`}
            title="Ascolta con processing 171 Studio DSP attivo"
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isWet ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24] animate-pulse' : 'bg-neutral-700'}`} />
            <span>WET (DSP)</span>
          </button>
        </div>

        {/* Volume Slider, Mute & Time readout */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5 text-[10px] font-mono text-neutral-400 w-full sm:w-auto">
          <span>{Math.floor(currentTime)}s / {Math.floor(duration)}s</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
            className="w-16 accent-amber-400 cursor-pointer"
            title="Volume di uscita demo"
            aria-label="Volume di uscita demo"
          />
          <button
            type="button"
            onClick={() => {
              const newMute = !isMuted;
              setIsMuted(newMute);
              if (masterGainNodeRef.current && audioCtxRef.current) {
                masterGainNodeRef.current.gain.setTargetAtTime(newMute ? 0 : volume, audioCtxRef.current.currentTime, 0.015);
              }
            }}
            className="hover:text-amber-400 cursor-pointer p-1"
            title={isMuted ? 'Riattiva audio' : 'Muta audio'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-neutral-400" />}
          </button>
        </div>
      </div>

      {/* Per-Plugin Live Interactive DSP Macro Controls */}
      {!compact && (
        <div className="mt-3.5 pt-3 border-t border-neutral-800/80 space-y-2.5">
          <div className="flex items-center justify-between text-[9.5px] font-mono text-neutral-400">
            <span className="flex items-center gap-1.5 text-amber-300/90 font-bold">
              <Sliders className="w-3 h-3" />
              <span>CONTROLLI LIVE DSP</span>
            </span>
            <span className="text-neutral-500 truncate max-w-[62%]">{controlSpec.topologySummary}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Primary Macro Slider */}
            <div className="bg-black/50 border border-neutral-800/90 rounded-xl px-3 py-2">
              <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                <span className="text-neutral-300 font-bold">{controlSpec.primaryLabel}</span>
                <span className="text-amber-400 font-bold">
                  {Math.round(simParams.primaryAmount)}{controlSpec.primaryUnit}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={simParams.primaryAmount}
                onChange={(e) => setSimParams((p) => ({ ...p, primaryAmount: Number(e.target.value) }))}
                className="w-full accent-amber-400 cursor-pointer h-1.5"
              />
            </div>

            {/* Secondary Macro Slider */}
            <div className="bg-black/50 border border-neutral-800/90 rounded-xl px-3 py-2">
              <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                <span className="text-neutral-300 font-bold">{controlSpec.secondaryLabel}</span>
                <span className="text-amber-400 font-bold">
                  {pluginId === 'plugin-realtune'
                    ? `${Math.round(simParams.secondaryAmount - 50) > 0 ? '+' : ''}${Math.round(simParams.secondaryAmount - 50)}%`
                    : `${Math.round(simParams.secondaryAmount)}${controlSpec.secondaryUnit}`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={simParams.secondaryAmount}
                onChange={(e) => setSimParams((p) => ({ ...p, secondaryAmount: Number(e.target.value) }))}
                className="w-full accent-amber-400 cursor-pointer h-1.5"
              />
            </div>
          </div>

          {/* Plugin-Specific Mode Switches */}
          {pluginId === 'plugin-cleanreso' && (
            <div className="flex items-center justify-between bg-black/50 border border-neutral-800/90 rounded-xl px-3 py-1.5">
              <span className="text-[10px] font-mono text-neutral-300 flex items-center gap-1.5">
                <Ear className="w-3.5 h-3.5 text-cyan-400" />
                <span>Delta Listen (Ascolta solo risonanze rimosse)</span>
              </span>
              <button
                type="button"
                onClick={() => setSimParams((p) => ({ ...p, deltaListen: !p.deltaListen }))}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                  simParams.deltaListen
                    ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/60'
                    : 'bg-neutral-900 text-neutral-400 border border-neutral-700 hover:text-white'
                }`}
              >
                {simParams.deltaListen ? 'DELTA ON' : 'DELTA OFF'}
              </button>
            </div>
          )}

          {pluginId === 'plugin-perfectpre' && (
            <div className="flex flex-wrap items-center gap-1.5 bg-black/50 border border-neutral-800/90 rounded-xl px-2.5 py-1.5">
              <span className="text-[9.5px] font-mono text-neutral-400 mr-1">TOPOLOGIA:</span>
              {([
                { id: 'neve', label: 'British Neve' },
                { id: 'tube', label: 'American Tube' },
                { id: 'germanium', label: 'Germanium OC44' },
                { id: 'clean', label: 'Pure Clean' },
              ] as { id: PreampFlavor; label: string }[]).map((fl) => {
                const active = (simParams.preampFlavor || 'neve') === fl.id;
                return (
                  <button
                    key={fl.id}
                    type="button"
                    onClick={() => setSimParams((p) => ({ ...p, preampFlavor: fl.id }))}
                    className={`px-2 py-1 rounded-lg text-[9.5px] font-mono font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-500/25 text-amber-300 border border-amber-500/60'
                        : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:text-neutral-200'
                    }`}
                  >
                    {fl.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
