import React, { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./cta.css";

const LINE_1 = "LET'S WORK";
const LINE_2 = "TOGETHER!";

// Deterministic pseudo-random helper for stable organic character staggering
function pseudoRand(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function buildCharMeta(text, baseIndex) {
  return text.split("").map((ch, idx) => {
    const globalIdx = baseIndex + idx;
    const isSpace = ch === " ";
    // Alternating vertical directions with organic staggered timing
    const dir = (globalIdx % 2 === 0 ? 1 : -1) * (pseudoRand(globalIdx + 3) > 0.72 ? -1 : 1);
    const delay = (0.4 + globalIdx * 0.42 + pseudoRand(globalIdx + 11) * 1.1).toFixed(2);
    const dur = (6.6 + pseudoRand(globalIdx + 19) * 2.4).toFixed(2);
    return {
      key: `${globalIdx}-${isSpace ? "sp" : ch}`,
      ch,
      isSpace,
      dir,
      delay,
      dur,
    };
  });
}

function DownArrowIcon() {
  return (
    <span className="lusion-pill-arrow-mask" aria-hidden="true">
      <svg
        className="lusion-pill-arrow lusion-pill-arrow--primary"
        viewBox="0 0 14 14"
        width="13"
        height="13"
        fill="none"
      >
        <path
          d="M7 2v9.5M3 8l4 4 4-4"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        className="lusion-pill-arrow lusion-pill-arrow--clone"
        viewBox="0 0 14 14"
        width="13"
        height="13"
        fill="none"
      >
        <path
          d="M7 2v9.5M3 8l4 4 4-4"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function AnimatedLine({ chars, onHoverEnter }) {
  return (
    <span className="lusion-cta-line">
      {chars.map((item) =>
        item.isSpace ? (
          <span key={item.key} className="lusion-char-space" aria-hidden="true">
            &nbsp;
          </span>
        ) : (
          <span
            key={item.key}
            className="lusion-char-mask"
            style={{
              "--char-dir": item.dir,
              "--char-delay": `${item.delay}s`,
              "--char-dur": `${item.dur}s`,
            }}
            onMouseEnter={onHoverEnter}
          >
            <span className="lusion-char-track">
              <span className="lusion-char">{item.ch}</span>
              <span className="lusion-char lusion-char--clone" aria-hidden="true">
                {item.ch}
              </span>
            </span>
          </span>
        )
      )}
    </span>
  );
}

const CTASection = () => {
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);

  const line1Chars = useMemo(() => buildCharMeta(LINE_1, 0), []);
  const line2Chars = useMemo(() => buildCharMeta(LINE_2, LINE_1.length + 1), []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = true;
    let time = 0;
    let lastTs = performance.now();

    // Pointer physics state
    const pointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      vx: 0,
      vy: 0,
      speed: 0,
      active: false,
      idleFrames: 0,
    };

    // Expanding fluid wake ripples spawned on fast pointer sweeps
    const ripples = [];
    let lastRippleTime = 0;

    // Particle pool (typed arrays would be faster, plain objects stay ultra-readable and fast at <=2800)
    let particles = [];

    const createParticles = () => {
      const targetCount =
        width >= 1600
          ? 2900
          : width >= 1200
            ? 2350
            : width >= 900
              ? 1650
              : width >= 600
                ? 1050
                : 580;

      // Distribute on a jittered organic wave grid denser toward lower/middle horizon
      const cols = Math.round(Math.sqrt(targetCount * (width / Math.max(height * 0.78, 260))));
      const rows = Math.max(12, Math.round(targetCount / Math.max(cols, 1)));
      const cellW = width / Math.max(cols - 1, 1);
      const next = [];

      for (let r = 0; r < rows; r++) {
        // Normalized depth 0 (top crest) -> 1 (bottom foreground)
        const rn = r / Math.max(rows - 1, 1);
        // Slightly denser toward the lower wave foreground
        const curvedY = Math.pow(rn, 0.9);
        const baseY = height * 0.24 + curvedY * height * 0.8;

        for (let c = 0; c < cols; c++) {
          const cn = c / Math.max(cols - 1, 1);
          const seed = r * 197.3 + c * 31.7;
          const jx = (pseudoRand(seed) - 0.5) * cellW * 0.92;
          const jy = (pseudoRand(seed + 5.1) - 0.5) * (height / rows) * 0.85;

          const bx = cn * width + jx;
          // Natural arched horizon contour sweeping behind the typography
          const horizonLift =
            Math.sin(cn * Math.PI * 1.4 + 0.3) * height * 0.08 +
            Math.cos(cn * Math.PI * 2.6) * height * 0.04;
          const by = baseY + horizonLift * (1 - rn * 0.55) + jy;

          // Keep a slightly softer/sparser scatter near the top edge for clean sky-to-wave flow
          const topFade = Math.max(0, Math.min(1, (by - height * 0.14) / (height * 0.32)));
          if (topFade < 0.18 && pseudoRand(seed + 13.7) > 0.35) continue;

          // 0: square, 1: triangle, 2: cross (+), 3: diamond
          const shapeRoll = pseudoRand(seed + 29.4);
          const shape =
            shapeRoll < 0.42 ? 0 : shapeRoll < 0.68 ? 1 : shapeRoll < 0.88 ? 2 : 3;

          const size = (1.55 + pseudoRand(seed + 41.2) * 2.45) * (0.72 + rn * 0.52);
          const baseAlpha = (0.28 + pseudoRand(seed + 53.8) * 0.48) * (0.35 + topFade * 0.65);

          next.push({
            bx,
            by,
            cn,
            rn,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            size,
            shape,
            baseAlpha,
            phase: pseudoRand(seed + 71.1) * Math.PI * 2,
            rot: pseudoRand(seed + 83.3) * Math.PI,
            stiffness: 0.042 + pseudoRand(seed + 97.6) * 0.028,
            damping: 0.84 + pseudoRand(seed + 109.2) * 0.055,
          });
        }
      }

      particles = next;
    };

    const resize = () => {
      const rect = section.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const drawShape = (p, x, y, angle, size) => {
      ctx.save();
      ctx.translate(x, y);
      if (p.shape !== 2 || angle !== 0) {
        ctx.rotate(angle);
      }

      if (p.shape === 0) {
        // Tiny square
        ctx.fillRect(-size, -size, size * 2, size * 2);
      } else if (p.shape === 1) {
        // Small triangle
        const s = size * 1.38;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.92, s * 0.72);
        ctx.lineTo(-s * 0.92, s * 0.72);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 2) {
        // Crisp cross (+)
        const arm = size * 1.35;
        const thick = Math.max(1, size * 0.36);
        ctx.fillRect(-arm, -thick * 0.5, arm * 2, thick);
        ctx.fillRect(-thick * 0.5, -arm, thick, arm * 2);
      } else {
        // Small hollow/geometric diamond
        const s = size * 1.28;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s, 0);
        ctx.closePath();
        ctx.stroke();
      }

      ctx.restore();
    };

    const renderFrame = (dt, animate) => {
      ctx.clearRect(0, 0, width, height);

      if (animate) {
        time += dt;
        pointer.idleFrames += 1;
        // Decay pointer velocity smoothly when cursor stops
        pointer.vx *= 0.88;
        pointer.vy *= 0.88;
        pointer.speed = Math.hypot(pointer.vx, pointer.vy);
        if (pointer.idleFrames > 10 && pointer.speed < 0.35) {
          pointer.active = false;
        }
      }

      // Advance fluid ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.age += dt;
        rp.radius += rp.speed * dt;
        if (rp.age >= rp.life) {
          ripples.splice(i, 1);
        }
      }

      const baseRadius = width >= 1024 ? 175 : width >= 640 ? 132 : 98;
      const dynamicRadius = baseRadius + Math.min(110, pointer.speed * 1.65);
      const radiusSq = dynamicRadius * dynamicRadius;
      const speedBoost = Math.min(3.0, 0.75 + pointer.speed * 0.055);

      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 1;

      const t1 = time * 0.85;
      const t2 = time * 0.55;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Multi-octave organic noise-like resting wave
        const waveX = Math.sin(p.rn * 5.2 + t2 + p.phase * 0.35) * 9;
        const waveY =
          Math.sin(p.cn * 7.4 + t1 + p.rn * 2.8) * (15 + p.rn * 11) +
          Math.cos(p.cn * 4.1 - t2 * 1.25 + p.rn * 4.2) * (10 + p.rn * 7);

        const homeX = p.bx + waveX;
        const homeY = p.by + waveY;

        if (animate) {
          // 1. Directional mouse scatter + velocity wake
          if (pointer.active || pointer.speed > 0.25) {
            const dx = homeX + p.ox - pointer.x;
            const dy = homeY + p.oy - pointer.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < radiusSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const falloff = 1 - dist / dynamicRadius;
              const force = falloff * falloff;

              // Radial repulsion pushes particles away from cursor
              const nx = dx / dist;
              const ny = dy / dist;
              const repel = force * 7.8 * speedBoost;
              p.vx += nx * repel;
              p.vy += ny * repel;

              // Directional velocity push carries particles along cursor swipe vector
              p.vx += pointer.vx * force * 0.34;
              p.vy += pointer.vy * force * 0.34;
            }
          }

          // 2. Expanding organic fluid wake ripples
          for (let j = 0; j < ripples.length; j++) {
            const rp = ripples[j];
            const dx = homeX + p.ox - rp.x;
            const dy = homeY + p.oy - rp.y;
            const dist = Math.hypot(dx, dy);
            const band = 56;
            const diff = Math.abs(dist - rp.radius);
            if (diff < band && dist > 1) {
              const fade = (1 - rp.age / rp.life) * (1 - diff / band);
              const wavePush = fade * rp.strength;
              p.vx += (dx / dist) * wavePush + rp.vx * fade * 0.08;
              p.vy += (dy / dist) * wavePush + rp.vy * fade * 0.08;
            }
          }

          // 3. Spring-damper physics smoothly restores particle to its wave position
          p.vx += -p.ox * p.stiffness;
          p.vy += -p.oy * p.stiffness;
          p.vx *= p.damping;
          p.vy *= p.damping;
          p.ox += p.vx;
          p.oy += p.vy;

          // Clamp extreme displacement so particles stay visually cohesive
          const disp = Math.hypot(p.ox, p.oy);
          if (disp > 220) {
            const clamp = 220 / disp;
            p.ox *= clamp;
            p.oy *= clamp;
          }
        }

        const drawX = homeX + p.ox;
        const drawY = homeY + p.oy;
        const dispMag = Math.hypot(p.ox, p.oy);
        const energy = Math.min(1, dispMag / 52);

        // Brighten & gently enlarge displaced wave crests
        const alpha = Math.min(0.98, p.baseAlpha + energy * 0.45);
        if (alpha < 0.05) continue;

        const size = p.size * (1 + energy * 0.42);
        const angle = p.rot + Math.sin(t2 + p.phase) * 0.25 + p.vx * 0.06;

        ctx.globalAlpha = alpha;
        drawShape(p, drawX, drawY, angle, size);
      }

      ctx.globalAlpha = 1;
    };

    const tick = (now) => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      renderFrame(dt, true);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReduced || rafId !== null || !isVisible) return;
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const updatePointer = (clientX, clientY) => {
      const rect = section.getBoundingClientRect();
      const nx = clientX - rect.left;
      const ny = clientY - rect.top;

      if (pointer.prevX > -5000) {
        const dvx = nx - pointer.prevX;
        const dvy = ny - pointer.prevY;
        pointer.vx = pointer.vx * 0.45 + dvx * 0.55;
        pointer.vy = pointer.vy * 0.45 + dvy * 0.55;
      } else {
        pointer.vx = 0;
        pointer.vy = 0;
      }

      pointer.prevX = nx;
      pointer.prevY = ny;
      pointer.x = nx;
      pointer.y = ny;
      pointer.speed = Math.hypot(pointer.vx, pointer.vy);
      pointer.active = true;
      pointer.idleFrames = 0;

      // Spawn a subtle fluid wake ripple on energetic movement
      const now = performance.now();
      if (pointer.speed > 7.5 && now - lastRippleTime > 75 && ripples.length < 7) {
        lastRippleTime = now;
        ripples.push({
          x: nx,
          y: ny,
          vx: pointer.vx,
          vy: pointer.vy,
          radius: 18,
          speed: 240 + Math.min(260, pointer.speed * 7),
          age: 0,
          life: 1.05,
          strength: Math.min(2.6, 0.75 + pointer.speed * 0.055),
        });
      }
    };

    const handlePointerMove = (e) => {
      const rect = section.getBoundingClientRect();
      if (
        e.clientY < rect.top - 40 ||
        e.clientY > rect.bottom + 40 ||
        e.clientX < rect.left - 40 ||
        e.clientX > rect.right + 40
      ) {
        handlePointerLeave();
        return;
      }
      if (!isVisible) {
        isVisible = true;
        startLoop();
      }
      updatePointer(e.clientX, e.clientY);
    };

    const handleTouchMove = (e) => {
      if (!e.touches || e.touches.length === 0) return;
      updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.prevX = -9999;
      pointer.prevY = -9999;
    };

    let resizeTimer = null;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        renderFrame(0, false);
        if (!prefersReduced && isVisible) startLoop();
      }, 120);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) {
          startLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.01 }
    );

    resize();
    renderFrame(0, false);
    if (!prefersReduced) {
      observer.observe(section);
      startLoop();
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    section.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    section.addEventListener("touchmove", handleTouchMove, { passive: true });
    section.addEventListener("touchend", handlePointerLeave, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      observer.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      section.removeEventListener("pointerleave", handlePointerLeave);
      section.removeEventListener("touchmove", handleTouchMove);
      section.removeEventListener("touchend", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleHeadingClick = () => {
    navigate("/contact", { state: { mode: "work" } });
  };

  const handleContinueScroll = () => {
    const footer = document.querySelector("footer");
    if (footer) {
      footer.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      className="lusion-cta-section"
      id="lets-work-together"
      aria-label="Let's work together"
    >
      {/* Interactive geometric particle wave canvas (behind typography) */}
      <canvas
        ref={canvasRef}
        className="lusion-cta-canvas"
        aria-hidden="true"
      />

      {/* Subtle atmospheric radial glow for depth and text contrast */}
      <div className="lusion-cta-vignette" aria-hidden="true" />

      {/* Center Typography Stage */}
      <div className="lusion-cta-content">
        <p className="lusion-cta-eyebrow">
          IS YOUR BIG IDEA READY TO GO WILD?
        </p>

        <h2
          className="lusion-cta-heading"
          aria-label="Let's work together!"
          onClick={handleHeadingClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleHeadingClick();
            }
          }}
          role="link"
          tabIndex={0}
        >
          <AnimatedLine chars={line1Chars} />
          <AnimatedLine chars={line2Chars} />
        </h2>
      </div>

      {/* Bottom Center Continue-to-Scroll Pill */}
      <button
        type="button"
        className="lusion-cta-scroll-pill"
        onClick={handleContinueScroll}
        aria-label="Continue to scroll"
      >
        <DownArrowIcon />
        <span className="lusion-cta-pill-text">CONTINUE TO SCROLL</span>
        <DownArrowIcon />
      </button>
    </section>
  );
};

export default CTASection;
