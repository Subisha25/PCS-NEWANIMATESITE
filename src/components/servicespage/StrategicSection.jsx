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
    let ovalTween = null;
    let ovalDrawn = false;

    const buildTimeline = (scrollDistance, isMobile) => {
      const ctx = gsap.context(() => {
        const words = wordRefs.current.filter(Boolean);
        const highlights = wordHighlightRefs.current.filter(Boolean);
        const cards = cardRefs.current.filter(Boolean);
        const taglineEl = taglineRef.current;
        const ovalPath = ovalPathRef.current;

        // Measure exact SVG oval path length for smooth 0.8s stroke draw
        let ovalLength = 300;
        if (ovalPath && typeof ovalPath.getTotalLength === "function") {
          ovalLength = ovalPath.getTotalLength();
          gsap.set(ovalPath, {
            strokeDasharray: ovalLength,
            strokeDashoffset: ovalLength,
            opacity: 0.35,
          });
        }

        // Opening frame matches screenshot 1: all 3 words bright white, tagline subtle
        gsap.set(words, { opacity: 1, force3D: true });
        gsap.set(highlights, {
          scaleX: 0,
          transformOrigin: "left center",
          force3D: true,
        });
        if (taglineEl) {
          gsap.set(taglineEl, { opacity: 0.24, force3D: true });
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

        const triggerOval = (shouldDraw) => {
          if (!ovalPath || shouldDraw === ovalDrawn) return;
          ovalDrawn = shouldDraw;
          if (ovalTween) ovalTween.kill();

          if (shouldDraw) {
            ovalTween = gsap.to(ovalPath, {
              strokeDashoffset: 0,
              opacity: 1,
              duration: 0.8,
              ease: "power2.out",
              overwrite: "auto",
            });
          } else {
            ovalTween = gsap.to(ovalPath, {
              strokeDashoffset: ovalLength,
              opacity: 0.35,
              duration: 0.35,
              ease: "power2.in",
              overwrite: "auto",
            });
          }
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: `+=${scrollDistance}`,
            pin: stageRef.current,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              // Draw SVG oval smoothly over 0.8s once the finale begins
              triggerOval(self.progress >= 0.82);
            },
          },
        });

        // Subtle opening hold showing all 3 words in pure bright white
        tl.to({}, { duration: 0.45 }, 0);

        // Continuous bottom -> top travel timing for each content card
        const stages = [
          { idx: 0, cardStart: 0.4, cardDur: 2.35, focusStart: 0.4, focusEnd: 2.55 },
          { idx: 1, cardStart: 2.45, cardDur: 2.35, focusStart: 2.55, focusEnd: 4.7 },
          { idx: 2, cardStart: 4.5, cardDur: 2.35, focusStart: 4.7, focusEnd: 6.85 },
        ];

        // Dim non-active words cleanly as Stage 1 begins
        tl.to(
          [words[1], words[2]],
          { opacity: 0.18, duration: 0.42, ease: "power2.out" },
          0.38
        );

        stages.forEach(({ idx, cardStart, cardDur, focusStart, focusEnd }) => {
          const card = cards[idx];
          const word = words[idx];
          const highlight = highlights[idx];

          // Focus active word bright white + wipe translucent highlight behind it
          if (idx > 0) {
            tl.to(
              word,
              { opacity: 1, duration: 0.4, ease: "power2.out" },
              focusStart - 0.15
            );
          }

          tl.fromTo(
            highlight,
            { scaleX: 0, transformOrigin: "left center" },
            { scaleX: 1, duration: 0.45, ease: "power2.out" },
            focusStart
          );

          // Card glides continuously from BELOW viewport upward past center & out the TOP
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
                duration: cardDur,
                ease: "none",
              },
              cardStart
            );
          }

          // Release highlight & dim word smoothly as next stage takes over
          tl.to(
            highlight,
            { scaleX: 0, transformOrigin: "right center", duration: 0.35, ease: "power2.in" },
            focusEnd - 0.25
          );

          if (idx < stages.length - 1) {
            tl.to(
              word,
              { opacity: 0.18, duration: 0.38, ease: "power2.inOut" },
              focusEnd - 0.2
            );
          }
        });

        // Finale: All 3 words brighten back together + tagline & SVG oval reveal
        tl.to(
          [words[0], words[1], words[2]],
          { opacity: 1, duration: 0.65, ease: "power2.out" },
          6.85
        );

        if (taglineEl) {
          tl.to(
            taglineEl,
            { opacity: 1, duration: 0.65, ease: "power2.out" },
            6.9
          );
        }

        // Comfortable closing hold before releasing pin naturally
        tl.to({}, { duration: 1.1 }, 7.55);
      }, sectionRef);

      return () => {
        if (ovalTween) ovalTween.kill();
        ovalDrawn = false;
        ctx.revert();
      };
    };

    // Desktop & laptop
    mm.add("(min-width: 901px)", () => buildTimeline("420%", false));
    // Mobile & tablet
    mm.add("(max-width: 900px)", () => buildTimeline("380%", true));

    return () => {
      if (ovalTween) ovalTween.kill();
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
