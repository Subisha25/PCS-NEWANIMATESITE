import React, { useEffect, useMemo, useRef, useState } from "react";
import "./ProjectSlider.css";

import img1 from "../assets/explore/PCS-PROJECT-IMG-TS1.webp";
import img2 from "../assets/explore/PCS-PROJECT-IMG-GC2.webp";
import img3 from "../assets/explore/PCS-PROJECT-IMG-LH3.webp";
import img4 from "../assets/explore/PCS-PROJECT-IMG-NI4.webp";
import CommonButton from "../common/button";

// Preserved verbatim PCS projects with distinct animation personalities & brand accents
const projects = [
  {
    id: 1,
    index: "01",
    title: "World Tamil Siragam",
    image: img1,
    url: "https://worldtamilsiragam.com/",
    entrance: "up",
    kenBurns: "pan-right",
    accent: "56, 189, 248",
    accentAlt: "99, 102, 241",
  },
  {
    id: 2,
    index: "02",
    title: "Grace Cabs",
    image: img2,
    url: "https://gracecabs.com/",
    entrance: "right",
    kenBurns: "drift-diag",
    accent: "52, 211, 153",
    accentAlt: "14, 165, 233",
  },
  {
    id: 3,
    index: "03",
    title: "Lhome",
    image: img3,
    url: "https://lhome.co.in/",
    entrance: "left",
    kenBurns: "zoom-in",
    accent: "245, 158, 11",
    accentAlt: "139, 92, 246",
  },
  {
    id: 4,
    index: "04",
    title: "Nibras",
    image: img4,
    url: "https://www.nibrasconsulting.com/",
    entrance: "scale",
    kenBurns: "pan-up",
    accent: "167, 139, 250",
    accentAlt: "236, 72, 153",
  },
];

const openProject = (url) => {
  if (!url) return;
  window.open(url, "_blank", "noopener,noreferrer");
};

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export default function ProjectSlider() {
  const wrapRef = useRef(null);
  const rafRef = useRef(null);
  const cardRefs = useRef([]);
  const [mobileVisible, setMobileVisible] = useState(() => ({}));

  const slides = projects.length;
  const segments = Math.max(1, slides - 1);

  const [p, setP] = useState(0);
  const HOLD_SCREENS = 0.5;
  const HOLD_END = 0;

  const scrollToSlide = (index) => {
    if (!wrapRef.current) return;

    const vh = window.innerHeight;
    const start = wrapRef.current.offsetTop;
    const holdStartPx = HOLD_SCREENS * vh;
    const travel = segments * vh;
    const targetScroll = start + holdStartPx + (index / segments) * travel;

    window.scrollTo({
      top: targetScroll,
      behavior: "smooth",
    });
  };

  // Scroll-driven progress for desktop sticky stage
  useEffect(() => {
    const onScroll = () => {
      if (!wrapRef.current) return;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);

      rafRef.current = requestAnimationFrame(() => {
        const el = wrapRef.current;
        if (!el) return;
        const vh = window.innerHeight;
        const rect = el.getBoundingClientRect();
        const start = window.scrollY + rect.top;
        const holdStartPx = HOLD_SCREENS * vh;
        const travel = segments * vh;
        const y = window.scrollY - start;

        if (y <= holdStartPx) {
          setP(0);
          return;
        }
        if (y >= holdStartPx + travel) {
          setP(1);
          return;
        }
        const raw = (y - holdStartPx) / travel;
        setP(Math.min(1, Math.max(0, raw)));
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [segments]);

  // Lightweight one-time scroll reveal for mobile/tablet vertical stack
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile =
      typeof window !== "undefined" && window.innerWidth <= 768;

    if (!isMobile || prefersReduced) {
      setMobileVisible({ 1: true, 2: true, 3: true, 4: true });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = Number(entry.target.getAttribute("data-proj-id"));
            if (id) {
              setMobileVisible((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
              observer.unobserve(entry.target);
            }
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    cardRefs.current.filter(Boolean).forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, []);

  // Desktop-only smooth mouse-tracking 3D tilt + spotlight glow (zero React re-renders!)
  const handleCardMove = (e, idx) => {
    if (window.innerWidth <= 768) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const card = cardRefs.current[idx];
    if (!card) return;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const ry = (nx - 0.5) * 7.5; // gentle max +/-3.75deg
    const rx = (0.5 - ny) * 6.5;

    card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    card.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
    card.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
    card.classList.add("is-hovered");
  };

  const handleCardLeave = (idx) => {
    const card = cardRefs.current[idx];
    if (!card) return;
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
    card.classList.remove("is-hovered");
  };

  const activeDot = useMemo(() => {
    return Math.min(Math.floor(p * segments) + 1, slides);
  }, [p, segments, slides]);

  const activeSlideIndex = activeDot - 1;

  const lineFill = useMemo(() => {
    const fills = [];
    for (let i = 0; i < slides - 1; i++) {
      const start = i / segments;
      fills.push(clamp01((p - start) * segments));
    }
    return fills;
  }, [p, segments, slides]);

  // Smooth release after last slide
  useEffect(() => {
    const onWheel = (e) => {
      if (!wrapRef.current) return;
      if (p >= 1 && e.deltaY > 0) {
        const next = wrapRef.current.nextElementSibling;
        if (next) {
          e.preventDefault();
          next.scrollIntoView({ behavior: "smooth" });
        }
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [p]);

  return (
    <section
      className="ps-wrap"
      ref={wrapRef}
      style={{
        "--slides": slides,
        "--hold-start": HOLD_SCREENS,
        "--hold-end": HOLD_END,
      }}
      aria-label="Project slider"
    >
      <div className="ps-sticky">
        {/* TOP PROGRESS DOTS BAR */}
        <div className="ps-progress">
          <div className="ps-track">
            {projects.map((_, i) => {
              const dotIndex = i + 1;
              const isActive = dotIndex === activeDot;
              const isDone = dotIndex < activeDot;

              return (
                <React.Fragment key={dotIndex}>
                  <div
                    className={[
                      "ps-dot",
                      isActive ? "active" : "",
                      isDone ? "done" : "",
                    ].join(" ")}
                    onClick={() => scrollToSlide(i)}
                    style={{ cursor: "pointer" }}
                  >
                    <span className="ps-dotNum">
                      {String(dotIndex).padStart(2, "0")}
                    </span>
                  </div>

                  {i < projects.length - 1 ? (
                    <div className="ps-line">
                      <div
                        className="ps-lineFill"
                        style={{ transform: `scaleX(${lineFill[i]})` }}
                      />
                    </div>
                  ) : null}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* FRAMED INTERACTIVE 3D PROJECT CARDS */}
        <div className="ps-stage">
          {projects.map((proj, i) => {
            const cls =
              i === activeSlideIndex
                ? "active"
                : i < activeSlideIndex
                ? "prev"
                : "next";
            const mobClass = mobileVisible[proj.id] ? "is-mobile-visible" : "";

            return (
              <div
                className={`ps-slide ps-slide--${proj.entrance} ${cls}`}
                key={proj.id}
              >
                <article
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  data-proj-id={proj.id}
                  className={`ps-card ps-card--${proj.kenBurns} ${mobClass}`}
                  style={{
                    "--proj-accent": proj.accent,
                    "--proj-accent-alt": proj.accentAlt,
                    "--card-delay": `${(i % 2) * 0.08}s`,
                  }}
                  onMouseMove={(e) => handleCardMove(e, i)}
                  onMouseLeave={() => handleCardLeave(i)}
                >
                  {/* Animated gradient border glow */}
                  <span className="ps-card-border" aria-hidden="true" />

                  {/* Media frame with subtle video-like ambient Ken Burns motion */}
                  <div className="ps-card-media">
                    <img
                      className="ps-img"
                      src={proj.image}
                      alt={proj.title}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>

                  {/* Atmospheric gradient veil */}
                  <div className="ps-overlay" aria-hidden="true" />

                  {/* Cursor-following subtle radial lighting */}
                  <div className="ps-spotlight" aria-hidden="true" />

                  {/* Staggered card content */}
                  <div className="ps-text">
                    <span className="ps-proj-index">{proj.index} / 04</span>
                    <div className="ps-title">{proj.title}</div>
                    <div className="ps-tags">
                      <CommonButton
                        text="View Project"
                        onClick={() => openProject(proj.url)}
                      />
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
