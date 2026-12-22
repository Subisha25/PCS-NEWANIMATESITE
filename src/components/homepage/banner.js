import React, { useEffect, useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./banner.css";

import About from "./aboutus";
import Products from "./products";
import ServicesSection from "./services";
import OurWorkExplore from "./ourworks";
import WorkProcess from "./workprocess";
import CTASection from "./cta";
import WordAnimation from "./ProjectSlider";
import CommonButton from "../common/button";
import WhiteBg from "../assets/bannerwhite bg.png";
import WhiteWaveBg from "../assets/WhiteWave.jpg";

gsap.registerPlugin(ScrollTrigger);

const HERO_3D_LOGO_SRC = "/images/pcs-hero-3d-logo.png";
const MOBILE_MAX_WIDTH = 767;

/**
 * Configurable PCS Hero Showreel Video Source
 * --------------------------------------------------------------------------
 * Swap `src` with the final PCS Software Solutions promotional/showreel
 * video (16:9 MP4 or WebM) once ready.
 *
 * `PBS_Introduction_SP.mp4` is intentionally NOT used here because it is a
 * Cashio Billing Software product demo rather than a company-wide showreel.
 */
export const HERO_SHOWREEL_CONFIG = {
  src: "/videos/PCS-Headertheme.mp4",
  poster: "/images/sp_logo_nobg.png",
  isPreviewPlaceholder: true,
  badgeLabel: "PCS Showreel",
  previewTag: "Preview Reel",
};

function emitHeroHeaderState(visible) {
  window.dispatchEvent(
    new CustomEvent("pcs:hero-header", { detail: { visible } })
  );
}

function getCardMetrics(vw, vh) {
  const isTablet = vw >= 768 && vw <= 1024;
  const isUltraWide = vw >= 1920;
  const isPortrait = vh > vw;

  const cardW = isTablet
    ? Math.min(Math.max(vw * 0.34, 240), 310)
    : isUltraWide
      ? Math.min(Math.max(vw * 0.2, 370), 450)
      : Math.min(Math.max(vw * 0.23, 240), 342);

  const marginRight = isTablet
    ? Math.min(Math.max(vw * 0.036, 26), 36)
    : Math.min(Math.max(vw * 0.036, 28), 64);

  const marginBottom = isTablet
    ? 32
    : Math.min(Math.max(vh * 0.048, 24), 54);

  const s0 = cardW / vw;
  const fullScaledH = vh * s0;

  // Keep a crisp landscape 16:10 floating card even on portrait tablets
  const targetAspectH = cardW * 0.62;
  const cardVisualH = isPortrait
    ? Math.min(fullScaledH, targetAspectH)
    : fullScaledH;

  const clipYPct = isPortrait
    ? Math.max(0, ((1 - cardVisualH / fullScaledH) / 2) * 100)
    : 0;

  const dx = vw / 2 - marginRight - cardW / 2;
  const dy = vh / 2 - marginBottom - cardVisualH / 2;
  const targetVisualRadius = isUltraWide ? 24 : 22;
  const r0 = Math.round(targetVisualRadius / s0);

  return { s0, dx, dy, r0, clipYPct, cardVisualH };
}

function getClipInset(clipYPct, rPx) {
  return `inset(${Math.max(0, clipYPct).toFixed(2)}% 0% ${Math.max(0, clipYPct).toFixed(2)}% 0% round ${Math.max(0, rPx).toFixed(1)}px)`;
}

function Banner({
  revealReady = true,
  videoSrc = HERO_SHOWREEL_CONFIG.src,
  videoPoster = HERO_SHOWREEL_CONFIG.poster,
  showPreviewLabel = HERO_SHOWREEL_CONFIG.isPreviewPlaceholder,
}) {
  const navigate = useNavigate();
  const heroSectionRef = useRef(null);
  const pinStageRef = useRef(null);
  const initialBrandRef = useRef(null);
  const headingGroupRef = useRef(null);
  const leftContentRef = useRef(null);
  const brandMarkRef = useRef(null);
  const scrollCueRef = useRef(null);
  const bgDimRef = useRef(null);
  const videoScalerRef = useRef(null);
  const videoUiRef = useRef(null);
  const videoElRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const headerVisibleRef = useRef(false);
  const isCardExpandedRef = useRef(false);

  // Dedicated inner entrance refs (strictly separated from ScrollTrigger & CSS float)
  const taglineEnterRef = useRef(null);
  const titleEnterRef = useRef(null);
  const logoEnterRef = useRef(null);
  const leftEnterRef = useRef(null);
  const videoEnterRef = useRef(null);
  const enterTlRef = useRef(null);
  const entrancePlayedRef = useRef(false);

  // Ensure continuous muted autoplay without restarting during scroll or resize
  useEffect(() => {
    const video = videoElRef.current;
    if (!video) return;

    video.muted = true;
    video.playsInline = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Ignore autoplay rejection in restricted browser environments
      });
    }
  }, [videoSrc]);

  // Desktop/tablet initial hidden entrance states before first paint (never on mobile)
  useLayoutEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile =
      typeof window !== "undefined" && window.innerWidth <= MOBILE_MAX_WIDTH;

    if (prefersReduced || isMobile || entrancePlayedRef.current) {
      if (isMobile) {
        entrancePlayedRef.current = true;
      }
      return;
    }

    const { s0 } = getCardMetrics(window.innerWidth, window.innerHeight);
    const videoSlideX = 52 / s0;

    gsap.set(taglineEnterRef.current, { opacity: 0, y: -26 });
    gsap.set(titleEnterRef.current, { opacity: 0, y: -18 });
    gsap.set(logoEnterRef.current, { opacity: 0, y: 68, scale: 0.88 });
    gsap.set(leftEnterRef.current, { opacity: 0, x: -48 });
    gsap.set(videoEnterRef.current, { opacity: 0, x: videoSlideX });
    gsap.set(scrollCueRef.current, { opacity: 0 });
  }, []);

  // Desktop/tablet slow 5-step entrance triggered right after preloader hands off
  useEffect(() => {
    if (!revealReady || entrancePlayedRef.current) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile =
      typeof window !== "undefined" && window.innerWidth <= MOBILE_MAX_WIDTH;

    entrancePlayedRef.current = true;

    if (prefersReduced || isMobile) {
      gsap.set(
        [
          taglineEnterRef.current,
          titleEnterRef.current,
          logoEnterRef.current,
          leftEnterRef.current,
          videoEnterRef.current,
          scrollCueRef.current,
        ],
        { clearProps: "all" }
      );
      return;
    }

    const ctx = gsap.context(() => {
      const enterTl = gsap.timeline({
        defaults: { ease: "power2.out" },
      });
      enterTlRef.current = enterTl;

      // STEP 1 – PCS SOFTWARE SOLUTIONS tagline gently enters from above
      enterTl.to(taglineEnterRef.current, { y: 0, opacity: 1, duration: 0.95 }, 0);

      // STEP 2 – Single-line DIGITAL INNOVATION heading gradually appears
      enterTl.to(titleEnterRef.current, { y: 0, opacity: 1, duration: 1.05 }, 0.42);

      // STEP 3 – Enlarged central 3D PCS logo rises gently from below
      enterTl.to(
        logoEnterRef.current,
        { y: 0, scale: 1, opacity: 1, duration: 1.15, ease: "power2.out" },
        0.92
      );

      // STEP 4 – Left description & CTAs enter smoothly from the left
      enterTl.to(leftEnterRef.current, { x: 0, opacity: 1, duration: 0.95 }, 1.48);

      // STEP 5 – Right floating video card enters smoothly from the right
      enterTl.to(videoEnterRef.current, { x: 0, opacity: 1, duration: 1.0 }, 1.9);

      // Subtle scroll cue fades in gently last
      enterTl.to(
        scrollCueRef.current,
        { opacity: 1, duration: 0.7, ease: "power1.out" },
        2.35
      );
    }, heroSectionRef);

    return () => {
      enterTlRef.current = null;
      ctx.revert();
    };
  }, [revealReady]);

  // Responsive GSAP MatchMedia:
  // - Desktop / laptop / tablet (>= 768px): full pinned scroll-driven hero
  // - Mobile (<= 767px): zero hero animations, zero pinning, clean static Flexbox stack
  // Resizing back and forth cleanly reverts/reinitializes with zero stale inline styles.
  useEffect(() => {
    const heroEl = heroSectionRef.current;
    if (!heroEl) return;

    const clearAllHeroInlineStyles = () => {
      const targets = [
        headingGroupRef.current,
        taglineEnterRef.current,
        titleEnterRef.current,
        brandMarkRef.current,
        logoEnterRef.current,
        leftContentRef.current,
        leftEnterRef.current,
        initialBrandRef.current,
        scrollCueRef.current,
        bgDimRef.current,
        videoScalerRef.current,
        videoEnterRef.current,
        videoUiRef.current,
      ].filter(Boolean);

      gsap.set(targets, { clearProps: "all" });
      if (videoUiRef.current) {
        videoUiRef.current.style.top = "";
        videoUiRef.current.style.bottom = "";
      }
      if (leftContentRef.current) {
        leftContentRef.current.style.pointerEvents = "";
      }
      if (headingGroupRef.current) {
        headingGroupRef.current.style.pointerEvents = "";
      }
      if (videoScalerRef.current) {
        videoScalerRef.current.style.cursor = "";
      }
    };

    const ensureEntranceVisibleIfPlayed = () => {
      if (!entrancePlayedRef.current) return;
      gsap.set(
        [
          taglineEnterRef.current,
          titleEnterRef.current,
          logoEnterRef.current,
          leftEnterRef.current,
          videoEnterRef.current,
          scrollCueRef.current,
        ].filter(Boolean),
        { clearProps: "transform,opacity" }
      );
    };

    const mm = gsap.matchMedia();

    const buildTimeline = (scrollDistance, scrubAmount) => {
      // Ensure elements are cleanly visible if user resized up from mobile → desktop
      ensureEntranceVisibleIfPlayed();

      const ctx = gsap.context(() => {
        const headingEl = headingGroupRef.current;
        const leftEl = leftContentRef.current;
        const brandEl = brandMarkRef.current;
        const initialBrandEl = initialBrandRef.current;
        const scrollCueEl = scrollCueRef.current;
        const bgDimEl = bgDimRef.current;
        const scalerEl = videoScalerRef.current;
        const uiEl = videoUiRef.current;

        // Center outer brand mark wrapper via GSAP only; CSS owns inner float/tilt
        gsap.set(brandEl, { xPercent: -50, force3D: true });

        const getLiveMetrics = () => {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          return getCardMetrics(vw, vh);
        };

        const applyInitialVideoState = () => {
          const m = getLiveMetrics();
          gsap.set(scalerEl, {
            x: m.dx,
            y: m.dy,
            scale: m.s0,
            force3D: true,
          });
          if (scalerEl) {
            scalerEl.style.clipPath = getClipInset(m.clipYPct, m.r0);
          }
          if (uiEl) {
            uiEl.style.top = `${m.clipYPct}%`;
            uiEl.style.bottom = `${m.clipYPct}%`;
          }
          return m;
        };

        const initMetrics = applyInitialVideoState();
        const clipState = { yPct: initMetrics.clipYPct, rPx: initMetrics.r0 };
        const applyClip = () => {
          if (scalerEl) {
            scalerEl.style.clipPath = getClipInset(clipState.yPct, clipState.rPx);
          }
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: `+=${scrollDistance}`,
            pin: pinStageRef.current,
            scrub: scrubAmount,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 10,
            onRefreshInit: () => {
              // Refresh live start coordinates BEFORE GSAP re-evaluates fromTo() function values
              const m = getLiveMetrics();
              clipState.yPct = m.clipYPct;
              clipState.rPx = m.r0;
              if (uiEl) {
                uiEl.style.top = `${m.clipYPct}%`;
                uiEl.style.bottom = `${m.clipYPct}%`;
              }
              if (scalerEl && (!scrollTriggerRef.current || scrollTriggerRef.current.progress === 0)) {
                scalerEl.style.clipPath = getClipInset(m.clipYPct, m.r0);
              }
            },
            onUpdate: (self) => {
              const p = self.progress;
              const showHeader = p > 0.045;
              if (showHeader !== headerVisibleRef.current) {
                headerVisibleRef.current = showHeader;
                emitHeroHeaderState(showHeader);
              }

              if (leftEl) {
                leftEl.style.pointerEvents = p > 0.34 ? "none" : "auto";
              }
              if (headingEl) {
                headingEl.style.pointerEvents = p > 0.34 ? "none" : "auto";
              }

              isCardExpandedRef.current = p > 0.7;
              if (scalerEl) {
                scalerEl.style.cursor = p > 0.65 ? "default" : "pointer";
              }
            },
          },
        });

        scrollTriggerRef.current = tl.scrollTrigger;

        // Sync header state cleanly on breakpoint re-entry
        const initialShowHeader = tl.scrollTrigger.progress > 0.045;
        headerVisibleRef.current = initialShowHeader;
        emitHeroHeaderState(initialShowHeader);

        // Early scroll: fade scroll cue and initial top-left slot
        tl.to(
          scrollCueEl,
          { opacity: 0, y: 18, duration: 0.12, ease: "power2.out" },
          0
        );

        tl.to(
          initialBrandEl,
          { opacity: 0, y: -24, duration: 0.14, ease: "power2.out" },
          0.02
        );

        // Stage 2: Heading & tagline rise and fade out
        tl.to(
          headingEl,
          {
            y: -115,
            opacity: 0,
            scale: 0.965,
            duration: 0.3,
            ease: "power2.inOut",
          },
          0.04
        );

        // Stage 2: Left description & CTAs drift down and fade out
        tl.to(
          leftEl,
          {
            y: 95,
            opacity: 0,
            duration: 0.32,
            ease: "power2.inOut",
          },
          0.08
        );

        // Stage 2: Central floating 3D PCS logo scales & fades out
        tl.to(
          brandEl,
          {
            scale: 0.82,
            y: -40,
            opacity: 0,
            duration: 0.36,
            ease: "power2.inOut",
          },
          0.08
        );

        // Ambient background deepens behind expanding video
        tl.to(
          bgDimEl,
          {
            opacity: 0.9,
            duration: 0.45,
            ease: "power1.inOut",
          },
          0.32
        );

        // Card UI overlay fades out as video becomes centerpiece
        tl.to(
          uiEl,
          {
            opacity: 0,
            duration: 0.24,
            ease: "power2.out",
          },
          0.18
        );

        // Stage 3A: Move floating video card toward viewport center
        // Function-based fromTo guarantees exact live corner positioning across every resize!
        tl.fromTo(
          scalerEl,
          {
            x: () => getLiveMetrics().dx,
            y: () => getLiveMetrics().dy,
            scale: () => getLiveMetrics().s0,
          },
          {
            x: 0,
            y: 0,
            scale: 0.72,
            duration: 0.42,
            ease: "power2.inOut",
          },
          0.14
        );
        tl.fromTo(
          clipState,
          {
            yPct: () => getLiveMetrics().clipYPct,
            rPx: () => getLiveMetrics().r0,
          },
          {
            yPct: () => (window.innerHeight > window.innerWidth ? 12 : 0),
            rPx: 30,
            duration: 0.42,
            ease: "power2.inOut",
            onUpdate: applyClip,
          },
          0.14
        );

        // Stage 3B: Expand centered video to edge-to-edge full viewport
        tl.to(
          scalerEl,
          {
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.28,
            ease: "power2.inOut",
          },
          0.56
        );
        tl.to(
          clipState,
          {
            yPct: 0,
            rPx: 0,
            duration: 0.28,
            ease: "power2.inOut",
            onUpdate: applyClip,
          },
          0.56
        );

        // Stage 4: Hold fullscreen frame before unpinning
        tl.to({}, { duration: 0.16 }, 0.84);

        // Keep live video corner coordinates exact on every continuous viewport drag-resize
        let resizeRaf = null;
        const onWindowResize = () => {
          if (resizeRaf) cancelAnimationFrame(resizeRaf);
          resizeRaf = requestAnimationFrame(() => {
            if (window.innerWidth <= MOBILE_MAX_WIDTH) return;
            const st = scrollTriggerRef.current;
            if (st && st.progress === 0) {
              const m = applyInitialVideoState();
              clipState.yPct = m.clipYPct;
              clipState.rPx = m.r0;
            }
            tl.invalidate();
            ScrollTrigger.refresh();
          });
        };
        window.addEventListener("resize", onWindowResize);

        return () => {
          if (resizeRaf) cancelAnimationFrame(resizeRaf);
          window.removeEventListener("resize", onWindowResize);
        };
      }, heroEl);

      return () => {
        scrollTriggerRef.current = null;
        ctx.revert();
        clearAllHeroInlineStyles();
      };
    };

    // Desktop & laptop (>= 1025px)
    mm.add(
      "(min-width: 1025px) and (prefers-reduced-motion: no-preference)",
      () => buildTimeline("250%", 0.75)
    );

    // Tablet (768px–1024px)
    mm.add(
      "(min-width: 768px) and (max-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => buildTimeline("200%", 0.7)
    );

    // Mobile (<= 767px): strictly static, immediately visible, zero hero animations or pinning
    mm.add("(max-width: 767px)", () => {
      if (enterTlRef.current) {
        enterTlRef.current.kill();
        enterTlRef.current = null;
      }
      entrancePlayedRef.current = true;
      clearAllHeroInlineStyles();
      headerVisibleRef.current = true;
      emitHeroHeaderState(true);
    });

    // Reduced motion
    mm.add("(prefers-reduced-motion: reduce)", () => {
      if (enterTlRef.current) {
        enterTlRef.current.kill();
        enterTlRef.current = null;
      }
      entrancePlayedRef.current = true;
      clearAllHeroInlineStyles();
      headerVisibleRef.current = true;
      emitHeroHeaderState(true);
    });

    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      cancelAnimationFrame(refreshId);
      mm.revert();
      headerVisibleRef.current = false;
      emitHeroHeaderState(false);
    };
  }, []);

  const handleVideoCardClick = () => {
    if (window.innerWidth <= MOBILE_MAX_WIDTH) return;
    const st = scrollTriggerRef.current;
    if (!st || isCardExpandedRef.current) return;
    const targetY = st.start + (st.end - st.start) * 0.9;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <>
      <section
        ref={heroSectionRef}
        className="pcs-hero-section"
        aria-label="PCS Software Solutions Hero"
      >
        <div ref={pinStageRef} className="pcs-hero-pin">
          {/* Flowing light-grey abstract background matching existing PCS hero */}
          <div
            className="pcs-hero-bg"
            style={{ backgroundImage: `url(${WhiteWaveBg})` }}
            aria-hidden="true"
          />
          <div
            className="pcs-hero-bg-texture"
            style={{ backgroundImage: `url(${WhiteBg})` }}
            aria-hidden="true"
          />
          <div className="pcs-hero-ambient" aria-hidden="true" />
          <div ref={bgDimRef} className="pcs-hero-bg-dim" aria-hidden="true" />

          {/* Initial top-left PCS logo slot (kept commented per user preference) */}
          <div ref={initialBrandRef} className="pcs-hero-initial-brand">
            {/* <img src={PcsLogoFull} alt="PCS Software Solutions" /> */}
          </div>

          {/* 1. TAGLINE + 2. SINGLE-LINE DIGITAL INNOVATION HEADING */}
          <div ref={headingGroupRef} className="pcs-hero-heading-group">
            <p ref={taglineEnterRef} className="pcs-hero-tagline">
              PCS SOFTWARE SOLUTIONS
            </p>

            <h1
              ref={titleEnterRef}
              className="pcs-hero-giant-title"
              aria-label="Digital Innovation"
            >
              <span className="pcs-giant-word pcs-giant-word--pcs">
                DIGITAL
              </span>{" "}
              <span className="pcs-giant-word pcs-giant-word--bottom">
                INNOVATION
              </span>
            </h1>
          </div>

          {/* 3. LARGE CENTRAL PCS 3D LOGO SCULPTURE */}
          <div ref={brandMarkRef} className="pcs-hero-brand-mark">
            <div ref={logoEnterRef} className="pcs-hero-logo-enter">
              <div className="pcs-hero-logo-glow" aria-hidden="true" />
              <div className="pcs-hero-logo-float">
                <div className="pcs-hero-logo-stage">
                  <img
                    src={HERO_3D_LOGO_SRC}
                    alt="PCS Software Solutions"
                    className="pcs-hero-brand-emblem"
                    draggable="false"
                  />
                  <div
                    className="pcs-hero-logo-sheen"
                    style={{
                      maskImage: `url(${HERO_3D_LOGO_SRC})`,
                      WebkitMaskImage: `url(${HERO_3D_LOGO_SRC})`,
                    }}
                    aria-hidden="true"
                  />
                </div>
              </div>
              <div className="pcs-hero-logo-shadow" aria-hidden="true" />
            </div>
          </div>

          {/* 4. DESCRIPTION + 5. LET'S DISCUSS + 6. LEARN SOMETHING */}
          <div ref={leftContentRef} className="pcs-hero-left">
            <div ref={leftEnterRef} className="pcs-hero-left-enter">
              <p className="pcs-hero-description">
                Crafting modern web applications, digital products, and hands-on
                technology training built to help brands grow with confidence.
              </p>

              <div className="banner-buttons pcs-hero-buttons">
                <CommonButton onClick={() => navigate("/contact")} />
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => navigate("/training")}
                >
                  Learn Something
                </button>
              </div>
            </div>
          </div>

          {/* Desktop scroll cue */}
          <div ref={scrollCueRef} className="pcs-hero-scroll-cue" aria-hidden="true">
            <span className="pcs-hero-scroll-line" />
            <span className="pcs-hero-scroll-text">Scroll to explore</span>
          </div>

          {/* 7. PCS VIDEO PREVIEW (desktop floating expanding card / mobile centered below CTAs) */}
          <div
            ref={videoScalerRef}
            className={`pcs-hero-video-scaler ${
              showPreviewLabel ? "pcs-hero-video-scaler--preview" : ""
            }`}
            onClick={handleVideoCardClick}
            role="presentation"
          >
            <div ref={videoEnterRef} className="pcs-hero-video-enter">
              {showPreviewLabel && (
                <div className="pcs-hero-video-tint" aria-hidden="true" />
              )}
              <video
                ref={videoElRef}
                className="pcs-hero-video-el"
                src={videoSrc}
                poster={videoPoster}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
              />
              {showPreviewLabel && (
                <div className="pcs-hero-video-vignette" aria-hidden="true" />
              )}

              <div ref={videoUiRef} className="pcs-hero-video-ui">
                <div className="pcs-hero-video-top-row">
                  <span className="pcs-hero-video-pill">
                    <span className="pcs-hero-live-dot" />
                    {HERO_SHOWREEL_CONFIG.badgeLabel}
                  </span>
                  {showPreviewLabel && (
                    <span className="pcs-hero-video-preview-tag">
                      {HERO_SHOWREEL_CONFIG.previewTag}
                    </span>
                  )}
                </div>

                <div className="pcs-hero-video-bottom-row">
                  <div className="pcs-hero-video-brand">
                    <img src="/images/sp_logo_nobg.png" alt="" />
                    <div>
                      <p className="pcs-hero-video-title">PCS Digital Showcase</p>
                      <p className="pcs-hero-video-sub">Software • Design • Training</p>
                    </div>
                  </div>
                  <span className="pcs-hero-video-play" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
                      <path d="M8 5.14v13.72a1 1 0 001.52.85l10.6-6.86a1 1 0 000-1.7L9.52 4.29A1 1 0 008 5.14z" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Existing PCS Homepage Sections — 100% Preserved */}
      <section id="about" className="next-section">
        <About />
        <ServicesSection />
        <OurWorkExplore />
        <WordAnimation />
        <WorkProcess />
        <Products />
        <CTASection />
      </section>
    </>
  );
}

export default Banner;
