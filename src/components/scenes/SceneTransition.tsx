"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STORY_CONFIG } from "@/config/story";

gsap.registerPlugin(ScrollTrigger);

// Deterministic starfield & dust coordinates (no SSR hydration mismatch)
const STAR_LAYER_FAR = [
  { left: "9%", top: "14%", size: 2 },
  { left: "24%", top: "8%", size: 1.5 },
  { left: "42%", top: "18%", size: 2 },
  { left: "66%", top: "10%", size: 1.5 },
  { left: "87%", top: "22%", size: 2 },
  { left: "15%", top: "48%", size: 1.5 },
  { left: "79%", top: "42%", size: 2 },
  { left: "91%", top: "68%", size: 1.5 },
  { left: "12%", top: "79%", size: 2 },
  { left: "58%", top: "84%", size: 1.5 },
  { left: "34%", top: "90%", size: 2 },
];

const GOLD_DUST = [
  { left: "18%", top: "24%", size: 5, delay: "0s" },
  { left: "74%", top: "28%", size: 4, delay: "1.1s" },
  { left: "31%", top: "62%", size: 6, delay: "0.6s" },
  { left: "82%", top: "60%", size: 4, delay: "2.0s" },
  { left: "48%", top: "16%", size: 3, delay: "1.5s" },
  { left: "62%", top: "76%", size: 5, delay: "0.3s" },
  { left: "22%", top: "82%", size: 4, delay: "2.4s" },
];

export default function SceneTransition() {
  const sectionRef = useRef<HTMLElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLParagraphElement>(null);
  const line2Ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Parallax star layer
      gsap.to(starsRef.current, {
        yPercent: -18,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.7,
        },
      });

      // Faster warm golden dust parallax
      gsap.to(dustRef.current, {
        yPercent: -34,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.5,
        },
      });

      // Golden thread hairline drawing downward
      gsap.fromTo(
        threadRef.current,
        { scaleY: 0, opacity: 0.3 },
        {
          scaleY: 1,
          opacity: 0.85,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            end: "center 55%",
            scrub: 0.6,
          },
        }
      );

      // Copy reveal line 1
      gsap.fromTo(
        line1Ref.current,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: line1Ref.current,
            start: "top 82%",
            end: "top 48%",
            scrub: 0.5,
          },
        }
      );

      // Copy reveal line 2
      gsap.fromTo(
        line2Ref.current,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: line2Ref.current,
            start: "top 82%",
            end: "top 50%",
            scrub: 0.5,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="scene-transition"
      ref={sectionRef}
      className="relative z-10 flex min-h-[118svh] w-full flex-col items-center justify-center overflow-x-clip px-6 py-28 sm:py-36"
    >
      {/* Distant parallax stars */}
      <div
        ref={starsRef}
        aria-hidden="true"
        className="will-animate pointer-events-none absolute inset-0"
      >
        {STAR_LAYER_FAR.map((s, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-parchment/60 animate-twinkle"
            style={{
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: `${(idx * 0.45) % 3}s`,
            }}
          />
        ))}
      </div>

      {/* Closer floating golden dust */}
      <div
        ref={dustRef}
        aria-hidden="true"
        className="will-animate pointer-events-none absolute inset-0"
      >
        {GOLD_DUST.map((d, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-softGold/40 blur-[2px] animate-twinkle"
            style={{
              left: d.left,
              top: d.top,
              width: `${d.size}px`,
              height: `${d.size}px`,
              boxShadow: "0 0 14px rgba(244, 162, 97, 0.45)",
              animationDelay: d.delay,
              animationDuration: "4.2s",
            }}
          />
        ))}
      </div>

      {/* Soft ambient nebula warmth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[60%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse, rgba(244,162,97,0.08) 0%, rgba(233,196,106,0.03) 45%, transparent 72%)",
        }}
      />

      {/* Drawing golden hairline */}
      <div
        ref={threadRef}
        aria-hidden="true"
        className="will-animate mb-12 h-24 w-px origin-top bg-gradient-to-b from-transparent via-softGold/75 to-amberGlow/30 sm:h-28"
      />

      {/* Emotional breathing copy */}
      <div className="relative z-10 max-w-xl text-center space-y-10 sm:space-y-12">
        <p
          ref={line1Ref}
          className="will-animate font-serif text-[1.45rem] leading-[1.58] text-parchment/90 sm:text-[1.95rem] sm:leading-[1.56]"
        >
          {STORY_CONFIG.copy.scene2.line1}
        </p>

        <div
          aria-hidden="true"
          className="mx-auto flex items-center justify-center gap-3 text-softGold/60"
        >
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-softGold/50" />
          <span className="text-[10px]">✦</span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-softGold/50" />
        </div>

        <p
          ref={line2Ref}
          className="will-animate font-serif text-[1.42rem] italic leading-[1.6] text-softGold/95 sm:text-[1.88rem] sm:leading-[1.58]"
        >
          {STORY_CONFIG.copy.scene2.line2}
        </p>
      </div>
    </section>
  );
}
