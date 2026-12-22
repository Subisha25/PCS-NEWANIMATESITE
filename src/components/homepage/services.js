import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import first from "../assets/services/1.webp";
import Second from "../assets/services/2.webp";
import Third from "../assets/services/3.webp";
import Four from "../assets/services/4.webp";
import ArrowImg from "../assets/services/arrow .webp";
import ServiceBtnImg from "../assets/allheadingicon/servicesicon.webp";
import CommonTopTag from "../common/toptag";
import { SiTypescript, SiLaravel } from "react-icons/si";
import { BrainCircuit, Sparkles } from "lucide-react";
import reactLogo from "../assets/teach/react.svg";
import jsLogo from "../assets/teach/js.svg";
import nodeLogo from "../assets/teach/node.svg";
import htmlLogo from "../assets/teach/html.svg";
import cssLogo from "../assets/teach/css.svg";
import phpLogo from "../assets/teach/php.svg";
import pythonLogo from "../assets/teach/python.svg";
import djangoLogo from "../assets/teach/django.svg";
import flaskLogo from "../assets/teach/flask-svgrepo-com.svg";
import javaLogo from "../assets/teach/java.svg";
import mysqlLogo from "../assets/teach/mysql-svgrepo-com.svg";
import postgresLogo from "../assets/teach/postgresql.svg";
import mongoLogo from "../assets/teach/mongodb-svgrepo-com.svg";
import flutterLogo from "../assets/teach/flutter-svgrepo-com.svg";
import iosLogo from "../assets/teach/ios-svgrepo-com.svg";
import androidLogo from "../assets/teach/android-svgrepo-com.svg";
import seoLogo from "../assets/teach/seo-tag-search-engine-optimization-svgrepo-com.svg";
import googleAdsLogo from "../assets/teach/googleads.svg";
import "./services.css";

// Authentic PCS technology stack for the seamless horizontal logo marquee
const TECH_MARQUEE_ITEMS = [
  { name: "React", img: reactLogo, accent: "#06b6d4" },
  { name: "JavaScript", img: jsLogo, accent: "#eab308" },
  { name: "TypeScript", Icon: SiTypescript, iconColor: "#3178C6", accent: "#3178C6" },
  { name: "Node.js", img: nodeLogo, accent: "#16a34a" },
  { name: "HTML5", img: htmlLogo, accent: "#ea580c" },
  { name: "CSS3", img: cssLogo, accent: "#2563eb" },
  { name: "PHP", img: phpLogo, accent: "#777bb4" },
  { name: "Laravel", Icon: SiLaravel, iconColor: "#FF2D20", accent: "#FF2D20" },
  { name: "Python", img: pythonLogo, accent: "#3776ab" },
  { name: "Django", img: djangoLogo, accent: "#092e20" },
  { name: "Flask", img: flaskLogo, accent: "#334155" },
  { name: "Java", img: javaLogo, accent: "#e11d48" },
  { name: "MySQL", img: mysqlLogo, accent: "#00758f" },
  { name: "PostgreSQL", img: postgresLogo, accent: "#336791" },
  { name: "MongoDB", img: mongoLogo, accent: "#10b981" },
  { name: "Flutter", img: flutterLogo, accent: "#02569b" },
  { name: "iOS", img: iosLogo, accent: "#111827" },
  { name: "Android", img: androidLogo, accent: "#3ddc84" },
  { name: "Machine Learning", Icon: BrainCircuit, iconColor: "#7c3aed", accent: "#7c3aed" },
  { name: "Artificial Intelligence", Icon: Sparkles, iconColor: "#4f46e5", accent: "#4f46e5" },
  { name: "SEO", img: seoLogo, accent: "#0284c7" },
  { name: "Google Ads", img: googleAdsLogo, accent: "#4285f4" },
];

gsap.registerPlugin(ScrollTrigger);

// Timeline progress window for the 3D gallery sweep (after heading settles & cards reveal)
const GALLERY_START = 0.36;
const GALLERY_END = 0.96;

// Preserved verbatim PCS service data, routes, descriptions, poster images + bespoke looping videos
const SERVICES = [
  {
    id: "01",
    shortLabel: "Web Design",
    title: "Web Design",
    subtitle: "& Development",
    route: "/webdesign",
    description:
      "We build high-performance, scalable, and visually stunning websites tailored to your business goals. From corporate websites to advanced web applications, our development approach ensures speed, security, clean UI, and a seamless user experience across all devices.",
    image: first,
    video: "/videos/services/web-design.webm",
    accent: "#38bdf8",
    glow: "rgba(56, 189, 248, 0.34)",
    secondaryGlow: "rgba(255, 0, 110, 0.22)",
    overlay:
      "linear-gradient(180deg, rgba(6,10,36,0.18) 0%, rgba(10,14,52,0.58) 54%, rgba(4,6,22,0.92) 100%)",
  },
  {
    id: "02",
    shortLabel: "App Design",
    title: "App Design",
    subtitle: "& Development",
    route: "/appdesign",
    description:
      "We create intuitive, fast, and robust mobile applications for Android, iOS, and cross-platform environments. Our team handles everything—from UX planning and interface design to backend development and cloud deployment—ensuring your app performs flawlessly from day one.",
    image: Second,
    video: "/videos/services/app-design.webm",
    accent: "#a78bfa",
    glow: "rgba(139, 92, 246, 0.38)",
    secondaryGlow: "rgba(59, 130, 246, 0.24)",
    overlay:
      "linear-gradient(180deg, rgba(12,8,44,0.18) 0%, rgba(28,14,76,0.58) 54%, rgba(6,5,24,0.92) 100%)",
  },
  {
    id: "03",
    shortLabel: "Branding",
    title: "Branding &",
    subtitle: "Creative Services",
    route: "/branding",
    description:
      "We craft strong brand identities that communicate who you are and what you stand for. Our creative services include brand strategy, logo design, UI/UX guidelines, visual systems, and complete digital branding solutions that help your business look polished and professional.",
    image: Third,
    video: "/videos/services/branding.webm",
    accent: "#f472b6",
    glow: "rgba(236, 72, 153, 0.34)",
    secondaryGlow: "rgba(124, 58, 237, 0.26)",
    overlay:
      "linear-gradient(180deg, rgba(18,8,40,0.18) 0%, rgba(44,12,72,0.58) 54%, rgba(8,5,22,0.92) 100%)",
  },
  {
    id: "04",
    shortLabel: "Marketing",
    title: "Digital",
    subtitle: "Marketing",
    route: "/digitalmarketing",
    description:
      "We help your business grow online through data-driven digital marketing strategies. From SEO and social media management to paid campaigns and content marketing, we ensure your brand reaches the right audience and converts effectively.",
    image: Four,
    video: "/videos/services/digital-marketing.webm",
    accent: "#22d3ee",
    glow: "rgba(34, 211, 238, 0.32)",
    secondaryGlow: "rgba(59, 130, 246, 0.24)",
    overlay:
      "linear-gradient(180deg, rgba(4,16,38,0.18) 0%, rgba(8,28,68,0.58) 54%, rgba(4,8,24,0.92) 100%)",
  },
];

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const ServicesSection = () => {
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const pinRef = useRef(null);
  const canvasRef = useRef(null);
  const headerRef = useRef(null);
  const stageWrapRef = useRef(null);
  const stageRef = useRef(null);
  const hudRef = useRef(null);
  const cardRefs = useRef([]);
  const videoRefs = useRef([]);
  const navPillRefs = useRef([]);
  const glowPrimaryRef = useRef(null);
  const glowSecondaryRef = useRef(null);
  const counterRef = useRef(null);
  const progressBarRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const activeIdxRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 767 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 767);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Lazy play/pause card videos only when Services approaches the viewport (desktop/tablet)
  useEffect(() => {
    const host = wrapperRef.current;
    if (!host || isMobile) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        videoRefs.current.forEach((video) => {
          if (!video) return;
          if (entry.isIntersecting) {
            video.muted = true;
            video.playsInline = true;
            const p = video.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } else if (!video.paused) {
            video.pause();
          }
        });
      },
      { rootMargin: "420px 0px" }
    );

    observer.observe(host);
    return () => observer.disconnect();
  }, [isMobile]);

  // Lightweight procedural IT particle & neural-network canvas (desktop & tablet only)
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = wrapperRef.current;
    if (!canvas || !host || isMobile) return;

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

    const count = window.innerWidth >= 1200 ? 60 : 38;
    const linkDist = window.innerWidth >= 1200 ? 155 : 125;

    const particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00028,
      vy: (Math.random() - 0.5) * 0.00024,
      r: idx % 7 === 0 ? 2.4 : 1.1 + Math.random() * 1.1,
      hue: idx % 3 === 0 ? "cyan" : idx % 3 === 1 ? "violet" : "blue",
      phase: Math.random() * Math.PI * 2,
    }));

    const colorMap = {
      cyan: "56, 189, 248",
      violet: "167, 139, 250",
      blue: "96, 165, 250",
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = pinRef.current?.getBoundingClientRect();
      width = Math.max(1, Math.round(rect?.width || window.innerWidth));
      height = Math.max(1, Math.round(rect?.height || window.innerHeight));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const m = mouseRef.current;
      m.x += (m.tx - m.x) * 0.05;
      m.y += (m.ty - m.y) * 0.05;

      ctx.clearRect(0, 0, width, height);

      const mxPx = m.x * 26;
      const myPx = m.y * 18;

      const pts = [];
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;
        if (p.y < -0.04) p.y = 1.04;
        if (p.y > 1.04) p.y = -0.04;

        const px = p.x * width + mxPx * (0.4 + p.r * 0.25);
        const py = p.y * height + myPx * (0.4 + p.r * 0.25);
        const twinkle = 0.45 + 0.55 * Math.sin(t * 0.0014 + p.phase);
        pts.push({ px, py, rgb: colorMap[p.hue], r: p.r, a: twinkle });
      }

      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j];
          const dx = a.px - b.px;
          const dy = a.py - b.py;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * 0.16;
            ctx.strokeStyle = `rgba(125, 165, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.px, a.py);
            ctx.lineTo(b.px, b.py);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        ctx.fillStyle = `rgba(${pt.rgb}, ${(pt.a * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.px, pt.py, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (stageRef.current && window.innerWidth >= 1025) {
        stageRef.current.style.transform = `perspective(1600px) rotateY(${(
          m.x * 2.2
        ).toFixed(2)}deg) rotateX(${(-m.y * 1.4).toFixed(2)}deg)`;
      }

      rafId = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !rafId) {
          resize();
          rafId = requestAnimationFrame(draw);
        }
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(host);

    resize();
    window.addEventListener("resize", resize);

    return () => {
      isVisible = false;
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [isMobile]);

  const handleMouseMove = (e) => {
    if (window.innerWidth < 1025) return;
    const rect = pinRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseRef.current.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseRef.current.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const handleMouseLeave = () => {
    mouseRef.current.tx = 0;
    mouseRef.current.ty = 0;
  };

  // GSAP ScrollTrigger pinned choreography:
  //   0.00 → 0.28 : Giant centered heading scales down & glides up into resting position
  //   0.22 → 0.36 : 3D video service cards + bottom HUD reveal smoothly
  //   0.36 → 0.96 : Smooth continuous 3D gallery sweep across all 4 services
  //   0.96 → 1.00 : Brief calm hold before unpinning into next section
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const mm = gsap.matchMedia();
    const total = SERVICES.length;
    const maxPos = total - 1;

    const clearInlineAll = () => {
      const clearTargets = [
        headerRef.current,
        stageWrapRef.current,
        hudRef.current,
        ...cardRefs.current,
      ].filter(Boolean);
      gsap.set(clearTargets, { clearProps: "all" });
      cardRefs.current.filter(Boolean).forEach((el) => {
        el.removeAttribute("data-active");
        el.style.zIndex = "";
        el.style.filter = "";
        el.style.pointerEvents = "";
      });
      if (stageWrapRef.current) stageWrapRef.current.style.pointerEvents = "";
      if (hudRef.current) hudRef.current.style.pointerEvents = "";
      if (stageRef.current) stageRef.current.style.transform = "";
      if (glowPrimaryRef.current) glowPrimaryRef.current.style.background = "";
      if (glowSecondaryRef.current) glowSecondaryRef.current.style.background = "";
    };

    const layoutCardsAtPosition = (pos) => {
      const vw = window.innerWidth;
      const isTablet = vw >= 768 && vw <= 1024;
      const spacing = isTablet
        ? clamp(vw * 0.5, 340, 460)
        : clamp(vw * 0.37, 390, 560);

      const nearestIdx = clamp(Math.round(pos), 0, maxPos);

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = i - pos;
        const absD = Math.abs(d);
        const clampedD = clamp(d, -2.4, 2.4);

        const tx =
          clampedD * spacing - Math.sign(clampedD) * Math.max(0, absD - 1) * 40;
        const ty = Math.min(absD * 18, 44);
        const tz = -Math.min(absD * 150, 320);
        const ry = clamp(-d * (isTablet ? 20 : 25), -36, 36);
        const sc = clamp(1 - absD * (isTablet ? 0.22 : 0.24), 0.52, 1);
        const op = clamp(1 - absD * 0.42, 0.16, 1);
        const bright = clamp(1 - absD * 0.24, 0.56, 1);
        const zIdx = 20 - Math.round(absD * 5);
        const isCurrent = absD < 0.42;

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
        el.style.filter = `brightness(${bright.toFixed(2)})`;
        el.style.zIndex = String(zIdx);
        el.setAttribute("data-active", isCurrent ? "true" : "false");
        el.style.pointerEvents = absD < 1.6 ? "auto" : "none";
      });

      if (nearestIdx !== activeIdxRef.current) {
        activeIdxRef.current = nearestIdx;
        const s = SERVICES[nearestIdx];

        if (counterRef.current) {
          counterRef.current.textContent = `${s.id} / 0${total}`;
        }
        if (glowPrimaryRef.current) {
          glowPrimaryRef.current.style.background = `radial-gradient(circle, ${s.glow} 0%, rgba(16, 17, 102, 0.08) 54%, transparent 74%)`;
        }
        if (glowSecondaryRef.current) {
          glowSecondaryRef.current.style.background = `radial-gradient(circle, ${s.secondaryGlow} 0%, transparent 68%)`;
        }
        navPillRefs.current.forEach((btn, idx) => {
          if (!btn) return;
          if (idx === nearestIdx) {
            btn.classList.add("is-active");
            btn.setAttribute("aria-current", "true");
          } else {
            btn.classList.remove("is-active");
            btn.removeAttribute("aria-current");
          }
        });
      }

      if (progressBarRef.current) {
        const pct = maxPos > 0 ? clamp(pos / maxPos, 0, 1) : 1;
        progressBarRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
      }
    };

    const getHeadingCenterOffset = () => {
      const pin = pinRef.current;
      const hdr = headerRef.current;
      if (!pin || !hdr) return 220;
      const pinH = pin.clientHeight || window.innerHeight;
      const hdrCenter = hdr.offsetTop + hdr.offsetHeight / 2;
      return Math.round(pinH / 2 - hdrCenter);
    };

    const initDesktopShowcase = (scrollDist, scrubVal, startScale) => {
      activeIdxRef.current = -1;
      const proxy = { pos: 0 };
      layoutCardsAtPosition(0);

      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: "top top",
            end: `+=${scrollDist}`,
            pin: true,
            scrub: scrubVal,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 1,
            onUpdate: (self) => {
              const p = self.progress;
              const interactive = p > 0.27;
              if (stageWrapRef.current) {
                stageWrapRef.current.style.pointerEvents = interactive
                  ? "auto"
                  : "none";
              }
              if (hudRef.current) {
                hudRef.current.style.pointerEvents = interactive
                  ? "auto"
                  : "none";
              }
            },
            onRefresh: (self) => {
              const p = self.progress;
              const galleryP = clamp(
                (p - GALLERY_START) / (GALLERY_END - GALLERY_START),
                0,
                1
              );
              layoutCardsAtPosition(galleryP * maxPos);
            },
          },
        });

        scrollTriggerRef.current = tl.scrollTrigger;

        // STAGE 2 → 3: Giant centered heading smoothly scales down & rises to resting position
        tl.fromTo(
          headerRef.current,
          {
            y: () => getHeadingCenterOffset(),
            scale: startScale,
            transformOrigin: "center center",
          },
          {
            y: 0,
            scale: 1,
            duration: 0.24,
            ease: "power2.inOut",
          },
          0.04
        );

        // STAGE 4 → 5: Reveal 3D video service cards & bottom HUD after heading settles
        tl.fromTo(
          stageWrapRef.current,
          { opacity: 0, y: 68, scale: 0.92 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.14,
            ease: "power2.out",
          },
          0.22
        );

        tl.fromTo(
          hudRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.12,
            ease: "power2.out",
          },
          0.25
        );

        // STAGE 6: Sweep continuously through all 4 video-backed 3D service cards
        tl.to(
          proxy,
          {
            pos: maxPos,
            duration: GALLERY_END - GALLERY_START,
            ease: "none",
            onUpdate: () => layoutCardsAtPosition(proxy.pos),
          },
          GALLERY_START
        );

        // STAGE 7: Brief calm hold on last card before unpinning cleanly
        tl.to({}, { duration: 1 - GALLERY_END }, GALLERY_END);
      }, wrapper);

      return () => {
        scrollTriggerRef.current = null;
        ctx.revert();
        clearInlineAll();
      };
    };

    // Desktop & laptop (>= 1025px)
    mm.add(
      "(min-width: 1025px) and (prefers-reduced-motion: no-preference)",
      () => initDesktopShowcase("440%", 0.78, 1.54)
    );

    // Tablet (768px–1024px)
    mm.add(
      "(min-width: 768px) and (max-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => initDesktopShowcase("360%", 0.68, 1.28)
    );

    // Mobile (<= 767px) & reduced motion: static vertical cards, zero pinning
    mm.add("(max-width: 767px), (prefers-reduced-motion: reduce)", () => {
      clearInlineAll();
    });

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      mm.revert();
      clearInlineAll();
    };
  }, []);

  const scrollToService = (index) => {
    const st = scrollTriggerRef.current;
    if (!st) return;
    const galleryRatio = SERVICES.length > 1 ? index / (SERVICES.length - 1) : 0;
    const timelineProgress =
      GALLERY_START + galleryRatio * (GALLERY_END - GALLERY_START);
    const targetY = st.start + (st.end - st.start) * timelineProgress;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const handleCardClick = (service, index) => {
    if (
      window.innerWidth <= 767 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      navigate(service.route);
      return;
    }
    if (index === activeIdxRef.current) {
      navigate(service.route);
    } else {
      scrollToService(index);
    }
  };

  return (
    <>
      <section
        ref={wrapperRef}
        className="pcs-services-showcase"
        aria-label="PCS Software Solutions Services"
      >
        <div
          ref={pinRef}
          className="pcs-services-pin"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Deep midnight-navy IT-themed atmospheric backdrop */}
          <div className="pcs-services-bg-base" aria-hidden="true" />
          <div className="pcs-services-grid-floor" aria-hidden="true" />
          <div
            ref={glowPrimaryRef}
            className="pcs-services-glow pcs-services-glow--primary"
            aria-hidden="true"
          />
          <div
            ref={glowSecondaryRef}
            className="pcs-services-glow pcs-services-glow--secondary"
            aria-hidden="true"
          />

          {/* Procedural floating digital particle & network canvas (desktop/tablet) */}
          <canvas
            ref={canvasRef}
            className="pcs-services-canvas"
            aria-hidden="true"
          />

          {/* Scroll-driven heading: starts giant & centered, settles cleanly above cards */}
          <div ref={headerRef} className="pcs-services-header">
            <div className="pcs-services-tag-wrap">
              <CommonTopTag text="Services" icon={ServiceBtnImg} />
            </div>
            <h2 className="pcs-services-heading">
              From idea to{" "}
              <span className="pcs-services-heading-accent">execution</span>,
              we’ve got you covered.
            </h2>
          </div>

          {/* Reveal wrapper (Stage 4–5) separate from mouse-parallax stageRef */}
          <div ref={stageWrapRef} className="pcs-services-stage-wrap">
            <div ref={stageRef} className="pcs-services-stage">
              {SERVICES.map((service, index) => (
                <article
                  key={service.id}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  className="pcs-svc-card"
                  data-active={index === 0 ? "true" : "false"}
                  style={{ "--svc-accent": service.accent }}
                  onClick={() => handleCardClick(service, index)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(service.route);
                    }
                  }}
                  aria-label={`${service.title} ${service.subtitle}`}
                >
                  <div className="pcs-svc-media" aria-hidden="true">
                    {isMobile ? (
                      <img
                        src={service.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <video
                        ref={(el) => {
                          videoRefs.current[index] = el;
                        }}
                        className="pcs-svc-video"
                        src={service.video}
                        poster={service.image}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                      />
                    )}
                    <div
                      className="pcs-svc-scrim"
                      style={{ background: service.overlay }}
                    />
                  </div>

                  <div className="pcs-svc-border-glow" aria-hidden="true" />

                  <div className="pcs-svc-inner">
                    <div className="pcs-svc-top">
                      <span className="pcs-svc-index">{service.id}</span>
                      <button
                        type="button"
                        className="pcs-svc-arrow-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(service.route);
                        }}
                        aria-label={`Explore ${service.title} ${service.subtitle}`}
                      >
                        <img src={ArrowImg} alt="" />
                      </button>
                    </div>

                    <div className="pcs-svc-body">
                      <h3 className="pcs-svc-title">
                        {service.title}
                        <span className="pcs-svc-subtitle">
                          {service.subtitle}
                        </span>
                      </h3>
                      <p className="pcs-svc-desc">{service.description}</p>
                      <button
                        type="button"
                        className="pcs-svc-cta"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(service.route);
                        }}
                      >
                        <span>Explore Service</span>
                        <span className="pcs-svc-cta-arrow" aria-hidden="true">
                          →
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Interactive Active Service HUD (Desktop / Tablet only) */}
          <div ref={hudRef} className="pcs-services-hud">
            <div
              className="pcs-services-pills"
              role="tablist"
              aria-label="Services navigation"
            >
              {SERVICES.map((service, index) => (
                <button
                  key={service.id}
                  ref={(el) => {
                    navPillRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  className={`pcs-svc-pill ${index === 0 ? "is-active" : ""}`}
                  aria-current={index === 0 ? "true" : undefined}
                  onClick={() => scrollToService(index)}
                >
                  <span className="pcs-svc-pill-num">{service.id}</span>
                  <span className="pcs-svc-pill-label">
                    {service.shortLabel}
                  </span>
                </button>
              ))}
            </div>

            <div className="pcs-services-meta">
              <div className="pcs-services-progress-track" aria-hidden="true">
                <span
                  ref={progressBarRef}
                  className="pcs-services-progress-fill"
                />
              </div>
              <span ref={counterRef} className="pcs-services-counter">
                01 / 0{SERVICES.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Technology Logo Marquee (seamless infinite loop) */}
      <section className="services-strip pcs-tech-marquee" aria-label="Technologies we use">
        <div className="pcs-tech-marquee-viewport">
          <div className="strip-track pcs-tech-marquee-track">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="pcs-tech-marquee-group"
                aria-hidden={dup === 1 ? "true" : undefined}
              >
                {TECH_MARQUEE_ITEMS.map((tech) => {
                  const IconComp = tech.Icon;
                  return (
                    <div
                      key={`${dup}-${tech.name}`}
                      className="pcs-tech-pill"
                      style={{ "--tech-accent": tech.accent }}
                    >
                      <span className="pcs-tech-pill-icon">
                        {tech.img ? (
                          <img
                            src={tech.img}
                            alt={dup === 0 ? `${tech.name} logo` : ""}
                            decoding="async"
                          />
                        ) : (
                          <IconComp
                            size={22}
                            color={tech.iconColor}
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <span className="pcs-tech-pill-name">{tech.name}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default ServicesSection;
