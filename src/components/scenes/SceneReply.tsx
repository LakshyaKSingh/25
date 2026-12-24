"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Download, RotateCcw } from "lucide-react";
import { STORY_CONFIG } from "@/config/story";

gsap.registerPlugin(ScrollTrigger);

interface SceneReplyProps {
  onReplay: () => void;
}

interface ConfettiPiece {
  id: number;
  left: string;
  top: string;
  cx: string;
  cy: string;
  crot: string;
  cdur: string;
  delay: string;
  w: number;
  h: number;
  color: string;
}

export default function SceneReply({ onReplay }: SceneReplyProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const letterWrapRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef<HTMLDivElement>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const confetti = useMemo<ConfettiPiece[]>(() => {
    const palette = ["#E9C46A", "#F4A261", "#FAF3E0", "#D4AF37", "#F2D785"];
    return Array.from({ length: 34 }, (_, i) => {
      const spreadX = ((i % 2 === 0 ? 1 : -1) * (40 + ((i * 29) % 190)));
      const dropY = 85 + ((i * 37) % 260);
      return {
        id: i,
        left: `${18 + ((i * 19) % 64)}%`,
        top: `${10 + ((i * 11) % 30)}%`,
        cx: `${spreadX}px`,
        cy: `${dropY}px`,
        crot: `${(i % 2 === 0 ? 1 : -1) * (160 + (i % 5) * 75)}deg`,
        cdur: `${2.2 + (i % 5) * 0.42}s`,
        delay: `${(i % 6) * 0.08}s`,
        w: i % 3 === 0 ? 5 : 7,
        h: i % 3 === 0 ? 5 : 3.5,
        color: palette[i % palette.length],
      };
    });
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const letterWrap = letterWrapRef.current;
    const sheen = sheenRef.current;
    const closing = closingRef.current;
    if (!section || !letterWrap || !sheen || !closing) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 65%",
          once: true,
          onEnter: () => {
            setShowConfetti(true);
            window.setTimeout(() => setShowConfetti(false), 4500);
          },
        },
      });

      // 3D lift & unfold of Santa's reply letter
      tl.fromTo(
        letterWrap,
        {
          rotateX: 28,
          scale: 0.86,
          y: 52,
          opacity: 0,
        },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 1.25,
          ease: "power3.out",
        }
      )
        // Warm diagonal light sweep across parchment
        .fromTo(
          sheen,
          { xPercent: -130, opacity: 0 },
          {
            xPercent: 140,
            opacity: 0.55,
            duration: 1.15,
            ease: "power2.inOut",
          },
          "-=0.45"
        )
        .fromTo(
          closing.children,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.14,
            ease: "power2.out",
          },
          "-=0.6"
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="scene-reply"
      ref={sectionRef}
      className="relative z-10 flex min-h-screen-safe w-full flex-col items-center justify-center overflow-x-clip px-5 pt-16 pb-20 sm:pt-20 sm:pb-24"
      style={{
        background:
          "linear-gradient(180deg, rgba(16,13,14,0) 0%, rgba(18,14,11,0.92) 18%, #120E0B 100%)",
      }}
    >
      {/* Rich warm obsidian candlelight aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[44%] h-[68%] w-[92%] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl animate-breatheGlow"
        style={{
          background:
            "radial-gradient(ellipse, rgba(244,162,97,0.22) 0%, rgba(233,196,106,0.10) 40%, rgba(158,42,43,0.06) 64%, transparent 80%)",
        }}
      />

      {/* Celebratory Gold Confetti Burst */}
      {showConfetti && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          {confetti.map((c) => (
            <span
              key={c.id}
              className="gold-confetti absolute rounded-[1px]"
              style={
                {
                  left: c.left,
                  top: c.top,
                  width: `${c.w}px`,
                  height: `${c.h}px`,
                  backgroundColor: c.color,
                  boxShadow: `0 0 8px ${c.color}`,
                  animationDelay: c.delay,
                  "--cx": c.cx,
                  "--cy": c.cy,
                  "--crot": c.crot,
                  "--cdur": c.cdur,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Eyebrow */}
      <div className="relative z-20 mb-5 text-center sm:mb-7">
        <p className="font-sans text-[10px] uppercase tracking-[0.28em] text-softGold/85 sm:text-xs">
          {STORY_CONFIG.copy.scene5.eyebrow}
        </p>
      </div>

      {/* Santa's Written Letter with 3D Unfold & Golden Rim Light */}
      <div className="perspective-stage relative z-20 flex w-full max-w-[440px] justify-center">
        <div
          ref={letterWrapRef}
          className="will-animate relative aspect-[3/4] overflow-hidden rounded-[6px]"
          style={{
            width: "min(90vw, 420px, 55svh)",
            transformOrigin: "50% 78%",
            boxShadow:
              "0 34px 72px -18px rgba(0,0,0,0.85), 0 0 58px rgba(244,162,97,0.22), 0 0 0 1px rgba(233,196,106,0.34)",
          }}
        >
          <img
            src={STORY_CONFIG.assets.writtenLetter}
            alt="A warm handwritten Christmas letter from Santa addressed to Kashish encouraging her to keep going and clear CA"
            className="h-full w-full object-contain bg-[#F6ECDC] select-none"
            draggable={false}
          />

          {/* Subtle golden rim light sheen sweep */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="will-animate pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(110deg, transparent 30%, rgba(255,244,210,0.48) 50%, transparent 70%)",
            }}
          />
        </div>
      </div>

      {/* Concise Closing Message + Actions */}
      <div
        ref={closingRef}
        className="relative z-20 mt-8 flex max-w-md flex-col items-center text-center sm:mt-10"
      >
        <p className="font-serif text-[1.22rem] italic leading-[1.6] text-parchment/95 sm:text-[1.42rem]">
          {STORY_CONFIG.copy.scene5.closing}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href={STORY_CONFIG.assets.writtenLetter}
            download="Dear-Kashish-Christmas-Letter.png"
            className="crimson-seal-btn flex items-center gap-2 rounded-full px-5 py-2.5 font-sans text-xs font-medium tracking-wide text-parchment sm:text-sm"
          >
            <Download className="h-3.5 w-3.5 text-softGold" />
            <span>{STORY_CONFIG.copy.scene5.downloadButton}</span>
          </a>

          <button
            type="button"
            onClick={onReplay}
            className="flex items-center gap-2 rounded-full border border-softGold/35 bg-obsidian/75 px-5 py-2.5 font-sans text-xs font-medium tracking-wide text-parchment/90 backdrop-blur-md transition-all duration-200 hover:border-softGold/70 hover:text-softGold sm:text-sm active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{STORY_CONFIG.copy.scene5.replayButton}</span>
          </button>
        </div>

        <p className="mt-10 font-sans text-[10px] uppercase tracking-[0.24em] text-parchment/40">
          {STORY_CONFIG.copy.scene5.signature} · ✦
        </p>
      </div>
    </section>
  );
}
