"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, PenLine, Sparkles } from "lucide-react";
import { STORY_CONFIG } from "@/config/story";

gsap.registerPlugin(ScrollTrigger);

interface SceneWishProps {
  wishText: string;
  setWishText: (val: string) => void;
  isSealed: boolean;
  onSeal: () => void;
  onUnseal: () => void;
  onTypingChange?: (typing: boolean) => void;
}

interface BurstParticle {
  id: number;
  tx: string;
  ty: string;
  size: number;
  dur: string;
  rot: string;
  scale: number;
  color: string;
  delay: string;
}

export default function SceneWish({
  wishText,
  setWishText,
  isSealed,
  onSeal,
  onUnseal,
  onTypingChange,
}: SceneWishProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const envelopeRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasInteractedRef = useRef(false);
  const [burstKey, setBurstKey] = useState(0);
  const [showBurst, setShowBurst] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Deterministic sparkle particles radiating from the red snowflake wax seal
  const particles = useMemo<BurstParticle[]>(() => {
    const colors = ["#E9C46A", "#FAF3E0", "#F4A261", "#FFE39F", "#F7C59F"];
    return Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.14;
      const dist = 54 + (i % 4) * 26 + ((i * 13) % 28);
      return {
        id: i,
        tx: `${Math.cos(angle) * dist}px`,
        ty: `${Math.sin(angle) * dist - 14}px`,
        size: 5 + (i % 4) * 2.4,
        dur: `${0.75 + (i % 5) * 0.13}s`,
        rot: `${90 + (i % 6) * 45}deg`,
        scale: 0.7 + (i % 3) * 0.35,
        color: colors[i % colors.length],
        delay: `${(i % 4) * 0.035}s`,
      };
    });
  }, []);

  // Gentle pinning on desktop/non-typing mobile so it feels like a tactile writing desk
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=55%",
        pin: stage,
        pinSpacing: true,
        anticipatePin: 1,
      });
      return () => st.kill();
    });

    // Subtle entrance on both mobile and desktop
    const ctx = gsap.context(() => {
      gsap.from(stage.querySelectorAll(".wish-enter"), {
        opacity: 0,
        y: 26,
        duration: 0.9,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: {
          trigger: section,
          start: "top 72%",
          once: true,
        },
      });
    }, section);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  // Animate letter folding away -> sealed envelope bouncing in
  useEffect(() => {
    const letter = letterRef.current;
    const envelope = envelopeRef.current;
    if (!letter || !envelope) return;

    if (!hasInteractedRef.current) {
      hasInteractedRef.current = true;
      // Ensure crisp initial state without triggering fold/unseal animation on mount
      if (isSealed) {
        gsap.set(letter, { opacity: 0, scale: 0.76, rotateX: 52 });
        gsap.set(envelope, { opacity: 1, scale: 1, rotate: 0, y: 0 });
      } else {
        gsap.set(letter, { opacity: 1, scale: 1, rotateX: 0, y: 0 });
        gsap.set(envelope, { opacity: 0, scale: 0.56 });
      }
      return;
    }

    if (isSealed) {
      const tl = gsap.timeline();
      tl.to(letter, {
        scale: 0.76,
        rotateX: 52,
        y: 18,
        opacity: 0,
        duration: 0.52,
        ease: "power3.in",
        onComplete: () => {
          setBurstKey((k) => k + 1);
          setShowBurst(true);
          window.setTimeout(() => setShowBurst(false), 1400);
        },
      }).fromTo(
        envelope,
        {
          scale: 0.56,
          y: 24,
          rotate: -8,
          opacity: 0,
        },
        {
          scale: 1,
          y: 0,
          rotate: 0,
          opacity: 1,
          duration: 0.82,
          ease: "back.out(1.65)",
        },
        "-=0.14"
      );
    } else {
      const tl = gsap.timeline();
      tl.to(envelope, {
        scale: 0.72,
        opacity: 0,
        duration: 0.34,
        ease: "power2.in",
      }).fromTo(
        letter,
        {
          scale: 0.88,
          rotateX: -20,
          opacity: 0,
          y: 12,
        },
        {
          scale: 1,
          rotateX: 0,
          opacity: 1,
          y: 0,
          duration: 0.58,
          ease: "power3.out",
        },
        "-=0.06"
      );
    }
  }, [isSealed]);

  const handleSealClick = () => {
    // Blur mobile keyboard gracefully before fold animation
    textareaRef.current?.blur();
    onTypingChange?.(false);
    setIsFocused(false);
    onSeal();
  };

  const handleFocus = () => {
    setIsFocused(true);
    onTypingChange?.(true);
    // Keep textarea comfortably centered above virtual keyboard on small phones
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      window.setTimeout(() => {
        letterRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 280);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    onTypingChange?.(false);
  };

  const handleContinueDown = () => {
    const next = document.getElementById("scene-postbox");
    if (next) next.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="scene-wish"
      ref={sectionRef}
      className="relative z-10 w-full overflow-x-clip"
    >
      <div
        ref={stageRef}
        className={`relative flex min-h-screen-safe w-full flex-col items-center justify-center px-5 py-14 sm:py-16 ${
          isFocused ? "pb-28" : ""
        }`}
      >
        {/* Warm candlelight pool behind parchment */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[66%] w-[90%] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse, rgba(244,162,97,0.16) 0%, rgba(158,42,43,0.05) 52%, transparent 78%)",
          }}
        />

        {/* Scene Heading */}
        <div className="wish-enter relative z-20 mb-4 max-w-md text-center sm:mb-5">
          <p className="font-sans text-[10px] uppercase tracking-[0.26em] text-softGold/80 sm:text-xs">
            {STORY_CONFIG.copy.scene3.eyebrow}
          </p>
          <h2 className="mt-1.5 font-serif text-[1.45rem] leading-snug text-parchment sm:text-[1.82rem]">
            {isSealed ? "Sealed with Holiday Magic" : "Write a Wish to Santa"}
          </h2>
        </div>

        {/* 3D Perspective Stage holding BOTH blank parchment and sealed envelope */}
        <div className="wish-enter perspective-stage relative z-20 flex w-full max-w-[380px] items-center justify-center">
          {/* Interactive Blank Parchment Sheet */}
          <div
            ref={letterRef}
            className={`will-animate relative aspect-[3/4] rounded-[4px] parchment-shadow overflow-hidden ${
              isSealed ? "pointer-events-none" : "pointer-events-auto"
            }`}
            style={{
              width: "min(86vw, 356px, 43.5svh)",
              transformOrigin: "50% 60%",
            }}
          >
            <img
              src={STORY_CONFIG.assets.blankLetter}
              alt="Vintage blank parchment stationery sheet bordered with holly leaves and berries"
              className="h-full w-full object-cover select-none"
              draggable={false}
            />

            {/* Soft inner writing area clear of holly corners */}
            <div className="absolute inset-0 flex flex-col px-[13%] pt-[18%] pb-[16%]">
              <label
                htmlFor="kashish-wish"
                className="font-hand text-[1.32rem] font-semibold leading-tight text-[#5C311E] sm:text-[1.48rem]"
              >
                {STORY_CONFIG.copy.scene3.promptLabel}
              </label>

              <div
                aria-hidden="true"
                className="my-2 h-px w-full bg-gradient-to-r from-[#9E2A2B]/35 via-[#8B5A2B]/25 to-transparent"
              />

              <div className="relative flex-1 min-h-0">
                {/* Delicate stationery guide lines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(to bottom, transparent, transparent 27px, rgba(139, 90, 43, 0.14) 28px)",
                    backgroundPosition: "0 4px",
                  }}
                />

                <textarea
                  ref={textareaRef}
                  id="kashish-wish"
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  maxLength={280}
                  placeholder={STORY_CONFIG.copy.scene3.placeholder}
                  className="wish-textarea relative z-10 h-full w-full font-hand text-[1.28rem] sm:text-[1.38rem]"
                  style={{ lineHeight: "28px" }}
                />
              </div>

              <div className="mt-1 flex items-center justify-between text-[11px] font-sans text-[#6B442A]/60">
                <span>From Kashish</span>
                <span>{wishText.length}/280</span>
              </div>
            </div>
          </div>

          {/* Sealed Envelope (pops in when she taps Fold & Seal Wish) */}
          <div
            ref={envelopeRef}
            className={`will-animate absolute inset-0 flex items-center justify-center ${
              isSealed ? "pointer-events-auto" : "pointer-events-none opacity-0"
            }`}
          >
            <div className="relative w-[min(86vw,368px)] aspect-square">
              {/* Warm golden aura behind envelope */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[8%] rounded-full blur-2xl animate-breatheGlow"
                style={{
                  background:
                    "radial-gradient(circle, rgba(233,196,106,0.34) 0%, rgba(244,162,97,0.14) 48%, transparent 74%)",
                }}
              />

              <img
                src={STORY_CONFIG.assets.envelope}
                alt="Sealed cream parchment envelope with a red snowflake wax seal and holly sprigs"
                className="relative z-10 h-full w-full object-contain select-none"
                style={{
                  filter: "drop-shadow(0 24px 36px rgba(0, 0, 0, 0.72))",
                }}
                draggable={false}
              />

              {/* Golden Sparkle Burst centered directly on the red wax seal */}
              {showBurst && (
                <div
                  key={burstKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute z-30"
                  style={{
                    left: STORY_CONFIG.anchors.envelopeWaxSeal.x,
                    top: STORY_CONFIG.anchors.envelopeWaxSeal.y,
                  }}
                >
                  {/* Soft central golden ring pulse */}
                  <span
                    className="sparkle-particle absolute left-0 top-0 block h-12 w-12 rounded-full border border-softGold/80"
                    style={
                      {
                        "--tx": "0px",
                        "--ty": "0px",
                        "--sc": "2.6",
                        "--dur": "0.85s",
                        "--rot": "0deg",
                      } as React.CSSProperties
                    }
                  />
                  {particles.map((p) => (
                    <span
                      key={p.id}
                      className="sparkle-particle absolute left-0 top-0 block"
                      style={
                        {
                          width: `${p.size}px`,
                          height: `${p.size}px`,
                          backgroundColor: p.color,
                          boxShadow: `0 0 10px ${p.color}`,
                          borderRadius: p.id % 2 === 0 ? "50%" : "2px",
                          animationDelay: p.delay,
                          "--tx": p.tx,
                          "--ty": p.ty,
                          "--dur": p.dur,
                          "--rot": p.rot,
                          "--sc": p.scale,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Button / Sealed Prompt */}
        <div className="wish-enter relative z-20 mt-6 flex min-h-[76px] flex-col items-center justify-start text-center sm:mt-7">
          {!isSealed ? (
            <>
              <button
                type="button"
                onClick={handleSealClick}
                className="crimson-seal-btn flex items-center gap-2.5 rounded-full px-7 py-3.5 font-sans text-sm font-medium tracking-wide text-parchment focus:outline-none focus:ring-2 focus:ring-softGold/60"
              >
                <Sparkles className="h-4 w-4 text-softGold" />
                <span>{STORY_CONFIG.copy.scene3.sealButton}</span>
              </button>
              <p className="mt-2.5 font-sans text-[11px] text-parchment/50">
                {STORY_CONFIG.copy.scene3.sealingHint}
              </p>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={handleContinueDown}
                className="group flex items-center gap-2 rounded-full border border-softGold/40 bg-midnight/65 px-5 py-2.5 font-serif text-[1.02rem] italic text-softGold backdrop-blur-md transition-all hover:border-softGold/75 hover:bg-midnight/85"
              >
                <span>{STORY_CONFIG.copy.scene3.sealedMessage}</span>
                <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={onUnseal}
                className="flex items-center gap-1.5 font-sans text-[11px] tracking-wide text-parchment/55 transition-colors hover:text-parchment/90"
              >
                <PenLine className="h-3 w-3" />
                <span>{STORY_CONFIG.copy.scene3.editButton}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
