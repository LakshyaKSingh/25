"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AmbientCanvas from "./AmbientCanvas";
import AudioToggle from "./AudioToggle";
import SceneDesk from "./scenes/SceneDesk";
import SceneTransition from "./scenes/SceneTransition";
import SceneWish from "./scenes/SceneWish";
import ScenePostbox from "./scenes/ScenePostbox";
import SceneReply from "./scenes/SceneReply";

gsap.registerPlugin(ScrollTrigger);

export default function StoryExperience() {
  const lenisRef = useRef<Lenis | null>(null);
  const [wishText, setWishText] = useState("");
  const [isSealed, setIsSealed] = useState(false);
  const [, setIsDispatched] = useState(false);
  const isTypingRef = useRef(false);

  // Sync Lenis smooth scroll seamlessly with GSAP ScrollTrigger
  useEffect(() => {
    // Prevents ScrollTrigger from jumping when mobile address bar / keyboard resizes
    ScrollTrigger.config({
      ignoreMobileResize: true,
    });

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    lenisRef.current = lenis;

    const handleScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", handleScroll);

    const rafTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    // Subtle refresh once fonts & images finish settling
    const timer = window.setTimeout(() => {
      if (!isTypingRef.current) {
        ScrollTrigger.refresh();
      }
    }, 650);

    return () => {
      window.clearTimeout(timer);
      gsap.ticker.remove(rafTick);
      lenis.off("scroll", handleScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleTypingChange = useCallback((typing: boolean) => {
    isTypingRef.current = typing;
    if (lenisRef.current) {
      if (typing) {
        lenisRef.current.stop();
      } else {
        lenisRef.current.start();
        window.setTimeout(() => ScrollTrigger.refresh(), 220);
      }
    }
  }, []);

  const handleSeal = useCallback(() => {
    setIsSealed(true);
  }, []);

  const handleUnseal = useCallback(() => {
    setIsSealed(false);
  }, []);

  const handleAutoSeal = useCallback(() => {
    setIsSealed(true);
  }, []);

  const handleDispatched = useCallback((val: boolean) => {
    setIsDispatched(val);
  }, []);

  const handleReplay = useCallback(() => {
    setIsSealed(false);
    setIsDispatched(false);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.6 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <main className="relative min-h-screen w-full overflow-x-clip">
      {/* Subtle film vignette melting edges warmly */}
      <div
        aria-hidden="true"
        className="storybook-vignette fixed inset-0 z-10 pointer-events-none"
      />

      {/* Lightweight ambient snow & golden sparkles overlay */}
      <AmbientCanvas />

      {/* Optional cozy hearth/lofi audio toggle (OFF by default) */}
      <AudioToggle />

      {/* 5 Scroll-Driven Narrative Scenes */}
      <div className="relative z-10">
        <SceneDesk />
        <SceneTransition />
        <SceneWish
          wishText={wishText}
          setWishText={setWishText}
          isSealed={isSealed}
          onSeal={handleSeal}
          onUnseal={handleUnseal}
          onTypingChange={handleTypingChange}
        />
        <ScenePostbox
          wishText={wishText}
          isSealed={isSealed}
          onAutoSeal={handleAutoSeal}
          onDispatched={handleDispatched}
        />
        <SceneReply onReplay={handleReplay} />
      </div>
    </main>
  );
}
