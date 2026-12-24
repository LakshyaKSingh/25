"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

/**
 * Lightweight Web Audio API cozy fireplace + soft winter music-box ambiance.
 * Starts OFF by default; requires a user tap to initialize AudioContext.
 */
export default function AudioToggle() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<number | null>(null);
  const crackleRef = useRef<number | null>(null);
  const chordStepRef = useRef(0);

  const setupAudio = useCallback(() => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // 1. Soft warm hearth / winter wind bed (filtered pink-ish noise)
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const lpf = ctx.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.value = 340;
    lpf.Q.value = 0.6;

    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.42;

    noiseSrc.connect(lpf);
    lpf.connect(bedGain);
    bedGain.connect(master);
    noiseSrc.start();

    // 2. Subtle warm fireplace crackle ticks
    const scheduleCrackle = () => {
      if (!ctxRef.current || ctxRef.current.state !== "running") return;
      const now = ctx.currentTime;
      const pop = ctx.createBufferSource();
      const popLen = Math.floor(ctx.sampleRate * 0.012);
      const popBuf = ctx.createBuffer(1, popLen, ctx.sampleRate);
      const popData = popBuf.getChannelData(0);
      for (let i = 0; i < popLen; i++) {
        popData[i] =
          (Math.random() * 2 - 1) * Math.exp((-i / popLen) * 8) * 0.35;
      }
      pop.buffer = popBuf;

      const bpf = ctx.createBiquadFilter();
      bpf.type = "bandpass";
      bpf.frequency.value = 1400 + Math.random() * 1900;
      bpf.Q.value = 2.5;

      const popGain = ctx.createGain();
      popGain.gain.value = 0.05 + Math.random() * 0.08;

      pop.connect(bpf);
      bpf.connect(popGain);
      popGain.connect(master);
      pop.start(now);
    };

    crackleRef.current = window.setInterval(() => {
      if (Math.random() > 0.38) scheduleCrackle();
    }, 340);

    // 3. Delicate distant lo-fi music-box lullaby chords
    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
    ];

    const playChord = () => {
      if (!ctxRef.current || ctxRef.current.state !== "running") return;
      const chord = chords[chordStepRef.current % chords.length];
      chordStepRef.current += 1;
      const now = ctx.currentTime;

      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;

        const g = ctx.createGain();
        const start = now + idx * 0.22;
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(0.028, start + 0.45);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 4.4);

        osc.connect(g);
        g.connect(master);
        osc.start(start);
        osc.stop(start + 4.6);
      });
    };

    playChord();
    intervalRef.current = window.setInterval(playChord, 4800);

    ctxRef.current = ctx;
    masterGainRef.current = master;
    return ctx;
  }, []);

  const toggle = async () => {
    if (!isPlaying) {
      let ctx = ctxRef.current;
      if (!ctx) {
        ctx = setupAudio();
      }
      if (!ctx || !masterGainRef.current) return;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      const now = ctx.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.setValueAtTime(
        Math.max(masterGainRef.current.gain.value, 0.0001),
        now
      );
      masterGainRef.current.gain.exponentialRampToValueAtTime(0.55, now + 0.9);
      setIsPlaying(true);
    } else {
      const ctx = ctxRef.current;
      if (ctx && masterGainRef.current) {
        const now = ctx.currentTime;
        masterGainRef.current.gain.cancelScheduledValues(now);
        masterGainRef.current.gain.setValueAtTime(
          Math.max(masterGainRef.current.gain.value, 0.0001),
          now
        );
        masterGainRef.current.gain.exponentialRampToValueAtTime(
          0.0001,
          now + 0.55
        );
      }
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      if (crackleRef.current) window.clearInterval(crackleRef.current);
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isPlaying ? "Mute ambient sound" : "Play ambient winter sound"}
      aria-pressed={isPlaying}
      className="fixed top-4 right-4 z-50 flex items-center gap-2 rounded-full border border-softGold/30 bg-midnight/65 px-3 py-2 text-xs font-sans tracking-wide text-parchment/90 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all duration-300 hover:border-softGold/65 hover:bg-midnight/85 active:scale-95"
    >
      {isPlaying ? (
        <Volume2 className="h-3.5 w-3.5 text-softGold" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 text-parchment/70" />
      )}
      <span className="hidden sm:inline">
        {isPlaying ? "Hearth On" : "Ambience"}
      </span>
    </button>
  );
}
