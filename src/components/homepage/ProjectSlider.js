import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./ProjectSlider.css";

import tagicon from "../assets/allheadingicon/ourWorkicon.webp";
import CommonTopTag from "../common/toptag";
import img1 from "../assets/explore/PCS-PROJECT-IMG-TS1.webp";
import img2 from "../assets/explore/PCS-PROJECT-IMG-GC2.webp";
import img3 from "../assets/explore/PCS-PROJECT-IMG-LH3.webp";
import CommonButton from "../common/button";
import Robot3D from "./Robot3D";

gsap.registerPlugin(ScrollTrigger);

// Three existing PCS projects with verified details/tech from work.js & ProjectSlider.js
const PROJECTS = [
  {
    id: 1,
    index: "01",
    title: "World Tamil Siragam",
    tech: "ReactJs • NodeJs • MongoDB",
    description: "A static website created using basic web technologies.",
    image: img1,
    url: "https://worldtamilsiragam.com/",
    accent: "56, 189, 248",
    accentAlt: "99, 102, 241",
    motionClass: "pan-right",
  },
  {
    id: 2,
    index: "02",
    title: "Grace Cabs",
    tech: "ReactJs • TypeScript • MySQL • NodeJs",
    description:
      "Grace Cabs is a smart booking platform that lets users schedule rides, track drivers, and manage trips seamlessly.",
    image: img2,
    url: "https://gracecabs.com/",
    accent: "52, 211, 153",
    accentAlt: "14, 165, 233",
    motionClass: "drift-diag",
  },
  {
    id: 3,
    index: "03",
    title: "Lhome",
    tech: "NextJS • NodeJS • MySQL",
    description: "Clients can explore products and book sessions easily.",
    image: img3,
    url: "https://lhome.co.in/",
    accent: "245, 158, 11",
    accentAlt: "139, 92, 246",
    motionClass: "zoom-in",
  },
];

const openProject = (url) => {
  if (!url) return;
  window.open(url, "_blank", "noopener,noreferrer");
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const paradeEase = (t) => 0.42 * t + 0.58 * easeInOutCubic(t);

export default function ProjectSlider() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  const glowLeftRef = useRef(null);
  const glowRightRef = useRef(null);
  const worksTitleRef = useRef(null);
  const projectsLabelRef = useRef(null);
  const trackRailRef = useRef(null);

  const robotRef = useRef(null);
  const robot3dRef = useRef(null);
  const wagonRefs = useRef([]);

  const ropeSvgRef = useRef(null);
  const mainGlowRef = useRef(null);
  const mainCoreRef = useRef(null);
  const mainBraidRef = useRef(null);
  const link12GlowRef = useRef(null);
  const link12CoreRef = useRef(null);
  const link23GlowRef = useRef(null);
  const link23CoreRef = useRef(null);
  const nodeRefs = useRef([]);

  const hudFillRef = useRef(null);
  const scrollProgressRef = useRef(0);

  // Subtle floating dark-navy atmospheric particles (desktop & tablet only)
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

    const particles = Array.from({ length: 40 }, (_, i) => ({
      x: (((i * 73.13 + Math.sin(i * 12.9898) * 43.758) % 100) + 100) % 100 / 100,
      y: (((i * 37.91 + Math.cos(i * 78.233) * 29.417) % 100) + 100) % 100 / 100,
      r: 0.9 + (i % 4) * 0.5,
      vx: (((i * 17) % 9) - 4) * 0.000032,
      vy: -0.00005 - (i % 5) * 0.000025,
      alpha: 0.14 + (i % 5) * 0.08,
      hue: i % 3 === 0 ? "167, 139, 250" : i % 3 === 1 ? "96, 165, 250" : "196, 181, 253",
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
      const p = scrollProgressRef.current;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        pt.x = (pt.x + pt.vx + 1) % 1;
        pt.y = (pt.y + pt.vy + 1) % 1;

        // Subtle horizontal parallax matching robot walking right -> left
        const px = ((pt.x + p * 0.08) % 1) * width;
        const py = pt.y * height;
        ctx.beginPath();
        ctx.arc(px, py, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${pt.hue}, ${pt.alpha.toFixed(3)})`;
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

  // Scroll-driven connected 3-wagon train pulled forward by walking AI robot
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    const restoreStatic = () => {
      scrollProgressRef.current = 1;
      const all = [
        glowLeftRef.current,
        glowRightRef.current,
        worksTitleRef.current,
        projectsLabelRef.current,
        trackRailRef.current,
        robotRef.current,
        ropeSvgRef.current,
        hudFillRef.current,
        ...wagonRefs.current,
      ].filter(Boolean);
      gsap.set(all, { clearProps: "all" });
    };

    const buildWagonTrain = (isTablet) => {
      const ctx = gsap.context(() => {
        // Compute responsive resting X positions so ALL THREE connected wagons + robot
        // sit cleanly lined up across the viewport at the end of the scroll parade!
        const computeTrainPositions = (rawProgress) => {
          const progress = clamp01(rawProgress);
          const stage = stageRef.current;
          const robotEl = robotRef.current;
          const svgEl = ropeSvgRef.current;
          if (!stage || !robotEl || !svgEl) return;

          const sW = stage.clientWidth || window.innerWidth;
          const sH = stage.clientHeight || window.innerHeight;

          // Train visibility starts right as "Our Works" statement exits (0.15 -> 0.22)
          const paradeRaw = clamp01((progress - 0.16) / 0.74); // 0 -> 1 over main walking journey
          const enterFade = clamp01((progress - 0.13) / 0.08);
          const settleDim = progress > 0.94 ? 1 - ((progress - 0.94) / 0.06) * 0.16 : 1;

          // Responsive wagon sizes & spacing — full-size rigged 3D humanoid centered over visual body footprint
          const isNarrowTab = isTablet && sW <= 860;
          const robotBoxW = robotEl.offsetWidth || (isNarrowTab ? 235 : isTablet ? 285 : 410);
          const robotBodyW = isNarrowTab ? 145 : isTablet ? 175 : Math.min(245, Math.max(200, sW * 0.17));
          const ropeMainLen = isNarrowTab ? 24 : isTablet ? 34 : Math.min(66, Math.max(38, sW * 0.044));
          const ropeLinkLen = isNarrowTab ? 18 : isTablet ? 22 : Math.min(40, Math.max(26, sW * 0.026));
          const sidePad = isTablet ? 28 : 56;
          const maxWagonW = Math.floor(
            (sW - sidePad - robotBodyW - ropeMainLen - ropeLinkLen * 2) / 3
          );
          const wagonW = isTablet
            ? Math.max(142, Math.min(210, maxWagonW))
            : Math.max(230, Math.min(340, maxWagonW));

          const trainTotalW = robotBodyW + ropeMainLen + wagonW * 3 + ropeLinkLen * 2;
          const endBodyLeft = Math.max(isTablet ? 14 : 24, (sW - trainTotalW) * 0.5);
          const startBodyLeft = sW + 32;
          const travelDist = startBodyLeft - endBodyLeft;

          // Smooth active walk blend: real Mixamo skeletal gait while scrolling,
          // relaxing smoothly into a braced forward-leaning pulling stance at rest!
          const moveActive =
            Math.min(clamp01(paradeRaw / 0.07), clamp01((0.96 - paradeRaw) / 0.08));
          const rProg = paradeEase(paradeRaw);
          const traveledPx = rProg * travelDist;
          const stridePx = isTablet ? 96 : 128;
          const walkPhase = (traveledPx / stridePx) * Math.PI;

          const robotBodyLeft = startBodyLeft - traveledPx;
          const robotCanvasLeft = robotBodyLeft - (robotBoxW - robotBodyW) * 0.5;
          robotEl.style.opacity = (enterFade * settleDim).toFixed(3);
          robotEl.style.transform = `translate3d(${robotCanvasLeft.toFixed(1)}px, 0px, 0)`;

          const gripPt = robot3dRef.current?.updatePose?.(
            walkPhase,
            moveActive,
            stage
          );

          if (gripPt?.groundLocalY != null && trackRailRef.current) {
            const railTop = trackRailRef.current.offsetTop;
            robotEl.style.top = `${(railTop - gripPt.groundLocalY).toFixed(1)}px`;
          }

          // Wagon positions with genuine delayed follow-through lag (like connected toy cars!)
          const lags = [0.026, 0.056, 0.088];
          const baseRestOffsets = [
            robotBodyW + ropeMainLen,
            robotBodyW + ropeMainLen + wagonW + ropeLinkLen,
            robotBodyW + ropeMainLen + wagonW * 2 + ropeLinkLen * 2,
          ];

          const hitchPoints = [];
          PROJECTS.forEach((_, idx) => {
            const wEl = wagonRefs.current[idx];
            if (!wEl) return;

            const lagged = clamp01((paradeRaw - lags[idx]) / (1 - lags[idx]));
            const wProg = paradeEase(lagged);
            const wagonLeft = startBodyLeft + baseRestOffsets[idx] - wProg * travelDist;

            const wagonActive = lagged > 0.01 && lagged < 0.985 ? 1 : 0;
            const bounce = Math.abs(Math.sin(walkPhase - idx * 0.9)) * -6.0 * wagonActive;
            const sway = Math.sin(walkPhase * 0.65 - idx * 1.15) * 1.75 * wagonActive;
            const stretchExtra = Math.sin(paradeRaw * Math.PI) * (idx + 1) * 3.5;

            const finalX = wagonLeft + stretchExtra;
            wEl.style.width = `${wagonW.toFixed(0)}px`;
            wEl.style.opacity = (enterFade * settleDim).toFixed(3);
            wEl.style.transform = `translate3d(${finalX.toFixed(1)}px, ${bounce.toFixed(1)}px, 0) rotate(${sway.toFixed(2)}deg)`;

            const wTop = wEl.offsetTop || sH * 0.5;
            const wH = wEl.offsetHeight || 384;
            const hitchY = wTop + wH * (isTablet ? 0.58 : 0.64) + bounce;
            hitchPoints.push({
              frontX: finalX - 1,
              frontY: hitchY,
              rearX: finalX + wagonW + 1,
              rearY: hitchY,
            });
          });

          const rRect = robotEl.getBoundingClientRect();
          const sRect = stage.getBoundingClientRect();
          const robotHandX = gripPt
            ? gripPt.x
            : rRect.left - sRect.left + rRect.width * 0.68;
          const robotHandY = gripPt
            ? gripPt.y
            : rRect.top - sRect.top + rRect.height * 0.52;

          const sagAmount = (1 - clamp01(paradeRaw / 0.14)) * 18 + (1 - moveActive) * 7 + 3;

          const makeSagPath = (x1, y1, x2, y2, sag) => {
            const mx = (x1 + x2) * 0.5;
            const my = (y1 + y2) * 0.5 + sag;
            return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
          };

          svgEl.style.opacity = (enterFade * settleDim).toFixed(3);

          if (hitchPoints.length === 3) {
            const mainPath = makeSagPath(robotHandX, robotHandY, hitchPoints[0].frontX, hitchPoints[0].frontY, sagAmount);
            const link12Path = makeSagPath(hitchPoints[0].rearX, hitchPoints[0].rearY, hitchPoints[1].frontX, hitchPoints[1].frontY, sagAmount * 0.72);
            const link23Path = makeSagPath(hitchPoints[1].rearX, hitchPoints[1].rearY, hitchPoints[2].frontX, hitchPoints[2].frontY, sagAmount * 0.72);

            if (mainGlowRef.current) mainGlowRef.current.setAttribute("d", mainPath);
            if (mainCoreRef.current) mainCoreRef.current.setAttribute("d", mainPath);
            if (mainBraidRef.current) {
              mainBraidRef.current.setAttribute("d", mainPath);
              mainBraidRef.current.style.strokeDashoffset = `${(-progress * 320).toFixed(1)}px`;
            }
            if (link12GlowRef.current) link12GlowRef.current.setAttribute("d", link12Path);
            if (link12CoreRef.current) link12CoreRef.current.setAttribute("d", link12Path);
            if (link23GlowRef.current) link23GlowRef.current.setAttribute("d", link23Path);
            if (link23CoreRef.current) link23CoreRef.current.setAttribute("d", link23Path);

            const coords = [
              [robotHandX, robotHandY],
              [hitchPoints[0].frontX, hitchPoints[0].frontY],
              [hitchPoints[0].rearX, hitchPoints[0].rearY],
              [hitchPoints[1].frontX, hitchPoints[1].frontY],
              [hitchPoints[1].rearX, hitchPoints[1].rearY],
              [hitchPoints[2].frontX, hitchPoints[2].frontY],
            ];
            coords.forEach(([cx, cy], idx) => {
              const node = nodeRefs.current[idx];
              if (node) {
                node.setAttribute("cx", cx.toFixed(1));
                node.setAttribute("cy", cy.toFixed(1));
              }
            });
          }

          if (hudFillRef.current) {
            hudFillRef.current.style.transform = `scaleX(${paradeRaw.toFixed(4)})`;
          }
        };

        const tl = gsap.timeline({
          onUpdate: () => {
            const tp = tl.progress();
            scrollProgressRef.current = tp;
            computeTrainPositions(tp);
          },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: isTablet ? "+=500%" : "+=620%",
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.7,
            refreshPriority: 0, // Strictly after Hero (10) -> About (5) -> Services (1)
            invalidateOnRefresh: true,
            onRefresh: () => {
              robot3dRef.current?.resize?.();
              const tp = tl.progress();
              scrollProgressRef.current = tp;
              computeTrainPositions(tp);
            },
          },
        });

        // SCENE 1 (0 -> 6): Monumental centered "Our Works" tag + statement
        tl.fromTo(
          worksTitleRef.current,
          { scale: 1.04, y: 0, opacity: 1 },
          { scale: 1, y: 0, opacity: 1, duration: 6, ease: "none" },
          0
        );

        // SCENE 2 (6 -> 17): Heading shrinks, glides upward, and fades cleanly away
        tl.to(
          worksTitleRef.current,
          {
            scale: 0.62,
            y: () => -Math.round((stageRef.current?.clientHeight || 900) * 0.3),
            opacity: 0,
            duration: 11,
            ease: "power2.inOut",
          },
          6
        );

        // SCENE 3 (15 -> 24): Subtle "OUR PROJECTS" header & glowing track rail fade in
        tl.fromTo(
          projectsLabelRef.current,
          { y: -18, opacity: 0 },
          { y: 0, opacity: 1, duration: 8, ease: "power2.out" },
          15
        );
        tl.fromTo(
          trackRailRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 10, ease: "power2.out" },
          16
        );
        tl.fromTo(
          ".pcs-wt-hud",
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 7, ease: "power2.out" },
          18
        );

        // Atmospheric glow gently tracks parade direction right -> left
        tl.fromTo(
          glowRightRef.current,
          { x: 40, opacity: 0.65 },
          { x: -160, opacity: 0.45, duration: 82, ease: "none" },
          16
        );
        tl.fromTo(
          glowLeftRef.current,
          { x: -60, opacity: 0.25 },
          { x: 40, opacity: 0.72, duration: 82, ease: "none" },
          16
        );

        // Drive continuous parade timeline length (100 total normalized units)
        tl.to({}, { duration: 100 }, 0);

        computeTrainPositions(0);
      }, section);

      ScrollTrigger.sort();

      const onResize = () => {
        if (sectionRef.current) ScrollTrigger.refresh();
      };
      const onRobotReady = () => {
        if (sectionRef.current) ScrollTrigger.refresh();
      };
      window.addEventListener("resize", onResize);
      window.addEventListener("pcs-robot-ready", onRobotReady);

      return () => {
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pcs-robot-ready", onRobotReady);
        ctx.revert();
        restoreStatic();
      };
    };

    mm.add(
      "(min-width: 1025px) and (prefers-reduced-motion: no-preference)",
      () => buildWagonTrain(false)
    );

    mm.add(
      "(min-width: 768px) and (max-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => buildWagonTrain(true)
    );

    mm.add("(max-width: 767px), (prefers-reduced-motion: reduce)", () => {
      restoreStatic();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="pcs-wt-showcase"
      aria-label="Our Works – Connected Wagon Project Showcase"
    >
      <div ref={stageRef} className="pcs-wt-stage">
        {/* Deep midnight-navy & purple atmospheric environment */}
        <div className="pcs-wt-bg-base" aria-hidden="true" />
        <div className="pcs-wt-grid-floor" aria-hidden="true" />
        <div ref={glowLeftRef} className="pcs-wt-glow pcs-wt-glow--left" aria-hidden="true" />
        <div ref={glowRightRef} className="pcs-wt-glow pcs-wt-glow--right" aria-hidden="true" />
        <canvas ref={canvasRef} className="pcs-wt-particles" aria-hidden="true" />

        {/* SCENE 1–2: Monumental centered "Our Works" tag + heading */}
        <div ref={worksTitleRef} className="pcs-wt-intro-wrap">
          <div className="pcs-wt-intro-tag">
            <CommonTopTag text="Our Works" icon={tagicon} />
          </div>
          <h2 className="pcs-wt-intro-statement">
            Explore our work, where we’ve played, experimented, and built{" "}
            <span className="pcs-wt-intro-gradient">something amazing.</span>
          </h2>
        </div>

        {/* Persistent top kicker during train parade */}
        <div ref={projectsLabelRef} className="pcs-wt-top-kicker">
          <span>OUR PROJECTS</span>
        </div>

        {/* Subtle glowing track rail under the rolling wagons & walking robot */}
        <div ref={trackRailRef} className="pcs-wt-track-rail" aria-hidden="true" />

        {/* Live glowing purple-blue tow ropes connecting robot hand -> Wagon 01 -> 02 -> 03 */}
        <svg
          ref={ropeSvgRef}
          className="pcs-wt-rope-svg"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="pcsTowGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#c084fc" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="pcsTowCore" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4c1d95" />
              <stop offset="50%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#312e81" />
            </linearGradient>
          </defs>

          {/* Main tow rope: robot hand -> Wagon 01 */}
          <path ref={mainGlowRef} className="pcs-wt-rope-glow" stroke="url(#pcsTowGlow)" />
          <path ref={mainCoreRef} className="pcs-wt-rope-core" stroke="url(#pcsTowCore)" />
          <path ref={mainBraidRef} className="pcs-wt-rope-braid" />

          {/* Connecting link ropes: Wagon 01 -> 02 -> 03 */}
          <path ref={link12GlowRef} className="pcs-wt-rope-link-glow" stroke="url(#pcsTowGlow)" />
          <path ref={link12CoreRef} className="pcs-wt-rope-link-core" stroke="url(#pcsTowCore)" />
          <path ref={link23GlowRef} className="pcs-wt-rope-link-glow" stroke="url(#pcsTowGlow)" />
          <path ref={link23CoreRef} className="pcs-wt-rope-link-core" stroke="url(#pcsTowCore)" />

          {/* Glowing hitch rings (robot grip + front/rear wagon couplings) */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={i}
              ref={(el) => {
                nodeRefs.current[i] = el;
              }}
              r={i === 0 ? 6 : 4.8}
              className={i === 0 ? "pcs-wt-hitch-hand" : "pcs-wt-hitch-node"}
            />
          ))}
        </svg>

        {/* Rigged full-body 3D humanoid robot (Xbot.glb + PCS visor/core armor + 2-bone IK grip) */}
        <div ref={robotRef} className="pcs-wt-robot">
          <div className="pcs-wt-robot-halo" aria-hidden="true" />
          <Robot3D ref={robot3dRef} />
        </div>

        {/* Three physically connected project wagons (stacked vertically on mobile) */}
        <div className="pcs-wt-wagons-container">
          {PROJECTS.map((proj, idx) => (
            <article
              key={proj.id}
              ref={(el) => {
                wagonRefs.current[idx] = el;
              }}
              className="pcs-wt-wagon"
              style={{
                "--proj-accent": proj.accent,
                "--proj-accent-alt": proj.accentAlt,
              }}
            >
              <div className="pcs-wt-wagon-border" aria-hidden="true" />

              {/* Image showcase with subtle video-like Ken Burns motion & moving sheen */}
              <div className="pcs-wt-wagon-media">
                <div className={`pcs-wt-wagon-media-inner pcs-wt-motion--${proj.motionClass}`}>
                  <img
                    src={proj.image}
                    alt={proj.title}
                    className="pcs-wt-wagon-img"
                    decoding="async"
                  />
                </div>
                <span className="pcs-wt-wagon-sheen" aria-hidden="true" />
                <div className="pcs-wt-wagon-shade" aria-hidden="true" />
                <span className="pcs-wt-wagon-index">{proj.index} / 03</span>
              </div>

              <div className="pcs-wt-wagon-body">
                <span className="pcs-wt-wagon-tech">{proj.tech}</span>
                <h3 className="pcs-wt-wagon-title">{proj.title}</h3>
                <p className="pcs-wt-wagon-desc">{proj.description}</p>
                <div className="pcs-wt-wagon-cta">
                  <CommonButton
                    text="View Project"
                    onClick={() => openProject(proj.url)}
                  />
                </div>
              </div>

              {/* Subtle futuristic dual wagon wheel / hover-pod casters */}
              <div className="pcs-wt-wagon-wheels" aria-hidden="true">
                <span className="pcs-wt-wheel" />
                <span className="pcs-wt-wheel" />
              </div>
            </article>
          ))}
        </div>

        {/* Minimal scroll progress hairline at bottom */}
        <div className="pcs-wt-hud" aria-hidden="true">
          <span className="pcs-wt-hud-label">SCROLL TO PULL</span>
          <div className="pcs-wt-hud-bar">
            <span ref={hudFillRef} className="pcs-wt-hud-fill" />
          </div>
        </div>
      </div>
    </section>
  );
}
