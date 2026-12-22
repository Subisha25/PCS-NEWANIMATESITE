import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./aboutus.css";
import Arrow from "../assets/arrow.webp";
import CommonTopTag from "../common/toptag";

gsap.registerPlugin(ScrollTrigger);

// Original verbatim PCS About content (preserved untouched)
const INTRO_LINES = [
  [
    { text: "We’re a ", highlight: false },
    { text: "passionate", highlight: true },
    { text: " ", highlight: false },
    { text: "creatives", highlight: true },
    { text: " and experts", highlight: false },
  ],
  [{ text: "who believe in delivering results. With experience in", highlight: false }],
  [{ text: "Web Development, Digital Marketing, and UI/UX Design,", highlight: false }],
  [{ text: "we help brands stand out in the crowded digital space.", highlight: false }],
];

// 6 seamless overlapping geometric shard masks (0.5% overlap eliminates seams on lock-in)
const SHARD_POLYGONS = [
  "polygon(0% 0%, 51% 0%, 42% 38%, 0% 34%)",
  "polygon(49% 0%, 100% 0%, 100% 36%, 40% 38%)",
  "polygon(0% 32%, 44% 36%, 54% 68%, 0% 66%)",
  "polygon(42% 36%, 100% 34%, 100% 67%, 52% 68%)",
  "polygon(0% 64%, 55% 66%, 46% 100%, 0% 100%)",
  "polygon(53% 66%, 100% 65%, 100% 100%, 44% 100%)",
];

// Sculptural 3D detached scatter poses per shard (converge smoothly to 0,0,0)
const SHARD_OFFSETS_SIX = [
  { x: -64, y: -56, z: 72, rx: 22, ry: -28, rz: -18 },
  { x: 58, y: -48, z: -46, rx: -18, ry: 26, rz: 15 },
  { x: -78, y: 6, z: 48, rx: 14, ry: -32, rz: -12 },
  { x: 72, y: -8, z: 64, rx: -16, ry: 24, rz: 19 },
  { x: -52, y: 58, z: -52, rx: 26, ry: -20, rz: 14 },
  { x: 64, y: 54, z: 68, rx: -22, ry: 28, rz: -16 },
];

const SHARD_OFFSETS_TWENTY = [
  { x: -72, y: -52, z: 62, rx: -20, ry: -26, rz: -14 },
  { x: 54, y: -62, z: 76, rx: 24, ry: 22, rz: 17 },
  { x: -68, y: 12, z: -48, rx: 16, ry: 30, rz: 11 },
  { x: 78, y: 4, z: 54, rx: -18, ry: -28, rz: -15 },
  { x: -60, y: 56, z: 68, rx: -24, ry: 22, rz: -18 },
  { x: 68, y: 52, z: -56, rx: 20, ry: -24, rz: 13 },
];

// Only two requested statistics
const TWO_STATS = [
  {
    id: "years",
    value: "6",
    label: "Years of Experience",
    offsets: SHARD_OFFSETS_SIX,
    startAt: 54,
  },
  {
    id: "projects",
    value: "20",
    label: "Successful Projects",
    offsets: SHARD_OFFSETS_TWENTY,
    startAt: 61,
  },
];

export default function About() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const bgGlowRef = useRef(null);
  const progressBarRef = useRef(null);
  const titleWrapRef = useRef(null);
  const titleElRef = useRef(null);
  const titleSubRef = useRef(null);
  const stageRef = useRef(null);

  const introLineRefs = useRef([]);
  const statCardRefs = useRef([]);
  const solidDigitRefs = useRef([]);
  const shardRefs = useRef([[], []]);
  const plusRefs = useRef([]);
  const sheenRefs = useRef([]);
  const labelRefs = useRef([]);
  const ctaRef = useRef(null);

  const scrollProgressRef = useRef(0);
  const mouseRef = useRef({
    x: -1,
    y: -1,
    tx: -1,
    ty: -1,
    active: 0,
    rippleRadius: 0,
    rippleAlpha: 0,
    movedAt: 0,
  });

  const navigate = useNavigate();

  // Upgraded 6-layer flowing silk liquid wave canvas (soft blue, lavender & purple)
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = false;
    let isMobile = window.innerWidth <= 767;

    const resize = () => {
      isMobile = window.innerWidth <= 767;
      if (isMobile) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = section.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Multi-depth blue, lavender, orchid & soft violet silk ribbons
    const waves = [
      {
        baseY: 0.22,
        amp: 24,
        freq: 0.002,
        freq2: 0.0012,
        speed: 0.00034,
        phase: 0.4,
        rgbTop: "160, 196, 255",
        rgbMid: "208, 224, 255",
        alphaTop: 0.19,
        rgbStroke: "118, 162, 255",
        alphaStroke: 0.22,
        pull: 20,
        parallax: -30,
      },
      {
        baseY: 0.36,
        amp: 32,
        freq: 0.0017,
        freq2: 0.0011,
        speed: -0.00028,
        phase: 1.5,
        rgbTop: "184, 174, 255",
        rgbMid: "226, 220, 255",
        alphaTop: 0.18,
        rgbStroke: "148, 128, 252",
        alphaStroke: 0.2,
        pull: 26,
        parallax: -48,
      },
      {
        baseY: 0.51,
        amp: 38,
        freq: 0.0021,
        freq2: 0.0009,
        speed: 0.00024,
        phase: 2.8,
        rgbTop: "204, 168, 255",
        rgbMid: "238, 224, 255",
        alphaTop: 0.18,
        rgbStroke: "172, 126, 248",
        alphaStroke: 0.18,
        pull: 32,
        parallax: -64,
      },
      {
        baseY: 0.65,
        amp: 34,
        freq: 0.0025,
        freq2: 0.0014,
        speed: -0.00022,
        phase: 4.1,
        rgbTop: "162, 206, 255",
        rgbMid: "224, 236, 255",
        alphaTop: 0.16,
        rgbStroke: "116, 176, 255",
        alphaStroke: 0.17,
        pull: 28,
        parallax: -44,
      },
      {
        baseY: 0.78,
        amp: 28,
        freq: 0.0029,
        freq2: 0.0015,
        speed: 0.0002,
        phase: 5.2,
        rgbTop: "218, 178, 255",
        rgbMid: "242, 230, 255",
        alphaTop: 0.15,
        rgbStroke: "184, 134, 255",
        alphaStroke: 0.15,
        pull: 22,
        parallax: -30,
      },
      {
        baseY: 0.9,
        amp: 22,
        freq: 0.0033,
        freq2: 0.0017,
        speed: -0.00018,
        phase: 0.9,
        rgbTop: "172, 198, 255",
        rgbMid: "232, 236, 255",
        alphaTop: 0.14,
        rgbStroke: "136, 166, 255",
        alphaStroke: 0.14,
        pull: 16,
        parallax: -18,
      },
    ];

    const draw = (time) => {
      if (!isVisible || isMobile) {
        rafId = null;
        return;
      }

      const p = scrollProgressRef.current;
      const ampScale = 0.5 + p * 0.78;
      const alphaScale = 0.52 + p * 0.74;
      const parallaxFactor = (p - 0.5) * 1.25;

      const m = mouseRef.current;
      const allowMouse = window.innerWidth >= 1025;
      const idleMs = performance.now() - m.movedAt;
      const targetActive = allowMouse && idleMs < 1400 && m.tx >= 0 ? 1 : 0;
      m.active += (targetActive - m.active) * 0.045;
      if (m.tx >= 0) {
        m.x += (m.tx - m.x) * 0.07;
        m.y += (m.ty - m.y) * 0.07;
      }

      if (m.rippleAlpha > 0.005) {
        m.rippleRadius += 2.2;
        m.rippleAlpha *= 0.962;
      } else {
        m.rippleAlpha = 0;
      }

      ctx.clearRect(0, 0, width, height);

      const step = Math.max(24, Math.round(width / 46));
      const mx = m.x * width;
      const my = m.y * height;

      for (let w = 0; w < waves.length; w++) {
        const wave = waves[w];
        const y0 = wave.baseY * height + wave.parallax * parallaxFactor;
        const localAmp = wave.amp * ampScale;
        const topAlpha = Math.min(0.36, wave.alphaTop * alphaScale);
        const strokeAlpha = Math.min(0.34, wave.alphaStroke * alphaScale);

        const grad = ctx.createLinearGradient(0, y0 - localAmp * 2.1, 0, height);
        grad.addColorStop(0, `rgba(${wave.rgbTop}, ${topAlpha.toFixed(3)})`);
        grad.addColorStop(0.42, `rgba(${wave.rgbMid}, ${(topAlpha * 0.36).toFixed(3)})`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        const pts = [];
        for (let x = -step; x <= width + step; x += step) {
          const n1 = Math.sin(x * wave.freq + time * wave.speed + wave.phase + p * 1.9);
          const n2 = Math.cos(x * wave.freq2 - time * wave.speed * 0.8 + w * 0.7 - p * 1.1);
          let y = y0 + (n1 * 0.65 + n2 * 0.35) * localAmp;

          if (m.active > 0.01) {
            const dx = x - mx;
            const dy = y - my;
            const dist = Math.hypot(dx, dy);
            const influence = Math.exp(-(dist * dist) / (2 * 210 * 210));
            y += influence * m.active * wave.pull * Math.sin(dist * 0.012 - time * 0.002 + 1.2);
          }

          pts.push({ x, y });
        }

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const cx = (pts[i].x + pts[i + 1].x) * 0.5;
          const cy = (pts[i].y + pts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, cx, cy);
        }
        ctx.lineTo(width + step, height);
        ctx.lineTo(-step, height);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Delicate luminous rim along each wave crest
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const cx = (pts[i].x + pts[i + 1].x) * 0.5;
          const cy = (pts[i].y + pts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, cx, cy);
        }
        ctx.strokeStyle = `rgba(${wave.rgbStroke}, ${strokeAlpha.toFixed(3)})`;
        ctx.lineWidth = w % 2 === 0 ? 1.35 : 1.05;
        ctx.stroke();
      }

      if (m.rippleAlpha > 0.01 && m.x >= 0 && allowMouse) {
        const rg = ctx.createRadialGradient(
          mx,
          my,
          Math.max(2, m.rippleRadius * 0.35),
          mx,
          my,
          m.rippleRadius
        );
        rg.addColorStop(0, "rgba(139, 92, 246, 0)");
        rg.addColorStop(0.75, `rgba(124, 148, 255, ${(m.rippleAlpha * 0.14).toFixed(3)})`);
        rg.addColorStop(1, "rgba(139, 92, 246, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(mx, my, m.rippleRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !isMobile && !rafId) {
          resize();
          rafId = requestAnimationFrame(draw);
        }
      },
      { rootMargin: "220px 0px" }
    );
    observer.observe(section);

    const onResize = () => {
      resize();
      if (isVisible && !isMobile && !rafId) {
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", onResize);

    return () => {
      isVisible = false;
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const handleMouseMove = (e) => {
    if (window.innerWidth < 1025) return;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const m = mouseRef.current;
    if (m.x < 0) {
      m.x = nx;
      m.y = ny;
    }
    m.tx = nx;
    m.ty = ny;
    m.movedAt = performance.now();
    if (m.rippleAlpha < 0.22) {
      m.rippleRadius = 22;
      m.rippleAlpha = 0.6;
    }
  };

  // Single coordinated GSAP ScrollTrigger pinned timeline (desktop & tablet only)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    const restoreStaticState = () => {
      scrollProgressRef.current = 1;
      const flatShards = shardRefs.current.flat().filter(Boolean);
      const nodes = [
        bgGlowRef.current,
        progressBarRef.current,
        titleWrapRef.current,
        titleElRef.current,
        titleSubRef.current,
        ...introLineRefs.current,
        ...statCardRefs.current,
        ...solidDigitRefs.current,
        ...flatShards,
        ...plusRefs.current,
        ...sheenRefs.current,
        ...labelRefs.current,
        ctaRef.current,
      ].filter(Boolean);
      gsap.set(nodes, { clearProps: "all" });
    };

    const buildPinnedStory = (isTablet) => {
      const ctx = gsap.context(() => {
        const titleEl = titleElRef.current;
        const stageEl = stageRef.current;

        const getCenteredTitleMetrics = () => {
          if (!titleEl || !stageEl) return { dy: 200, startScale: 1.5 };
          const stageH = stageEl.clientHeight || window.innerHeight;
          const stageW = stageEl.clientWidth || window.innerWidth;
          const settledTop = titleEl.offsetTop;
          const settledH = titleEl.offsetHeight || 64;
          const parentTop = titleWrapRef.current ? titleWrapRef.current.offsetTop : 0;
          const settledCenterY = parentTop + settledTop + settledH / 2;
          const dy = Math.round(stageH * 0.5 - settledCenterY);

          const baseW = Math.max(120, titleEl.offsetWidth || 420);
          const maxScaleByW = (stageW * (isTablet ? 0.86 : 0.8)) / baseW;
          const targetStart = isTablet ? 1.85 : 2.35;
          const startScale = Math.max(1.2, Math.min(targetStart, maxScaleByW));
          return { dy, startScale };
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: isTablet ? "+=290%" : "+=360%",
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.75,
            refreshPriority: 5, // Strictly between Banner (10) and Services (1)
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress;
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              }
            },
            onRefresh: (self) => {
              scrollProgressRef.current = self.progress;
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              }
            },
          },
        });

        // STAGE 1: Hold large centered "ABOUT PCS" cleanly in center
        tl.fromTo(
          titleEl,
          {
            y: () => getCenteredTitleMetrics().dy,
            scale: () => getCenteredTitleMetrics().startScale,
            opacity: 1,
          },
          {
            y: () => getCenteredTitleMetrics().dy,
            scale: () => getCenteredTitleMetrics().startScale,
            opacity: 1,
            duration: 7,
            ease: "none",
          },
          0
        );

        // STAGE 2: Smoothly glide heading from center to top while scaling down
        tl.to(
          titleEl,
          {
            y: 0,
            scale: 1,
            duration: 16,
            ease: "power2.inOut",
          },
          7
        );

        // Background ambient blue/lavender/purple light awakens smoothly
        tl.fromTo(
          bgGlowRef.current,
          { opacity: 0.14, scale: 0.94 },
          { opacity: 1, scale: 1.07, duration: 56, ease: "none" },
          7
        );

        // Preserved About tag fades softly beneath settled heading
        tl.fromTo(
          titleSubRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 7, ease: "power2.out" },
          19
        );

        // STAGE 3: Original PCS introduction reveals line by line
        introLineRefs.current.filter(Boolean).forEach((lineEl, i) => {
          tl.fromTo(
            lineEl,
            { yPercent: 112, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 9, ease: "power2.out" },
            24 + i * 5.8
          );
        });

        // STAGE 4: Two large side-by-side statistics — 3D FRAGMENT REASSEMBLY
        TWO_STATS.forEach((stat, statIdx) => {
          const cardEl = statCardRefs.current[statIdx];
          const solidEl = solidDigitRefs.current[statIdx];
          const shards = (shardRefs.current[statIdx] || []).filter(Boolean);
          const plusEl = plusRefs.current[statIdx];
          const sheenEl = sheenRefs.current[statIdx];
          const labelEl = labelRefs.current[statIdx];
          const s0 = stat.startAt;
          const scatterMult = isTablet ? 0.65 : 1;

          // Card surface fades gently into view while fragments hover detached
          if (cardEl) {
            tl.fromTo(
              cardEl,
              { y: 26, opacity: 0 },
              { y: 0, opacity: 1, duration: 8, ease: "power2.out" },
              s0 - 4
            );
          }

          // Each 3D fragment glides from scattered depth pose into exact unified lock
          shards.forEach((shardEl, shardIdx) => {
            const pose = stat.offsets[shardIdx];
            tl.fromTo(
              shardEl,
              {
                x: pose.x * scatterMult,
                y: pose.y * scatterMult,
                z: pose.z * scatterMult,
                rotateX: pose.rx,
                rotateY: pose.ry,
                rotateZ: pose.rz,
                opacity: 0,
              },
              {
                x: 0,
                y: 0,
                z: 0,
                rotateX: 0,
                rotateY: 0,
                rotateZ: 0,
                opacity: 1,
                duration: 18,
                ease: "power3.out",
              },
              s0 + shardIdx * 0.7
            );
          });

          // Seamless solid digit locks in underneath at final convergence (zero anti-alias seams)
          if (solidEl) {
            tl.fromTo(
              solidEl,
              { opacity: 0 },
              { opacity: 1, duration: 5, ease: "power2.inOut" },
              s0 + 16
            );
          }

          // Soft specular light sweep across the freshly assembled digit
          if (sheenEl) {
            tl.fromTo(
              sheenEl,
              { xPercent: -130, opacity: 0 },
              { xPercent: 140, opacity: 0.72, duration: 10, ease: "power2.inOut" },
              s0 + 15
            );
            tl.to(sheenEl, { opacity: 0, duration: 3 }, s0 + 23);
          }

          // Plus symbol enters strictly AFTER the number is assembled
          if (plusEl) {
            tl.fromTo(
              plusEl,
              { scale: 0.35, x: -12, opacity: 0 },
              { scale: 1, x: 0, opacity: 1, duration: 6.5, ease: "power2.out" },
              s0 + 20.5
            );
          }

          // Fade shards slightly right after solid lock so final resting typography is pure & razor sharp
          if (shards.length > 0) {
            tl.to(
              shards,
              { opacity: 0, duration: 3.5, ease: "none" },
              s0 + 21
            );
          }

          // Corresponding label lifts subtly underneath
          if (labelEl) {
            tl.fromTo(
              labelEl,
              { y: 12, opacity: 0 },
              { y: 0, opacity: 1, duration: 7, ease: "power2.out" },
              s0 + 17
            );
          }
        });

        // STAGE 5: Both bottom CTAs glide smoothly in with guaranteed bottom clearance
        tl.fromTo(
          ctaRef.current,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 8, ease: "power2.out" },
          84
        );

        // STAGE 6: Calm settled hold before releasing smoothly into Services
        tl.to({}, { duration: 8 }, 92);
      }, section);

      ScrollTrigger.sort();

      return () => {
        ctx.revert();
        restoreStaticState();
      };
    };

    mm.add(
      "(min-width: 1025px) and (prefers-reduced-motion: no-preference)",
      () => buildPinnedStory(false)
    );

    mm.add(
      "(min-width: 768px) and (max-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => buildPinnedStory(true)
    );

    // Mobile & reduced motion: clean static vertical layout, zero fragment animations, zero pinning
    mm.add("(max-width: 767px), (prefers-reduced-motion: reduce)", () => {
      restoreStaticState();
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      className="about-section pcs-about-story"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
    >
      {/* Multi-layer evolving soft blue, lavender & purple wave environment */}
      <div className="pcs-about-base-bg" aria-hidden="true" />
      <div
        ref={bgGlowRef}
        className="pcs-about-scroll-glow"
        aria-hidden="true"
      />
      <div className="pcs-about-wave-css pcs-about-wave-css--one" aria-hidden="true" />
      <div className="pcs-about-wave-css pcs-about-wave-css--two" aria-hidden="true" />
      <div className="pcs-about-wave-css pcs-about-wave-css--three" aria-hidden="true" />
      <canvas ref={canvasRef} className="pcs-about-canvas" aria-hidden="true" />

      {/* Subtle atmospheric edge blends */}
      <div className="pcs-about-edge pcs-about-edge--top" aria-hidden="true" />
      <div className="pcs-about-edge pcs-about-edge--bottom" aria-hidden="true" />

      {/* Ultra-thin scroll progress hairline (desktop & tablet) */}
      <div className="pcs-about-progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="pcs-about-progress-fill" />
      </div>

      {/* Main pinned storytelling stage */}
      <div className="pcs-about-stage" ref={stageRef}>
        <div className="pcs-about-title-wrap" ref={titleWrapRef}>
          <h2 className="pcs-about-hero-title" ref={titleElRef}>
            ABOUT <span className="pcs-about-hero-title-accent">PCS</span>
          </h2>
          <div className="pcs-about-title-sub" ref={titleSubRef}>
            <CommonTopTag />
          </div>
        </div>

        <div className="pcs-about-story-content">
          {/* Original PCS About Statement */}
          <div className="pcs-about-block--intro">
            <p className="pcs-about-intro-text">
              {INTRO_LINES.map((segments, lineIdx) => (
                <span key={lineIdx} className="pcs-line-mask">
                  <span
                    className="pcs-line-inner"
                    ref={(el) => {
                      introLineRefs.current[lineIdx] = el;
                    }}
                  >
                    {segments.map((seg, segIdx) =>
                      seg.highlight ? (
                        <span key={segIdx} className="pcs-about-gradient-word">
                          {seg.text}
                        </span>
                      ) : (
                        <React.Fragment key={segIdx}>{seg.text}</React.Fragment>
                      )
                    )}
                  </span>
                </span>
              ))}
            </p>
          </div>

          {/* Two Side-by-Side Statistics with Scroll-Driven 3D Fragment Reassembly */}
          <div className="pcs-about-stats-duo">
            {TWO_STATS.map((stat, statIdx) => (
              <div
                key={stat.id}
                className="pcs-about-stat-card"
                ref={(el) => {
                  statCardRefs.current[statIdx] = el;
                }}
              >
                <div className="pcs-stat-reassemble-wrap" aria-label={`${stat.value}+`}>
                  {/* Seamless solid glyph + sheen layer */}
                  <span className="pcs-stat-digit-stage">
                    <span
                      className="pcs-stat-digit pcs-stat-digit--solid"
                      ref={(el) => {
                        solidDigitRefs.current[statIdx] = el;
                      }}
                    >
                      {stat.value}
                    </span>

                    {/* 6 precision-cut 3D converging shard fragments (desktop/tablet only) */}
                    {SHARD_POLYGONS.map((clip, shardIdx) => (
                      <span
                        key={shardIdx}
                        aria-hidden="true"
                        className="pcs-stat-digit pcs-stat-shard"
                        style={{ clipPath: clip, WebkitClipPath: clip }}
                        ref={(el) => {
                          if (!shardRefs.current[statIdx]) {
                            shardRefs.current[statIdx] = [];
                          }
                          shardRefs.current[statIdx][shardIdx] = el;
                        }}
                      >
                        {stat.value}
                      </span>
                    ))}

                    <span
                      aria-hidden="true"
                      className="pcs-stat-sheen"
                      ref={(el) => {
                        sheenRefs.current[statIdx] = el;
                      }}
                    />
                  </span>

                  {/* Plus symbol reveals strictly after the number locks together */}
                  <span
                    className="pcs-stat-plus"
                    ref={(el) => {
                      plusRefs.current[statIdx] = el;
                    }}
                  >
                    +
                  </span>
                </div>

                <div
                  className="stat-label pcs-about-stat-label"
                  ref={(el) => {
                    labelRefs.current[statIdx] = el;
                  }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Preserved Homepage About CTAs — comfortably visible with generous bottom margin */}
          <div className="cta-section pcs-about-cta" ref={ctaRef}>
            <button
              type="button"
              className="link pcs-about-more-link"
              onClick={() => navigate("/aboutbanner")}
            >
              Know More About Us
            </button>
            <button
              type="button"
              className="btn-primaryhome mobile-btn"
              onClick={() => navigate("/contact")}
            >
              <div className="icon-circle">
                <img alt="arrow" src={Arrow} />
              </div>
              Let’s Discuss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
