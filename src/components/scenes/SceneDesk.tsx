"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STORY_CONFIG } from "@/config/story";
import { ArrowDown } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function SceneDesk() {
  const sectionRef = useRef<HTMLElement>(null);
  const deskWrapRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Gentle entrance reveal on load
      gsap.from(deskWrapRef.current, {
        opacity: 0,
        scale: 0.94,
        y: 20,
        duration: 1.35,
        ease: "power3.out",
      });
      gsap.from(copyRef.current?.children || [], {
        opacity: 0,
        y: 18,
        duration: 1.05,
        stagger: 0.14,
        delay: 0.35,
        ease: "power2.out",
      });

      // Scroll-driven zoom & fade drifting upward into the night sky
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 0.65,
        },
      });

      tl.to(
        deskWrapRef.current,
        {
          scale: 1.36,
          yPercent: -12,
          opacity: 0,
          ease: "power1.in",
        },
        0
      )
        .to(
          glowRef.current,
          {
            scale: 1.65,
            opacity: 0,
            ease: "power1.in",
          },
          0
        )
        .to(
          copyRef.current,
          {
            yPercent: -28,
            opacity: 0,
            ease: "power1.in",
          },
          0
        )
        .to(
          cueRef.current,
          {
            opacity: 0,
            y: 12,
            ease: "none",
          },
          0
        );
    }, section);

    return () => ctx.revert();
  }, []);

  const handleScrollDown = () => {
    const next = document.getElementById("scene-transition");
    if (next) {
      next.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="scene-desk"
      ref={sectionRef}
      className="relative z-10 flex min-h-screen-safe w-full flex-col items-center justify-between overflow-x-clip px-5 pt-14 pb-8 sm:pt-16 sm:pb-10"
    >
      {/* Distant starry midnight ceiling */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 85% 58% at 50% 42%, rgba(244,162,97,0.10) 0%, rgba(15,23,42,0.35) 45%, rgba(7,11,20,0.92) 85%)",
          }}
        />
        <span className="absolute left-[14%] top-[12%] h-1 w-1 rounded-full bg-parchment/70 animate-twinkle" />
        <span
          className="absolute left-[82%] top-[16%] h-1.5 w-1.5 rounded-full bg-softGold/60 animate-twinkle"
          style={{ animationDelay: "0.9s" }}
        />
        <span
          className="absolute left-[26%] top-[24%] h-0.5 w-0.5 rounded-full bg-parchment/60 animate-twinkle"
          style={{ animationDelay: "1.7s" }}
        />
        <span
          className="absolute left-[74%] top-[9%] h-1 w-1 rounded-full bg-parchment/50 animate-twinkle"
          style={{ animationDelay: "2.2s" }}
        />
      </div>

      {/* Top Eyebrow */}
      <div className="relative z-10 text-center">
        <p className="font-sans text-[10px] uppercase tracking-[0.28em] text-softGold/80 sm:text-xs">
          {STORY_CONFIG.copy.scene1.eyebrow}
        </p>
      </div>

      {/* Center Stage: Study Desk + Breathing Lamp Glow + Mug Steam */}
      <div className="relative z-10 my-2 flex flex-1 flex-col items-center justify-center w-full max-w-2xl">
        <div
          ref={deskWrapRef}
          className="will-animate relative w-[min(88vw,460px)] aspect-square flex items-center justify-center"
        >
          {/* Breathing amber glow positioned directly behind the brass lamp bulb */}
          <div
            ref={glowRef}
            aria-hidden="true"
            className="will-animate pointer-events-none absolute"
            style={{
              left: STORY_CONFIG.anchors.tableLampBulb.x,
              top: STORY_CONFIG.anchors.tableLampBulb.y,
              width: "76%",
              height: "76%",
              transform: "translate(-50%, -44%)",
            }}
          >
            <div className="lamp-halo h-full w-full rounded-full blur-2xl animate-breatheGlow" />
          </div>

          {/* Warm desk surface aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[8%] left-1/2 h-[34%] w-[82%] -translate-x-1/2 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(ellipse, rgba(244,162,97,0.22) 0%, rgba(158,42,43,0.06) 55%, transparent 78%)",
            }}
          />

          {/* Main Desk Watercolor Illustration */}
          <img
            src={STORY_CONFIG.assets.table}
            alt="Cozy late-night study desk with a glowing brass lamp, open CA ledger book, fountain pen, and steaming hot chocolate"
            className="relative z-10 h-full w-full object-contain select-none"
            style={{
              filter:
                "drop-shadow(0 28px 42px rgba(0, 0, 0, 0.72)) brightness(0.97) contrast(1.03)",
            }}
            draggable={false}
          />

          {/* Delicate hot chocolate steam wisps */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-20"
            style={{
              left: STORY_CONFIG.anchors.tableMugSteam.x,
              top: STORY_CONFIG.anchors.tableMugSteam.y,
              transform: "translate(-50%, -100%)",
            }}
          >
            <span
              className="block h-8 w-2 rounded-full bg-parchment/30 blur-[5px] animate-steamRise"
              style={{ animationDelay: "0s" }}
            />
            <span
              className="absolute -left-2.5 top-2 block h-7 w-1.5 rounded-full bg-parchment/25 blur-[5px] animate-steamRise"
              style={{ animationDelay: "1.4s" }}
            />
            <span
              className="absolute left-2.5 top-1 block h-6 w-1.5 rounded-full bg-parchment/20 blur-[4px] animate-steamRise"
              style={{ animationDelay: "2.6s" }}
            />
          </div>
        </div>

        {/* Narrative Hero Copy */}
        <div
          ref={copyRef}
          className="will-animate relative z-20 -mt-2 max-w-lg px-2 text-center sm:mt-1"
        >
          <h1 className="font-serif text-[1.42rem] leading-[1.45] font-normal tracking-[-0.01em] text-parchment/95 sm:text-[1.78rem] sm:leading-[1.48]">
            {STORY_CONFIG.copy.scene1.headline}
          </h1>
          <p className="mt-2.5 font-serif text-[1.2rem] italic text-amberGlow sm:mt-3 sm:text-[1.42rem]">
            {STORY_CONFIG.copy.scene1.accent}
          </p>
        </div>
      </div>

      {/* Scroll Gently Cue */}
      <div
        ref={cueRef}
        className="will-animate relative z-20 pt-2 flex flex-col items-center"
      >
        <button
          type="button"
          onClick={handleScrollDown}
          className="group flex flex-col items-center gap-1.5 text-parchment/70 transition-colors hover:text-softGold focus:outline-none"
        >
          <span className="font-sans text-[11px] uppercase tracking-[0.24em]">
            {STORY_CONFIG.copy.scene1.scrollCue}
          </span>
          <ArrowDown className="h-4 w-4 text-softGold/85 animate-gentleBounce" />
        </button>
      </div>
    </section>
  );
}
