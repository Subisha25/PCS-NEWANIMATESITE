import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Compass, Palette, Code2, TrendingUp, Check } from "lucide-react";
import "./workprocess.css";

import tagicon from "../assets/allheadingicon/ourWorkicon.webp";
import CommonTopTag from "../common/toptag";

gsap.registerPlugin(ScrollTrigger);

const PCS_EMBLEM_SRC = "/images/sp_logo_nobg.png";

const STEPS = [
  {
    id: 1,
    num: "01",
    phase: "DISCOVER",
    Icon: Compass,
    title: "Discover & Strategize",
    items: [
      "Business Requirements Analysis",
      "Technology Planning",
      "Product Strategy",
      "Solution Architecture",
    ],
    accent: "56, 189, 248",
    accentHex: "#38bdf8",
  },
  {
    id: 2,
    num: "02",
    phase: "DESIGN",
    Icon: Palette,
    title: "Design & Experience",
    items: [
      "UI/UX Design",
      "Web Design",
      "Mobile App Design",
      "User Experience",
    ],
    accent: "129, 140, 248",
    accentHex: "#818cf8",
  },
  {
    id: 3,
    num: "03",
    phase: "DEVELOP",
    Icon: Code2,
    title: "Develop & Launch",
    items: [
      "Web Application Development",
      "Mobile App Development",
      "Custom Software Development",
      "API & Database Integration",
    ],
    accent: "167, 139, 250",
    accentHex: "#a78bfa",
  },
  {
    id: 4,
    num: "04",
    phase: "OPTIMIZE",
    Icon: TrendingUp,
    title: "Optimize & Grow",
    items: [
      "Quality Assurance",
      "Performance Optimization",
      "Maintenance & Support",
      "Continuous Improvement",
    ],
    accent: "192, 132, 252",
    accentHex: "#c084fc",
  },
];

// Intricate violet-and-blue technical blueprint artwork for each card's backside
function CardBackArtwork({ num, phase, uid }) {
  const gridId = `wpGrid-${uid}`;
  const glowId = `wpGlow-${uid}`;

  return (
    <svg
      className="wp-back-svg"
      viewBox="0 0 280 440"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={gridId}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 16 0 L 0 0 0 16"
            fill="none"
            stroke="rgba(165, 180, 252, 0.11)"
            strokeWidth="0.6"
          />
        </pattern>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(139, 92, 246, 0.48)" />
          <stop offset="55%" stopColor="rgba(56, 189, 248, 0.16)" />
          <stop offset="100%" stopColor="rgba(15, 23, 82, 0)" />
        </radialGradient>
      </defs>

      {/* Subtle micro technical grid field */}
      <rect x="18" y="18" width="244" height="404" rx="12" fill={`url(#${gridId})`} />

      {/* Soft center ambient core glow behind static PCS logo */}
      <circle cx="140" cy="220" r="106" fill={`url(#${glowId})`} />

      {/* Multi-layered precision outer card frames */}
      <rect
        x="8"
        y="8"
        width="264"
        height="424"
        rx="16"
        stroke="rgba(167, 139, 250, 0.56)"
        strokeWidth="1.2"
      />
      <rect
        x="15"
        y="15"
        width="250"
        height="410"
        rx="12"
        stroke="rgba(96, 165, 250, 0.34)"
        strokeWidth="0.9"
      />
      <rect
        x="23"
        y="23"
        width="234"
        height="394"
        rx="9"
        stroke="rgba(196, 181, 253, 0.25)"
        strokeWidth="0.8"
        strokeDasharray="4 4"
      />

      {/* Corner precision L-brackets */}
      <g stroke="rgba(196, 181, 253, 0.85)" strokeWidth="1.8" strokeLinecap="square">
        <path d="M16 44 V18 H42" />
        <path d="M238 18 H264 V44" />
        <path d="M264 396 V422 H238" />
        <path d="M42 422 H16 V396" />
      </g>

      {/* Symmetrical circuit-board trace bundles — TOP */}
      <g stroke="rgba(125, 211, 252, 0.42)" strokeWidth="1" fill="none">
        <path d="M140 23 V96" />
        <path d="M98 23 V58 L120 80 V120" />
        <path d="M182 23 V58 L160 80 V120" />
        <path d="M62 23 V74 L92 104" />
        <path d="M218 23 V74 L188 104" />
        <path d="M36 90 H66 L86 110" />
        <path d="M244 90 H214 L194 110" />
      </g>
      <g fill="rgba(125, 211, 252, 0.85)">
        <circle cx="98" cy="58" r="2.1" />
        <circle cx="182" cy="58" r="2.1" />
        <circle cx="62" cy="74" r="2" />
        <circle cx="218" cy="74" r="2" />
        <circle cx="36" cy="90" r="2" />
        <circle cx="244" cy="90" r="2" />
        <circle cx="140" cy="96" r="2.6" />
      </g>

      {/* Symmetrical circuit-board trace bundles — BOTTOM */}
      <g stroke="rgba(167, 139, 250, 0.46)" strokeWidth="1" fill="none">
        <path d="M140 417 V344" />
        <path d="M98 417 V382 L120 360 V320" />
        <path d="M182 417 V382 L160 360 V320" />
        <path d="M62 417 V366 L92 336" />
        <path d="M218 417 V366 L188 336" />
        <path d="M36 350 H66 L86 330" />
        <path d="M244 350 H214 L194 330" />
      </g>
      <g fill="rgba(196, 181, 253, 0.85)">
        <circle cx="98" cy="382" r="2.1" />
        <circle cx="182" cy="382" r="2.1" />
        <circle cx="62" cy="366" r="2" />
        <circle cx="218" cy="366" r="2" />
        <circle cx="36" cy="350" r="2" />
        <circle cx="244" cy="350" r="2" />
        <circle cx="140" cy="344" r="2.6" />
      </g>

      {/* Side hairline technical rails */}
      <g stroke="rgba(129, 140, 248, 0.28)" strokeWidth="0.9">
        <path d="M23 220 H60 M220 220 H257" />
        <path d="M32 140 V300 M248 140 V300" strokeDasharray="3 5" />
      </g>

      {/* Symmetrical nested diamond & hexagon geometry */}
      <polygon
        points="140,48 242,220 140,392 38,220"
        stroke="rgba(167, 139, 250, 0.34)"
        strokeWidth="1"
      />
      <polygon
        points="140,86 218,220 140,354 62,220"
        stroke="rgba(56, 189, 248, 0.28)"
        strokeWidth="0.9"
      />
      <polygon
        points="140,126 221,173 221,267 140,314 59,267 59,173"
        stroke="rgba(196, 181, 253, 0.34)"
        strokeWidth="0.9"
      />

      {/* Multiple static concentric rings framing the PCS emblem */}
      <circle cx="140" cy="220" r="88" stroke="rgba(129, 140, 248, 0.3)" strokeWidth="0.9" strokeDasharray="2 5" />
      <circle cx="140" cy="220" r="76" stroke="rgba(167, 139, 250, 0.48)" strokeWidth="1.2" />
      <circle cx="140" cy="220" r="64" stroke="rgba(56, 189, 248, 0.42)" strokeWidth="1" strokeDasharray="10 6" />
      <circle cx="140" cy="220" r="54" stroke="rgba(224, 231, 255, 0.45)" strokeWidth="1.2" />

      {/* 4 crisp cardinal tick marks on outer ring */}
      <g stroke="rgba(125, 211, 252, 0.85)" strokeWidth="1.6">
        <line x1="140" y1="126" x2="140" y2="138" />
        <line x1="140" y1="302" x2="140" y2="314" />
        <line x1="46" y1="220" x2="58" y2="220" />
        <line x1="222" y1="220" x2="234" y2="220" />
      </g>

      {/* Corner crosshairs & metadata labels */}
      <g stroke="rgba(125, 211, 252, 0.65)" strokeWidth="1">
        <path d="M40 50h8M44 46v8" />
        <path d="M232 50h8M236 46v8" />
        <path d="M40 390h8M44 386v8" />
        <path d="M232 390h8M236 386v8" />
      </g>

      <text
        x="34"
        y="37"
        fill="rgba(224, 231, 255, 0.82)"
        fontSize="10"
        fontWeight="700"
        letterSpacing="2"
      >
        {num}
      </text>
      <text
        x="246"
        y="37"
        fill="rgba(165, 180, 252, 0.72)"
        fontSize="8.5"
        fontWeight="600"
        letterSpacing="1.8"
        textAnchor="end"
      >
        {phase}
      </text>
      <text
        x="34"
        y="409"
        fill="rgba(165, 180, 252, 0.66)"
        fontSize="8.5"
        fontWeight="600"
        letterSpacing="1.8"
      >
        PCS TECH
      </text>
      <text
        x="246"
        y="409"
        fill="rgba(224, 231, 255, 0.82)"
        fontSize="10"
        fontWeight="700"
        letterSpacing="2"
        textAnchor="end"
      >
        {num}
      </text>
    </svg>
  );
}

export default function WorkProcess() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  const tagRef = useRef(null);
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const deckWrapRef = useRef(null);
  const cardSlotRefs = useRef([]);
  const cardFlipRefs = useRef([]);
  const hudWrapRef = useRef(null);
  const hudFillRef = useRef(null);

  // Continuous independent top-to-bottom geometric particles & technical light lines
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

    const hash = (n) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
      return s - Math.floor(s);
    };

    const items = Array.from({ length: 68 }, (_, i) => ({
      x: hash(i * 1.13),
      y: hash(i * 2.71),
      speed: 0.00024 + hash(i * 3.37) * 0.00068,
      size: 2 + hash(i * 5.09) * 5,
      kind:
        i % 6 === 0
          ? "trail"
          : i % 5 === 0
          ? "cross"
          : i % 4 === 0
          ? "diamond"
          : i % 3 === 0
          ? "line"
          : "dot",
      alpha: 0.14 + hash(i * 7.19) * 0.3,
      hue:
        i % 3 === 0
          ? "167, 139, 250"
          : i % 3 === 1
          ? "56, 189, 248"
          : "224, 231, 255",
    }));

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

    const draw = () => {
      if (!isVisible || isMobile) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural vertical guide lines
      ctx.strokeStyle = "rgba(129, 140, 248, 0.065)";
      ctx.lineWidth = 1;
      const colCount = Math.max(7, Math.round(width / 155));
      for (let c = 1; c < colCount; c++) {
        const cx = (c / colCount) * width;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, height);
        ctx.stroke();
      }

      // Subtle horizontal blueprint datum rules
      ctx.strokeStyle = "rgba(96, 165, 250, 0.045)";
      const rowCount = 4;
      for (let r = 1; r <= rowCount; r++) {
        const ry = (r / (rowCount + 1)) * height;
        ctx.beginPath();
        ctx.moveTo(0, ry);
        ctx.lineTo(width, ry);
        ctx.stroke();
      }

      // Continuous top-to-bottom flowing particles, diamonds, crosses & light trails
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        it.y = (it.y + it.speed) % 1.12;
        const px = it.x * width;
        const py = (it.y - 0.06) * height;
        const color = `rgba(${it.hue}, ${it.alpha.toFixed(3)})`;

        if (it.kind === "dot") {
          ctx.beginPath();
          ctx.arc(px, py, it.size * 0.42, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        } else if (it.kind === "diamond") {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(Math.PI * 0.25);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.strokeRect(-it.size * 0.5, -it.size * 0.5, it.size, it.size);
          ctx.restore();
        } else if (it.kind === "cross") {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          const r = it.size * 0.65;
          ctx.beginPath();
          ctx.moveTo(px - r, py);
          ctx.lineTo(px + r, py);
          ctx.moveTo(px, py - r);
          ctx.lineTo(px, py + r);
          ctx.stroke();
        } else if (it.kind === "trail") {
          const len = it.size * 12;
          const grad = ctx.createLinearGradient(px, py - len, px, py);
          grad.addColorStop(0, `rgba(${it.hue}, 0)`);
          grad.addColorStop(1, `rgba(${it.hue}, ${(it.alpha * 1.15).toFixed(3)})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(px, py - len);
          ctx.lineTo(px, py);
          ctx.stroke();
        } else {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py - it.size * 2.2);
          ctx.lineTo(px, py + it.size * 2.2);
          ctx.stroke();
        }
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

  // Scroll-controlled pinned Lusion-inspired choreography
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    const clearAll = () => {
      const nodes = [
        tagRef.current,
        line1Ref.current,
        line2Ref.current,
        deckWrapRef.current,
        hudWrapRef.current,
        hudFillRef.current,
        ...cardSlotRefs.current,
        ...cardFlipRefs.current,
      ].filter(Boolean);
      gsap.set(nodes, { clearProps: "all" });
    };

    const buildPinnedSequence = (mode) => {
      const isTwoByTwo = mode === "tablet-grid";

      const ctx = gsap.context(() => {
        // Compute card sizes & exact safe vertical placement strictly BELOW the compact centered upper heading band
        const computeLayout = () => {
          const stage = stageRef.current;
          const sW = stage?.clientWidth || window.innerWidth;
          const sH = stage?.clientHeight || window.innerHeight;
          const isShort = sH <= 760;

          // Measure ACTUAL rendered heading bottom inside stage (immune to font/viewport differences)
          const tagEl = tagRef.current;
          const l1El = line1Ref.current;
          const l2El = line2Ref.current;
          const naturalHeaderH =
            (tagEl?.offsetHeight || 34) +
            (l1El?.offsetHeight || 42) +
            (l2El?.offsetHeight || 48) +
            26;
          const headerPadTop = isTwoByTwo ? 94 : isShort ? 92 : 104;
          const headerBottom = headerPadTop + naturalHeaderH;
          const gapBelowHeading = isTwoByTwo ? 20 : isShort ? 16 : 24;
          const hudReserveBottom = isTwoByTwo ? 58 : isShort ? 48 : 60;

          const availTop = Math.max(isTwoByTwo ? 206 : isShort ? 208 : 248, headerBottom + gapBelowHeading);
          const availBottom = sH - hudReserveBottom;
          const availH = Math.max(240, availBottom - availTop);

          if (isTwoByTwo) {
            // Slimmer, taller 2x2 portrait cards centered cleanly on tablet
            const cW = Math.min(234, Math.max(200, Math.floor((sW - 140) / 2)));
            const rowGap = 20;
            const cH = Math.min(372, Math.max(280, Math.floor((availH - rowGap - 14) / 2)));
            const gx = cW * 0.5 + 14;
            const gy = cH * 0.5 + rowGap * 0.5;
            const bandCenterY = availTop + availH * 0.5;
            return {
              sW,
              sH,
              cW,
              cH,
              availTop,
              deckCenterY: bandCenterY,
              deckOffsetY: bandCenterY - sH * 0.5,
              targets: [
                { x: -gx, y: -gy },
                { x: gx, y: -gy },
                { x: -gx, y: gy },
                { x: gx, y: gy },
              ],
            };
          }

          // Desktop & laptop: tall, slim portrait cards (~17% narrower, ~20% taller, centered with consistent spacing)
          const gap = Math.min(28, Math.max(18, Math.round(sW * 0.019)));
          const maxRowW = Math.min(1070, sW - 120);
          const rawCW = Math.floor((maxRowW - gap * 3) / 4);
          const cW = Math.max(206, Math.min(246, rawCW));
          const idealH = isShort ? Math.round(cW * 1.72) : Math.round(cW * 2.22);
          // Leave 16px top/bottom margin inside safe band for the gentle -12px floating wave
          const cH = Math.max(330, Math.min(idealH, Math.floor(availH - 20)));
          const step = cW + gap;
          const bandCenterY = availTop + availH * 0.5;

          return {
            sW,
            sH,
            cW,
            cH,
            availTop,
            deckCenterY: bandCenterY,
            deckOffsetY: bandCenterY - sH * 0.5,
            targets: [
              { x: -1.5 * step, y: 0 },
              { x: -0.5 * step, y: 0 },
              { x: 0.5 * step, y: 0 },
              { x: 1.5 * step, y: 0 },
            ],
          };
        };

        const applyCardDims = () => {
          const d = computeLayout();
          cardSlotRefs.current.forEach((slot) => {
            if (!slot) return;
            slot.style.width = `${d.cW}px`;
            slot.style.height = `${d.cH}px`;
          });
          if (deckWrapRef.current) {
            deckWrapRef.current.style.transform = `translate3d(0, ${d.deckOffsetY.toFixed(1)}px, 0)`;
          }
          return d;
        };

        applyCardDims();

        const tl = gsap.timeline({
          onUpdate: () => {
            const deck = deckWrapRef.current;
            if (!deck) return;
            // Activate gentle staggered floating wave ONLY after all 4 flips complete (~t = 80/100)
            const shouldFloat = tl.progress() >= 0.8;
            if (deck.classList.contains("wp-cards-floating") !== shouldFloat) {
              deck.classList.toggle("wp-cards-floating", shouldFloat);
            }
          },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: isTwoByTwo ? "+=440%" : "+=500%",
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.55,
            refreshPriority: -1, // Strictly after Hero (10) -> About (5) -> Services (1) -> Our Projects (0)
            invalidateOnRefresh: true,
            onRefresh: () => {
              applyCardDims();
              const deck = deckWrapRef.current;
              if (deck) {
                deck.classList.toggle("wp-cards-floating", tl.progress() >= 0.8);
              }
            },
          },
        });

        // Subtle bottom scroll progress hairline
        tl.fromTo(
          hudWrapRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 7, ease: "power2.out" },
          14
        );
        tl.fromTo(
          hudFillRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 86, ease: "none" },
          8
        );

        // ===== STAGE 1 (0 -> 24): Compact centered upper heading — subtle polish, ZERO overlap =====
        tl.fromTo(
          tagRef.current,
          { opacity: 1, y: 0 },
          { opacity: 0.88, y: -4, duration: 16, ease: "power2.out" },
          4
        );

        tl.fromTo(
          line1Ref.current,
          { y: 0, opacity: 1 },
          { y: -4, opacity: 0.96, duration: 18, ease: "power2.out" },
          4
        );

        tl.fromTo(
          line2Ref.current,
          { y: 0, opacity: 1 },
          { y: -4, opacity: 1, duration: 18, ease: "power2.out" },
          6
        );

        // ===== STAGE 2 (0 -> 30): Fanned card deck rises strictly INSIDE the lower card zone =====
        const initOffsets = [
          { x: -34, y: 16, r: -8, s: 0.78 },
          { x: -12, y: 8, r: -3, s: 0.81 },
          { x: 12, y: 4, r: 3, s: 0.84 },
          { x: 34, y: 12, r: 8, s: 0.87 },
        ];

        STEPS.forEach((_, idx) => {
          const slot = cardSlotRefs.current[idx];
          const flip = cardFlipRefs.current[idx];
          if (!slot || !flip) return;

          const st = initOffsets[idx];
          tl.fromTo(
            slot,
            {
              x: st.x,
              y: st.y + 42,
              rotation: st.r,
              scale: st.s * 0.94,
              opacity: 0.96,
              zIndex: 10 + idx,
            },
            {
              x: st.x,
              y: st.y,
              rotation: st.r,
              scale: st.s,
              opacity: 1,
              duration: 10,
              ease: "power2.out",
            },
            0
          );

          // Fan out smoothly and SETTLE completely motionless (x, y, rotation: 0, scale: 1)
          tl.to(
            slot,
            {
              x: () => computeLayout().targets[idx].x,
              y: () => computeLayout().targets[idx].y,
              rotation: 0,
              scale: 1,
              duration: 16,
              ease: "power3.out",
            },
            13 + idx * 1.2
          );

          gsap.set(flip, { rotateY: 0, z: 0 });
        });

        // ===== STAGE 3 (32 -> 80): Crisp sequential 3D Y-axis flips (Card 1 -> 2 -> 3 -> 4) =====
        // Cards remain rock-solid in their settled (x, y) slots throughout!
        const flipStarts = [32, 44, 56, 68];
        const flipDur = 11.5;

        STEPS.forEach((_, idx) => {
          const flip = cardFlipRefs.current[idx];
          const slot = cardSlotRefs.current[idx];
          if (!flip || !slot) return;

          tl.to(
            slot,
            { zIndex: 30 + idx, duration: 0.2 },
            flipStarts[idx]
          );

          tl.to(
            flip,
            {
              rotateY: 180,
              duration: flipDur,
              ease: "power2.inOut",
            },
            flipStarts[idx]
          );

          // Subtle Z-depth lift strictly during the flip arc, returning cleanly to z = 0
          tl.to(
            flip,
            {
              z: 34,
              duration: flipDur * 0.5,
              ease: "power1.out",
            },
            flipStarts[idx]
          );
          tl.to(
            flip,
            {
              z: 0,
              duration: flipDur * 0.5,
              ease: "power1.in",
            },
            flipStarts[idx] + flipDur * 0.5
          );
        });

        // ===== STAGE 4 (82 -> 100): Clean settled hold — NO floating, NO drifting, NO wobbling! =====
        tl.to(
          hudWrapRef.current,
          { opacity: 0, duration: 6, ease: "power1.out" },
          92
        );
      }, section);

      ScrollTrigger.sort();

      const onResize = () => {
        if (sectionRef.current) ScrollTrigger.refresh();
      };
      window.addEventListener("resize", onResize);

      return () => {
        window.removeEventListener("resize", onResize);
        deckWrapRef.current?.classList.remove("wp-cards-floating");
        ctx.revert();
        clearAll();
      };
    };

    mm.add(
      "(min-width: 961px) and (prefers-reduced-motion: no-preference)",
      () => buildPinnedSequence("desktop")
    );

    mm.add(
      "(min-width: 768px) and (max-width: 960px) and (prefers-reduced-motion: no-preference)",
      () => buildPinnedSequence("tablet-grid")
    );

    mm.add("(max-width: 767px), (prefers-reduced-motion: reduce)", () => {
      clearAll();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="work-process"
      className="wp-section"
      aria-label="Our Work Process"
    >
      <div ref={stageRef} className="wp-stage">
        {/* Deep blue / violet technical environment */}
        <div className="wp-bg-gradient" aria-hidden="true" />
        <svg
          className="wp-bg-arcs"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <path
            d="M -120 770 C 320 630, 740 830, 1560 400"
            stroke="rgba(224,231,255,0.16)"
            strokeWidth="2"
          />
          <path
            d="M -80 175 C 480 40, 960 310, 1560 115"
            stroke="rgba(167,139,250,0.15)"
            strokeWidth="1.4"
          />
        </svg>
        <canvas ref={canvasRef} className="wp-bg-canvas" aria-hidden="true" />

        {/* Dedicated Heading Choreography Layer */}
        <div className="wp-header-layer">
          <div ref={tagRef} className="wp-top-tag">
            <CommonTopTag text="Our Works Process" icon={tagicon} />
          </div>

          <h2 className="wp-heading">
            <span ref={line1Ref} className="wp-heading-line wp-heading-line--1">
              From idea to impact, our process makes it
            </span>
            <span ref={line2Ref} className="wp-heading-line wp-heading-line--2">
              easy, exciting, and{" "}
              <em className="wp-heading-accent">effective!</em>
            </span>
          </h2>
        </div>

        {/* 4 Tall Portrait 3D Flip Cards */}
        <div ref={deckWrapRef} className="wp-deck-stage">
          {STEPS.map((step, idx) => {
            const StepIcon = step.Icon;
            return (
              <div
                key={step.id}
                ref={(el) => {
                  cardSlotRefs.current[idx] = el;
                }}
                className="wp-card-slot"
                style={{
                  "--wp-accent": step.accent,
                  "--wp-accent-hex": step.accentHex,
                }}
              >
                <div className="wp-card-float">
                  <div
                    ref={(el) => {
                      cardFlipRefs.current[idx] = el;
                    }}
                    className="wp-card-flipper"
                  >
                    {/* BACK SIDE: Rich violet blueprint artwork + STATIC PCS logo */}
                    <div className="wp-card-face wp-card-face--back">
                      <CardBackArtwork
                        num={step.num}
                        phase={step.phase}
                        uid={step.id}
                      />

                      {/* Strictly STATIC central PCS logo housing */}
                      <div className="wp-back-emblem-wrap">
                        <div className="wp-back-halo" aria-hidden="true" />
                        <div className="wp-back-ring" aria-hidden="true" />
                        <img
                          src={PCS_EMBLEM_SRC}
                          alt="PCS Software Solutions"
                          className="wp-back-logo"
                          decoding="async"
                        />
                      </div>
                    </div>

                    {/* FRONT SIDE: PCS software process deliverables */}
                    <div className="wp-card-face wp-card-face--front">
                      <div className="wp-front-top">
                        <div className="wp-front-icon">
                          <StepIcon size={23} strokeWidth={2} />
                        </div>
                        <span className="wp-front-num">{step.num}</span>
                      </div>

                      <div className="wp-front-content">
                        <span className="wp-front-phase">{step.phase}</span>
                        <h3 className="wp-front-title">{step.title}</h3>
                        <div className="wp-front-divider" aria-hidden="true" />
                        <ul className="wp-front-list">
                          {step.items.map((item) => (
                            <li key={item} className="wp-front-item">
                              <span className="wp-front-check" aria-hidden="true">
                                <Check size={12} strokeWidth={2.8} />
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="wp-front-bottom" aria-hidden="true">
                        <span className="wp-front-step-tag">{step.phase}</span>
                        <span className="wp-front-num-inv">{step.num}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Minimal scroll progress hairline at bottom */}
        <div ref={hudWrapRef} className="wp-hud" aria-hidden="true">
          <span className="wp-hud-label">SCROLL TO REVEAL PROCESS</span>
          <div className="wp-hud-bar">
            <span ref={hudFillRef} className="wp-hud-fill" />
          </div>
        </div>
      </div>
    </section>
  );
}