"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CheckCircle2, MailCheck } from "lucide-react";
import { STORY_CONFIG } from "@/config/story";

gsap.registerPlugin(ScrollTrigger);

interface ScenePostboxProps {
  wishText: string;
  isSealed: boolean;
  onAutoSeal: () => void;
  onDispatched: (dispatched: boolean) => void;
}

export default function ScenePostbox({
  wishText,
  isSealed,
  onAutoSeal,
  onDispatched,
}: ScenePostboxProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const envelopeRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const isSealedRef = useRef(isSealed);
  const [posted, setPosted] = useState(false);

  useEffect(() => {
    isSealedRef.current = isSealed;
  }, [isSealed]);

  const displayedWish =
    wishText.trim().length > 0
      ? wishText.trim()
      : STORY_CONFIG.copy.scene3.defaultWish;

  useEffect(() => {
    const section = sectionRef.current;
    const envelope = envelopeRef.current;
    const flash = flashRef.current;
    if (!section || !envelope || !flash) return;

    let flashTriggered = false;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 10%",
          end: "bottom bottom",
          scrub: 0.55,
          onUpdate: (self) => {
            const p = self.progress;
            if (p >= 0.72) {
              if (!flashTriggered) {
                flashTriggered = true;
                setPosted(true);
                onDispatched(true);
                if (!isSealedRef.current) onAutoSeal();
              }
            } else if (p < 0.58 && flashTriggered) {
              flashTriggered = false;
              setPosted(false);
              onDispatched(false);
            }
          },
        },
      });

      // Envelope floats downward into the mail slot and gets clipped by the slot mask!
      // The clip mask bottom sits right at the horizontal mail slot (y = 33.4%).
      tl.fromTo(
        envelope,
        {
          yPercent: -65,
          scale: 0.76,
          rotate: -9,
          opacity: 0.96,
        },
        {
          yPercent: 22,
          scale: 0.42,
          rotate: 0,
          opacity: 1,
          ease: "power1.inOut",
          duration: 0.68,
        },
        0
      )
        // Slides cleanly inside the slot lip
        .to(
          envelope,
          {
            yPercent: 98,
            scale: 0.34,
            opacity: 0.35,
            ease: "power2.in",
            duration: 0.24,
          },
          0.62
        )
        // Brief warm golden flash inside the mail slot
        .fromTo(
          flash,
          { opacity: 0, scale: 0.4 },
          {
            opacity: 1,
            scale: 1.45,
            duration: 0.14,
            ease: "power2.out",
          },
          0.74
        )
        .to(
          flash,
          {
            opacity: 0,
            scale: 1.9,
            duration: 0.2,
            ease: "power2.in",
          },
          0.84
        );
    }, section);

    return () => ctx.revert();
  }, [onAutoSeal, onDispatched]);

  return (
    <section
      id="scene-postbox"
      ref={sectionRef}
      className="relative z-10 h-[175svh] w-full overflow-x-clip sm:h-[188svh]"
    >
      {/* Sticky full-height stage for silky scroll-linked drop physics */}
      <div className="sticky top-0 flex h-[100svh] w-full flex-col items-center justify-center px-5 py-10 overflow-hidden">
        {/* Top Heading */}
        <div className="relative z-20 mb-2 max-w-md text-center sm:mb-3">
          <p className="font-sans text-[10px] uppercase tracking-[0.26em] text-softGold/80 sm:text-xs">
            {STORY_CONFIG.copy.scene4.eyebrow}
          </p>
          <h2 className="mt-1 font-serif text-[1.42rem] leading-snug text-parchment sm:text-[1.78rem]">
            {STORY_CONFIG.copy.scene4.title}
          </h2>
          <p
            className={`mt-1 font-sans text-xs text-parchment/60 transition-opacity duration-500 ${
              posted ? "opacity-0" : "opacity-100"
            }`}
          >
            {STORY_CONFIG.copy.scene4.subtitle}
          </p>
        </div>

        {/* Postbox + Sliding Envelope Stage */}
        <div className="relative z-10 w-[min(86vw,420px)] aspect-square flex items-center justify-center">
          {/* Warm ambient snowy fairy-light glow behind postbox */}
          <div
            aria-hidden="true"
            className="fairy-glow pointer-events-none absolute inset-[8%] rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle at 50% 48%, rgba(244,162,97,0.38) 0%, rgba(233,196,106,0.22) 34%, rgba(158,42,43,0.12) 60%, transparent 78%)",
            }}
          />

          {/* Soft blue-gold snow bank reflection at feet */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[3%] left-1/2 h-[14%] w-[82%] -translate-x-1/2 rounded-full blur-2xl"
            style={{
              background:
                "radial-gradient(ellipse, rgba(250,243,224,0.24) 0%, rgba(244,162,97,0.12) 55%, transparent 82%)",
            }}
          />

          {/* Base Postbox Illustration */}
          <img
            src={STORY_CONFIG.assets.postbox}
            alt="Snowy red Christmas postbox wrapped in warm glowing fairy lights"
            className="relative z-10 h-full w-full object-contain select-none"
            style={{
              filter: "drop-shadow(0 28px 46px rgba(0, 0, 0, 0.78))",
            }}
            draggable={false}
          />

          {/* Subtle warm twinkle halos overlaid near the postbox fairy light bulbs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-20 inset-0"
          >
            <span
              className="absolute left-[38%] top-[28%] h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-softGold/40 blur-md animate-twinkle"
              style={{ animationDelay: "0.2s" }}
            />
            <span
              className="absolute left-[63%] top-[44%] h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amberGlow/45 blur-md animate-twinkle"
              style={{ animationDelay: "1.1s" }}
            />
            <span
              className="absolute left-[43%] top-[53%] h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-softGold/40 blur-md animate-twinkle"
              style={{ animationDelay: "1.9s" }}
            />
            <span
              className="absolute left-[56%] top-[66%] h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amberGlow/40 blur-md animate-twinkle"
              style={{ animationDelay: "0.7s" }}
            />
          </div>

          {/*
            MAIL-SLOT CLIP PORTAL:
            Bottom edge terminates exactly at the horizontal mail slot (y = 33.8%).
            So ENVELOPE.png slides right down and vanishes INTO the slot mouth!
          */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-[-54%] z-30 overflow-hidden"
            style={{
              bottom: "66.2%",
            }}
          >
            <div className="relative h-full w-full flex items-end justify-center">
              <div
                ref={envelopeRef}
                className="will-animate relative w-[52%] aspect-square mb-[-16%]"
                style={{ transformOrigin: "50% 50%" }}
              >
                <img
                  src={STORY_CONFIG.assets.envelope}
                  alt=""
                  className="h-full w-full object-contain select-none"
                  style={{
                    filter: "drop-shadow(0 12px 20px rgba(0, 0, 0, 0.55))",
                  }}
                  draggable={false}
                />
              </div>
            </div>
          </div>

          {/* Golden flash emanating from the mail slot mouth */}
          <div
            ref={flashRef}
            aria-hidden="true"
            className="will-animate pointer-events-none absolute z-40 h-14 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-md"
            style={{
              left: STORY_CONFIG.anchors.postboxSlot.x,
              top: STORY_CONFIG.anchors.postboxSlot.y,
              background:
                "radial-gradient(ellipse, rgba(255,244,205,0.95) 0%, rgba(244,162,97,0.75) 40%, transparent 74%)",
            }}
          />

          {/* Floating Toast Pill: "Dispatched to the North Pole" */}
          {posted && (
            <div className="toast-in absolute left-1/2 top-[22%] z-50 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-softGold/60 bg-midnight/85 px-4 py-2 font-sans text-xs font-medium tracking-wide text-parchment shadow-[0_12px_30px_rgba(0,0,0,0.6),0_0_24px_rgba(244,162,97,0.28)] backdrop-blur-md">
              <MailCheck className="h-3.5 w-3.5 text-softGold" />
              <span>{STORY_CONFIG.copy.scene4.toastText}</span>
            </div>
          )}
        </div>

        {/* Receipt Badge summarizing what Kashish wrote */}
        <div
          className={`relative z-30 -mt-1 w-full max-w-[360px] transition-all duration-700 ease-out sm:mt-1 ${
            posted
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-6 opacity-0"
          }`}
        >
          <div className="receipt-card rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="flex items-center justify-between border-b border-softGold/20 pb-2">
              <span className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-softGold/85">
                {STORY_CONFIG.copy.scene4.receiptLabels.header}
              </span>
              <span className="inline-flex items-center gap-1 font-sans text-[10px] font-medium text-emerald-300/90">
                <CheckCircle2 className="h-3 w-3" />
                {STORY_CONFIG.copy.scene4.receiptLabels.statusValue}
              </span>
            </div>

            <div className="mt-2.5 space-y-2 text-left">
              <div>
                <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-parchment/50">
                  {STORY_CONFIG.copy.scene4.receiptLabels.wish}
                </p>
                <p className="mt-0.5 font-hand text-[1.12rem] leading-snug text-parchment line-clamp-3">
                  “{displayedWish}”
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-parchment/10 pt-2">
                <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-parchment/50">
                  {STORY_CONFIG.copy.scene4.receiptLabels.delivery}
                </span>
                <span className="font-serif text-[12px] italic text-amberGlow text-right">
                  {STORY_CONFIG.copy.scene4.receiptLabels.deliveryValue}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
