import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import first from "../assets/services/1.webp";
import Second from "../assets/services/2.webp";
import Third from "../assets/services/3.webp";
import Four from "../assets/services/4.webp";
import "./StrategicSection.css";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_SERVICES = [
  {
    title: "Web Design",
    subtitle: "& Development",
    route: "/webdesign",
    description:
      "We build high-performance, scalable and visually stunning websites tailored to your business goals. From corporate websites to advanced web applications, our development approach ensures speed, security, clean UI and a seamless user experience across all devices.",
    image: first,
  },
  {
    title: "App Design",
    subtitle: "& Development",
    route: "/appdesign",
    description:
      "We create intuitive, fast and robust mobile applications for Android, iOS and cross-platform environments. Our team handles everything—from UX planning and interface design to backend development and cloud deployment—ensuring your app performs flawlessly from day one.",
    image: Second,
  },
  {
    title: "Branding &",
    subtitle: "Creative Services",
    route: "/branding",
    description:
      "We craft strong brand identities that communicate who you are and what you stand for. Our creative services include brand strategy, logo design, UI/UX guidelines, visual systems and complete digital branding solutions that help your business look polished and professional.",
    image: Third,
  },
  {
    title: "Digital",
    subtitle: "Marketing",
    route: "/digitalmarketing",
    description:
      "We help your business grow online through data-driven digital marketing strategies. From SEO and social media management to paid campaigns and content marketing, we ensure your brand reaches the right audience and converts effectively.",
    image: Four,
  },
];

// Clean concise uppercase display word for the centered vertical stack
function getStackWord(service) {
  if (service.stackTitle) return service.stackTitle.toUpperCase();
  const full = `${service.title || ""} ${service.subtitle || ""}`.toLowerCase();
  if (full.includes("web")) return "WEB DESIGN";
  if (full.includes("app")) return "APP DESIGN";
  if (full.includes("brand")) return "BRANDING";
  if (full.includes("digital") || full.includes("market")) return "MARKETING";
  return (service.title || "").replace(/[&]/g, "").trim().toUpperCase();
}

// Organic hand-drawn thin oval framing "sync."
const SYNC_OVAL_PATH =
  "M 18 4 C 52 -1, 108 1, 117 17 C 125 32, 96 44, 58 43 C 20 42, -2 32, 3 16 C 7 5, 38 1, 86 3";

const TaglineBlock = ({ ovalPathRef, taglineRef }) => (
  <div ref={taglineRef} className="strategic-tagline-wrap">
    <p className="strategic-tagline">
      <span className="strategic-tagline-line">Each essential.</span>
      <span className="strategic-tagline-line">
        Each in{" "}
        <span className="strategic-sync-wrap">
          sync.
          <svg
            className="strategic-sync-oval"
            viewBox="0 0 120 46"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path ref={ovalPathRef} d={SYNC_OVAL_PATH} />
          </svg>
        </span>
      </span>
    </p>
  </div>
);

export default function StrategicSection({ services = DEFAULT_SERVICES }) {
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const wordRefs = useRef([]);
  const wordHighlightRefs = useRef([]);
  const cardRefs = useRef([]);
  const taglineRef = useRef(null);
  const ovalPathRef = useRef(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const pillars = useMemo(() => {
    const source = services && services.length > 0 ? services : DEFAULT_SERVICES;
    return source.map((service, index) => {
      const heading = [service.title, service.subtitle]
        .filter(Boolean)
        .join(" ")
        .trim();
      return {
        id: service.route || `service-${index}`,
        word: getStackWord(service),
        // Alternate sides: RIGHT -> LEFT -> RIGHT -> LEFT
        side: index % 2 === 0 ? "right" : "left",
        heading,
        description: service.description,
        image: service.image,
        route: service.route,
        alt: heading,
      };
    });
  }, [services]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    if (mq.addEventListener) {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  useEffect(() => {
    if (
      prefersReducedMotion ||
      !sectionRef.current ||
      !stageRef.current ||
      pillars.length === 0
    ) {
      return undefined;
    }

    const mm = gsap.matchMedia();
    let ovalIntroTween = null;

    const buildTimeline = (scrollDistance, isMobile) => {
      const ctx = gsap.context(() => {
        const words = wordRefs.current.slice(0, pillars.length).filter(Boolean);
        const highlights = wordHighlightRefs.current
          .slice(0, pillars.length)
          .filter(Boolean);
        const cards = cardRefs.current.slice(0, pillars.length).filter(Boolean);
        const taglineEl = taglineRef.current;
        const ovalPath = ovalPathRef.current;

        // Measure exact SVG oval path length & draw once as section enters viewport
        let ovalLength = 300;
        if (ovalPath && typeof ovalPath.getTotalLength === "function") {
          ovalLength = ovalPath.getTotalLength();
          gsap.set(ovalPath, {
            strokeDasharray: ovalLength,
            strokeDashoffset: ovalLength,
            opacity: 1,
          });

          ScrollTrigger.create({
            trigger: sectionRef.current,
            start: "top 85%",
            once: true,
            onEnter: () => {
              ovalIntroTween = gsap.to(ovalPath, {
                strokeDashoffset: 0,
                duration: 0.8,
                ease: "power2.out",
              });
            },
          });
        }

        // Opening frame matches reference Frame 1:
        // All 4 service titles AND tagline start at full bright white
        gsap.set(words, { opacity: 1, force3D: true });
        gsap.set(highlights, {
          scaleX: 0,
          transformOrigin: "left center",
          force3D: true,
        });
        if (taglineEl) {
          gsap.set(taglineEl, { opacity: 1, force3D: true });
        }

        const getStartY = (card) =>
          Math.max(
            window.innerHeight * 0.62 + (card?.offsetHeight || 380) * 0.6,
            580
          );
        const getEndY = (card) =>
          -Math.max(
            window.innerHeight * 0.62 + (card?.offsetHeight || 380) * 0.6,
            580
          );

        // Place all cards cleanly off-screen below viewport
        cards.forEach((card) => {
          gsap.set(card, {
            xPercent: isMobile ? -50 : 0,
            yPercent: -50,
            y: getStartY(card),
            opacity: 1,
            force3D: true,
          });
        });

        const DIM_OPACITY = 0.22;
        const CARD_DUR = 2.8;
        const STAGE_STEP = 2.7;
        const FIRST_START = 0.25;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: `+=${scrollDistance}`,
            pin: stageRef.current,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Brief opening hold showing all 4 titles + tagline in pure bright white
        tl.to({}, { duration: FIRST_START }, 0);

        // While Card 1 travels bottom -> top, all other titles + tagline (with oval)
        // fade slowly & linearly from 1 -> 0.22 (exact Brikken+Co fade curve)
        const nonFirstWords = words.slice(1);
        if (nonFirstWords.length > 0) {
          tl.to(
            nonFirstWords,
            { opacity: DIM_OPACITY, duration: 1.95, ease: "none" },
            FIRST_START
          );
        }
        if (taglineEl) {
          tl.to(
            taglineEl,
            { opacity: DIM_OPACITY, duration: 1.85, ease: "none" },
            FIRST_START
          );
        }

        // Scroll-driven card travel + slow overlapping cross-fades for all services
        cards.forEach((card, idx) => {
          const cardStart = FIRST_START + idx * STAGE_STEP;

          // Card glides continuously bottom -> top on its alternating side (R -> L -> R -> L)
          if (card) {
            tl.fromTo(
              card,
              {
                xPercent: isMobile ? -50 : 0,
                yPercent: -50,
                y: () => getStartY(card),
              },
              {
                xPercent: isMobile ? -50 : 0,
                yPercent: -50,
                y: () => getEndY(card),
                duration: CARD_DUR,
                ease: "none",
              },
              cardStart
            );
          }

          // Subtle highlight wipe aligned to active word
          if (highlights[idx]) {
            tl.fromTo(
              highlights[idx],
              { scaleX: 0, transformOrigin: "left center" },
              { scaleX: 1, duration: 0.8, ease: "sine.inOut" },
              cardStart + (idx === 0 ? 0 : 0.1)
            ).to(
              highlights[idx],
              {
                scaleX: 0,
                transformOrigin: "right center",
                duration: 0.8,
                ease: "sine.inOut",
              },
              cardStart + CARD_DUR - 0.8
            );
          }

          // Overlapping cross-fade to next service title as next card enters from bottom
          if (idx < cards.length - 1) {
            const transitionStart = cardStart + STAGE_STEP - 0.3;
            tl.to(
              words[idx],
              { opacity: DIM_OPACITY, duration: 1.25, ease: "sine.inOut" },
              transitionStart
            ).to(
              words[idx + 1],
              { opacity: 1, duration: 1.25, ease: "sine.inOut" },
              transitionStart + 0.2
            );
          }
        });

        // Finale: As final card clears center/top, all earlier titles + tagline
        // slowly fade back IN together (0.22 -> 1), mirroring Frame 1
        const lastStart = FIRST_START + (cards.length - 1) * STAGE_STEP;
        const finaleStart = lastStart + CARD_DUR - 0.5;
        const nonLastWords = words.slice(0, -1);

        if (nonLastWords.length > 0) {
          tl.to(
            nonLastWords,
            { opacity: 1, duration: 1.45, ease: "none" },
            finaleStart
          );
        }
        if (taglineEl) {
          tl.to(
            taglineEl,
            { opacity: 1, duration: 1.45, ease: "none" },
            finaleStart
          );
        }

        // Comfortable breathing hold before releasing pin naturally
        tl.to({}, { duration: 0.7 }, finaleStart + 1.45);
      }, sectionRef);

      return () => {
        if (ovalIntroTween) ovalIntroTween.kill();
        ctx.revert();
      };
    };

    const desktopScroll = `${Math.max(480, pillars.length * 145)}%`;
    const mobileScroll = `${Math.max(420, pillars.length * 125)}%`;

    // Desktop & laptop
    mm.add("(min-width: 901px)", () => buildTimeline(desktopScroll, false));
    // Mobile & tablet
    mm.add("(max-width: 900px)", () => buildTimeline(mobileScroll, true));

    return () => {
      if (ovalIntroTween) ovalIntroTween.kill();
      mm.revert();
    };
  }, [prefersReducedMotion, pillars]);

  const handleCardClick = (route) => {
    if (route) navigate(route);
  };

  // Accessible static layout for prefers-reduced-motion users
  if (prefersReducedMotion) {
    return (
      <section
        className="strategic-reduced"
        aria-label="Our core services"
      >
        <div className="strategic-reduced-inner">
          <div className="strategic-reduced-head">
            <div className="strategic-center-stack">
              <div className="strategic-words-group">
                {pillars.map((pillar) => (
                  <h2 key={pillar.id} className="strategic-word-text">
                    {pillar.word}
                  </h2>
                ))}
              </div>
              <TaglineBlock />
            </div>
          </div>

          <div className="strategic-reduced-grid">
            {pillars.map((pillar) => (
              <article
                key={pillar.id}
                className="strategic-reduced-card"
                onClick={() => handleCardClick(pillar.route)}
                style={{ cursor: pillar.route ? "pointer" : "default" }}
              >
                <div className="strategic-card-media">
                  <img src={pillar.image} alt={pillar.alt} />
                </div>
                <p className="strategic-reduced-kicker">{pillar.word}</p>
                <h3 className="strategic-card-heading">{pillar.heading}</h3>
                <p className="strategic-card-desc">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="strategic-section bg-black text-white"
      aria-label="Our Services: Web Design, App Design, Branding, and Digital Marketing"
    >
      <div ref={stageRef} className="strategic-stage">
        {/* Subtle geometric crosshair & concentric rings backdrop */}
        <div className="strategic-reticle" aria-hidden="true">
          <span className="strategic-circle strategic-circle--outer" />
          <span className="strategic-circle strategic-circle--inner" />
          <span className="strategic-axis-v" />
          <span className="strategic-axis-h" />
          <span className="strategic-axis-arrow strategic-axis-arrow--left" />
          <span className="strategic-axis-arrow strategic-axis-arrow--right" />
        </div>

        {/* Fixed centered vertical stack of all 4 services */}
        <div className="strategic-center-stack">
          <div className="strategic-words-group">
            {pillars.map((pillar, i) => (
              <div
                key={pillar.id}
                ref={(el) => {
                  wordRefs.current[i] = el;
                }}
                className="strategic-word-row"
              >
                <span
                  ref={(el) => {
                    wordHighlightRefs.current[i] = el;
                  }}
                  className="strategic-word-highlight"
                  aria-hidden="true"
                />
                <h2 className="strategic-word-text">{pillar.word}</h2>
              </div>
            ))}
          </div>

          <TaglineBlock taglineRef={taglineRef} ovalPathRef={ovalPathRef} />
        </div>

        {/* Scroll-driven service cards gliding bottom -> top (RIGHT -> LEFT -> RIGHT -> LEFT) */}
        <div className="strategic-cards-layer">
          {pillars.map((pillar, i) => (
            <article
              key={pillar.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={`strategic-card strategic-card--${pillar.side}`}
              onClick={() => handleCardClick(pillar.route)}
              role={pillar.route ? "link" : undefined}
              tabIndex={pillar.route ? 0 : undefined}
              onKeyDown={(e) => {
                if (pillar.route && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  handleCardClick(pillar.route);
                }
              }}
            >
              <div className="strategic-card-media">
                <img src={pillar.image} alt={pillar.alt} />
              </div>
              <div className="strategic-card-body">
                <h3 className="strategic-card-heading">{pillar.heading}</h3>
                <p className="strategic-card-desc">{pillar.description}</p>
                {pillar.route && (
                  <span className="strategic-card-cta">
                    Explore Service <span aria-hidden="true">→</span>
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
