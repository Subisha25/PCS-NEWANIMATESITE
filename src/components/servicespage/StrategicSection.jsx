import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import strategyImg from "../assets/services/strategic/strategy.jpg";
import brandImg from "../assets/services/strategic/brand.jpg";
import productImg from "../assets/services/strategic/product.jpg";
import "./StrategicSection.css";

gsap.registerPlugin(ScrollTrigger);

export const STRATEGIC_PILLARS = [
  {
    id: "strategy",
    word: "STRATEGY",
    side: "right",
    heading: "Strategic Thinking",
    description:
      "Building a clear direction and strategy for business growth.",
    image: strategyImg,
    alt: "Strategic growth roadmap and direction presentation",
  },
  {
    id: "brand",
    word: "BRAND",
    side: "left",
    heading: "Brand Identity",
    description: "Creating a unique identity that connects with people.",
    image: brandImg,
    alt: "Editorial brand identity case study layout",
  },
  {
    id: "product",
    word: "PRODUCT",
    side: "right",
    heading: "Product Experience",
    description: "Designing meaningful products and seamless experiences.",
    image: productImg,
    alt: "Modern digital product interface showcase",
  },
];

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

export default function StrategicSection() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const wordRefs = useRef([]);
  const wordHighlightRefs = useRef([]);
  const cardRefs = useRef([]);
  const taglineRef = useRef(null);
  const ovalPathRef = useRef(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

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
    if (prefersReducedMotion || !sectionRef.current || !stageRef.current) {
      return undefined;
    }

    const mm = gsap.matchMedia();
    let ovalIntroTween = null;

    const buildTimeline = (scrollDistance, isMobile) => {
      const ctx = gsap.context(() => {
        const words = wordRefs.current.filter(Boolean);
        const highlights = wordHighlightRefs.current.filter(Boolean);
        const cards = cardRefs.current.filter(Boolean);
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
        // All 3 words AND "Each essential. Each in sync." start at full bright white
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
          Math.max(window.innerHeight * 0.62 + (card?.offsetHeight || 360) * 0.6, 560);
        const getEndY = (card) =>
          -Math.max(window.innerHeight * 0.62 + (card?.offsetHeight || 360) * 0.6, 560);

        // Place all 3 cards cleanly off-screen below viewport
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

        // Subtle opening hold showing all 3 words + tagline bright white (Frame 1)
        tl.to({}, { duration: 0.25 }, 0);

        // Continuous bottom -> top travel synced directly with smooth gradual fades
        const stages = [
          { idx: 0, cardStart: 0.25, cardDur: 2.8 },
          { idx: 1, cardStart: 2.95, cardDur: 2.8 },
          { idx: 2, cardStart: 5.65, cardDur: 2.8 },
        ];

        // Frame 2 -> Frame 6: While Card 1 glides from bottom to top,
        // BRAND, PRODUCT, and the tagline (with oval) slowly & linearly fade 1 -> 0.22
        tl.to(
          [words[1], words[2]],
          { opacity: DIM_OPACITY, duration: 1.95, ease: "none" },
          0.25
        );
        if (taglineEl) {
          tl.to(
            taglineEl,
            { opacity: DIM_OPACITY, duration: 1.85, ease: "none" },
            0.25
          );
        }

        // Scroll-driven card travel (bottom -> top)
        stages.forEach(({ idx, cardStart, cardDur }) => {
          const card = cards[idx];
          if (!card) return;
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
              duration: cardDur,
              ease: "none",
            },
            cardStart
          );
        });

        // Subtle highlight wipe aligned to each active word
        tl.fromTo(
          highlights[0],
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.8, ease: "sine.inOut" },
          0.25
        ).to(
          highlights[0],
          { scaleX: 0, transformOrigin: "right center", duration: 0.8, ease: "sine.inOut" },
          2.25
        );

        // Stage 1 -> Stage 2 slow overlapping cross-fade (STRATEGY 1->0.22, BRAND 0.22->1)
        tl.to(
          words[0],
          { opacity: DIM_OPACITY, duration: 1.25, ease: "sine.inOut" },
          2.65
        ).to(
          words[1],
          { opacity: 1, duration: 1.25, ease: "sine.inOut" },
          2.85
        );

        tl.fromTo(
          highlights[1],
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.8, ease: "sine.inOut" },
          3.05
        ).to(
          highlights[1],
          { scaleX: 0, transformOrigin: "right center", duration: 0.8, ease: "sine.inOut" },
          4.95
        );

        // Stage 2 -> Stage 3 slow overlapping cross-fade (BRAND 1->0.22, PRODUCT 0.22->1)
        tl.to(
          words[1],
          { opacity: DIM_OPACITY, duration: 1.25, ease: "sine.inOut" },
          5.35
        ).to(
          words[2],
          { opacity: 1, duration: 1.25, ease: "sine.inOut" },
          5.55
        );

        tl.fromTo(
          highlights[2],
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.8, ease: "sine.inOut" },
          5.75
        ).to(
          highlights[2],
          { scaleX: 0, transformOrigin: "right center", duration: 0.8, ease: "sine.inOut" },
          7.65
        );

        // Finale: As Card 3 exits past center/top, STRATEGY, BRAND & tagline
        // all slowly fade back IN together (0.22 -> 1), mirroring Frame 1
        tl.to(
          [words[0], words[1]],
          { opacity: 1, duration: 1.45, ease: "none" },
          7.95
        );
        if (taglineEl) {
          tl.to(
            taglineEl,
            { opacity: 1, duration: 1.45, ease: "none" },
            7.95
          );
        }

        // Gentle breathing hold before releasing pin naturally
        tl.to({}, { duration: 0.7 }, 9.4);
      }, sectionRef);

      return () => {
        if (ovalIntroTween) ovalIntroTween.kill();
        ctx.revert();
      };
    };

    // Desktop & laptop
    mm.add("(min-width: 901px)", () => buildTimeline("480%", false));
    // Mobile & tablet
    mm.add("(max-width: 900px)", () => buildTimeline("420%", true));

    return () => {
      if (ovalIntroTween) ovalIntroTween.kill();
      mm.revert();
    };
  }, [prefersReducedMotion]);

  // Accessible static layout for prefers-reduced-motion users
  if (prefersReducedMotion) {
    return (
      <section
        className="strategic-reduced"
        aria-label="Strategy, Brand, and Product approach"
      >
        <div className="strategic-reduced-inner">
          <div className="strategic-reduced-head">
            <div className="strategic-center-stack">
              <div className="strategic-words-group">
                {STRATEGIC_PILLARS.map((pillar) => (
                  <h2 key={pillar.id} className="strategic-word-text">
                    {pillar.word}
                  </h2>
                ))}
              </div>
              <TaglineBlock />
            </div>
          </div>

          <div className="strategic-reduced-grid">
            {STRATEGIC_PILLARS.map((pillar) => (
              <article key={pillar.id} className="strategic-reduced-card">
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
      aria-label="Strategic Approach: Strategy, Brand, and Product"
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

        {/* Fixed centered vertical stack matching reference */}
        <div className="strategic-center-stack">
          <div className="strategic-words-group">
            {STRATEGIC_PILLARS.map((pillar, i) => (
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

        {/* Scroll-driven content cards gliding smoothly bottom -> top */}
        <div className="strategic-cards-layer">
          {STRATEGIC_PILLARS.map((pillar, i) => (
            <article
              key={pillar.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={`strategic-card strategic-card--${pillar.side}`}
            >
              <div className="strategic-card-media">
                <img src={pillar.image} alt={pillar.alt} />
              </div>
              <div className="strategic-card-body">
                <h3 className="strategic-card-heading">{pillar.heading}</h3>
                <p className="strategic-card-desc">{pillar.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
