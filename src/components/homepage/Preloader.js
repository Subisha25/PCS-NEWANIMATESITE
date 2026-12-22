import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "./Preloader.css";

const CRITICAL_LOGO_SRC = "/images/pcs-hero-3d-logo.png";

/**
 * Full-screen PCS Software Solutions branded preloader with center split-screen reveal.
 * 1. Immediately displays the centered 3D PCS logo on deep navy & purple.
 * 2. Fills the existing thin left-to-right white progress bar (~2.3s).
 * 3. Once 100% + critical assets are ready, lifts out the logo/bar and
 *    simultaneously splits top panel upward and bottom panel downward (~1.25s)
 *    to reveal the already-rendered Home page underneath.
 */
export default function Preloader({ onReadyToReveal, onComplete }) {
  const overlayRef = useRef(null);
  const topPanelRef = useRef(null);
  const bottomPanelRef = useRef(null);
  const seamLineRef = useRef(null);
  const contentRef = useRef(null);
  const barFillRef = useRef(null);
  const finishedRef = useRef(false);
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      if (onReadyToReveal) onReadyToReveal();
      if (onComplete) onComplete();
      setUnmounted(true);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const progressState = { value: 0 };
    const PROGRESS_DURATION_SEC = 2.3;
    const INITIAL_HOLD_SEC = 0.18;
    const MAX_FALLBACK_MS = 4200;

    let progressComplete = false;
    let assetsReady = false;
    let logoDone = false;
    let fontsDone = false;
    let videoDone = false;
    let exitTimeline = null;

    const updateBar = () => {
      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${Math.min(
          1,
          Math.max(0, progressState.value)
        )})`;
      }
    };

    const startExit = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      exitTimeline = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          if (onComplete) onComplete();
          setUnmounted(true);
        },
      });

      // Brief calm pause at 100%, then completely fade out logo & progress line BEFORE the split opens
      exitTimeline.to(
        contentRef.current,
        {
          y: -18,
          opacity: 0,
          scale: 0.96,
          duration: 0.36,
          ease: "power2.inOut",
        },
        0.1
      );

      // Subtle purple-white parting hairline illuminates right at the center split
      exitTimeline.fromTo(
        seamLineRef.current,
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 0.9, duration: 0.32, ease: "power2.out" },
        0.26
      );
      exitTimeline.to(
        seamLineRef.current,
        { opacity: 0, duration: 0.22, ease: "power2.out" },
        0.58
      );

      // Trigger Home hero entrance slightly earlier so the hero underneath is dramatically visible as panels part
      exitTimeline.add(() => {
        if (onReadyToReveal) onReadyToReveal();
      }, 0.22);

      // Simultaneous horizontal center split: top glides upward, bottom glides downward (~1.25s)
      exitTimeline.to(
        topPanelRef.current,
        {
          yPercent: -102,
          duration: 1.25,
          ease: "power4.inOut",
        },
        0.54
      );
      exitTimeline.to(
        bottomPanelRef.current,
        {
          yPercent: 102,
          duration: 1.25,
          ease: "power4.inOut",
        },
        0.54
      );

      // Restore scrolling slightly before the panels fully clear the viewport edge
      exitTimeline.add(() => {
        document.body.style.overflow = prevOverflow;
      }, 1.48);
    };

    const tryFinish = () => {
      if (progressComplete && assetsReady) {
        startExit();
      }
    };

    const checkAssets = () => {
      if (logoDone && fontsDone && videoDone) {
        assetsReady = true;
        tryFinish();
      }
    };

    // Existing white progress bar animation left -> right (~2.3s)
    const progressTween = gsap.to(progressState, {
      value: 1,
      delay: INITIAL_HOLD_SEC,
      duration: PROGRESS_DURATION_SEC,
      ease: "power1.inOut",
      onUpdate: updateBar,
      onComplete: () => {
        progressComplete = true;
        tryFinish();
      },
    });

    // Critical asset readiness checks
    const preloadImg = new Image();
    preloadImg.onload = () => {
      logoDone = true;
      checkAssets();
    };
    preloadImg.onerror = () => {
      logoDone = true;
      checkAssets();
    };
    preloadImg.src = CRITICAL_LOGO_SRC;
    if (preloadImg.complete && preloadImg.naturalWidth > 0) {
      logoDone = true;
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          fontsDone = true;
          checkAssets();
        })
        .catch(() => {
          fontsDone = true;
          checkAssets();
        });
    } else {
      fontsDone = true;
    }

    const videoCheckTimer = window.setTimeout(() => {
      const heroVideo = document.querySelector(".pcs-hero-video-el");
      if (!heroVideo || heroVideo.readyState >= 2) {
        videoDone = true;
        checkAssets();
        return;
      }

      const markVideo = () => {
        heroVideo.removeEventListener("loadeddata", markVideo);
        heroVideo.removeEventListener("canplay", markVideo);
        heroVideo.removeEventListener("error", markVideo);
        videoDone = true;
        checkAssets();
      };

      heroVideo.addEventListener("loadeddata", markVideo);
      heroVideo.addEventListener("canplay", markVideo);
      heroVideo.addEventListener("error", markVideo);
    }, 60);

    // Sensible maximum fallback so visitors are never stalled
    const fallbackTimer = window.setTimeout(() => {
      progressTween.progress(1);
      progressComplete = true;
      assetsReady = true;
      updateBar();
      startExit();
    }, MAX_FALLBACK_MS);

    checkAssets();

    return () => {
      window.clearTimeout(videoCheckTimer);
      window.clearTimeout(fallbackTimer);
      progressTween.kill();
      if (exitTimeline) exitTimeline.kill();
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (unmounted) return null;

  return (
    <div
      ref={overlayRef}
      className="pcs-preloader"
      role="status"
      aria-live="polite"
      aria-label="Loading PCS Software Solutions"
    >
      {/* Top split panel — exact upper half of seamless PCS navy/purple backdrop */}
      <div
        ref={topPanelRef}
        className="pcs-preloader-panel pcs-preloader-panel--top"
        aria-hidden="true"
      >
        <div className="pcs-preloader-panel-surface pcs-preloader-panel-surface--top">
          <div className="pcs-preloader-glow" />
        </div>
      </div>

      {/* Bottom split panel — exact lower half of seamless PCS navy/purple backdrop */}
      <div
        ref={bottomPanelRef}
        className="pcs-preloader-panel pcs-preloader-panel--bottom"
        aria-hidden="true"
      >
        <div className="pcs-preloader-panel-surface pcs-preloader-panel-surface--bottom">
          <div className="pcs-preloader-glow" />
        </div>
      </div>

      {/* Delicate center parting hairline */}
      <div
        ref={seamLineRef}
        className="pcs-preloader-seam"
        aria-hidden="true"
      />

      {/* Existing centered 3D PCS logo & white progress bar */}
      <div ref={contentRef} className="pcs-preloader-inner">
        <div className="pcs-preloader-logo-wrap">
          <img
            src={CRITICAL_LOGO_SRC}
            alt="PCS Software Solutions"
            className="pcs-preloader-logo"
          />
        </div>

        <div className="pcs-preloader-track" aria-hidden="true">
          <span ref={barFillRef} className="pcs-preloader-fill" />
        </div>
      </div>
    </div>
  );
}
