import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";
import "./feedback.css";
import tagicon from "../assets/allheadingicon/feedbackicon.webp";
import quote from "../assets/quote.svg";
import leftarrow from "../assets/leftarrow.svg";
import rightarrow from "../assets/rightarrow.svg";
import CommonTopTag from "../common/toptag";

gsap.registerPlugin(ScrollTrigger);

const reviewsData = [
  {
    text: "The Lhome project was executed beautifully. The team understood our vision for a modern and welcoming home platform and delivered a clean, user-friendly website. From layout to performance, everything feels perfect.",
    name: "Tony Rosario",
    role: "Rio business solutions",
  },
  {
    text: "The Nibras project was handled with great clarity and professionalism. The team understood our startup requirements perfectly and delivered a high-quality product on time. The overall experience was smooth and stress-free.",
    name: "Nausheen",
    role: "Nibras",
  },
  {
    text: "The World Tamil Siragam project was handled with great responsibility and cultural understanding. The team was highly responsive and ensured every stage of development aligned with our vision. The final outcome met all our expectations.",
    name: "Gopi Ramesh",
    role: "World Tamil Siragam",
  },
  {
    text: "The Grace Cabs project stood out for its strong development approach and attention to detail. The booking flow, performance, and UI were well optimized, making the platform smooth and reliable for users.",
    name: "Robert Jeyakumar",
    role: "Grace Cabs",
  },
];

// Normalized timeline checkpoints (in timeline seconds)
const T_COUNT_END = 1.1;
const T_STAGE1_HOLD_END = 1.65;
const T_MOVE_END = 3.0;
const T_REVEAL_END = 4.0;
const T_SLIDE_HOLD = 0.85;
const T_SLIDE_TRANS = 1.0;

const FeedbackSection = () => {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const headerRef = useRef(null);
  const statAnchorRef = useRef(null);
  const numberRef = useRef(null);
  const ctaRef = useRef(null);
  const dividerLineRef = useRef(null);
  const rightRef = useRef(null);
  const slideRefs = useRef([]);
  const stRef = useRef(null);
  const isPinnedRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);

  // Desktop 4-stage pinned scroll choreography
  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const header = headerRef.current;
    const statAnchor = statAnchorRef.current;
    const numberEl = numberRef.current;
    const ctaEl = ctaRef.current;
    const dividerLine = dividerLineRef.current;
    const rightEl = rightRef.current;

    if (
      !section ||
      !viewport ||
      !header ||
      !statAnchor ||
      !numberEl ||
      !ctaEl ||
      !dividerLine ||
      !rightEl
    ) {
      return undefined;
    }

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1025px) and (prefers-reduced-motion: no-preference)",
      () => {
        isPinnedRef.current = true;
        const slides = slideRefs.current.filter(Boolean);
        const total = slides.length;
        if (total < 2) return undefined;

        // Compute dynamic delta from statAnchor's resting left position to dead-center of visible safe viewport
        const getCenterDelta = () => {
          const prevTr = statAnchor.style.transform;
          statAnchor.style.transform = "none";
          const vRect = viewport.getBoundingClientRect();
          const sRect = statAnchor.getBoundingClientRect();
          statAnchor.style.transform = prevTr;

          const vCenterX = vRect.left + vRect.width * 0.5;
          const vCenterY = vRect.top + vRect.height * 0.5;
          const sCenterX = sRect.left + sRect.width * 0.5;
          const sCenterY = sRect.top + sRect.height * 0.5;

          return {
            x: Math.round(vCenterX - sCenterX),
            y: Math.round(vCenterY - sCenterY),
          };
        };

        // Initial Stage 1 state: ONLY giant centered 0+ -> 10+ visible
        const initialDelta = getCenterDelta();
        numberEl.textContent = "0+";
        gsap.set(statAnchor, {
          x: initialDelta.x,
          y: initialDelta.y,
          scale: 1.85,
          transformOrigin: "center center",
        });
        gsap.set(header, { opacity: 0, y: -24 });
        gsap.set(ctaEl, { opacity: 0, y: 18, pointerEvents: "none" });
        gsap.set(dividerLine, { scaleY: 0, transformOrigin: "top center" });
        gsap.set(rightEl, { opacity: 0, y: 28, pointerEvents: "none" });
        slides.forEach((slide, i) => {
          gsap.set(slide, {
            yPercent: i === 0 ? 0 : 66,
            opacity: i === 0 ? 1 : 0,
            pointerEvents: i === 0 ? "auto" : "none",
          });
        });

        // Precompute exact normalized stop points for manual dot/arrow targeting
        const stepTimes = [];
        let tCursor = T_REVEAL_END + T_SLIDE_HOLD * 0.5;
        for (let i = 0; i < total; i++) {
          stepTimes.push(tCursor);
          if (i < total - 1) tCursor += T_SLIDE_TRANS + T_SLIDE_HOLD;
        }
        const totalDuration =
          T_REVEAL_END +
          T_SLIDE_HOLD +
          (total - 1) * (T_SLIDE_TRANS + T_SLIDE_HOLD);
        const stepStops = stepTimes.map((t) =>
          Math.max(0, Math.min(1, t / totalDuration))
        );
        const countEndProgress = T_COUNT_END / totalDuration;

        // Deterministic count sync — stays accurate on scroll, reverse scroll, AND resize refresh
        const syncNumberFromProgress = (p) => {
          if (!numberEl) return;
          if (p >= countEndProgress) {
            numberEl.textContent = "10+";
            return;
          }
          const t = Math.max(0, Math.min(1, p / countEndProgress));
          const eased = 1 - Math.pow(1 - t, 2);
          numberEl.textContent = `${Math.round(eased * 10)}+`;
        };

        const scrollDistance = 4600;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: `+=${scrollDistance}`,
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: -1,
            onRefresh: (self) => {
              syncNumberFromProgress(self.progress);
            },
            onUpdate: (self) => {
              const p = self.progress;
              syncNumberFromProgress(p);
              if (p < stepStops[0]) {
                setActiveIndex((prev) => (prev === 0 ? prev : 0));
                return;
              }
              let closest = 0;
              let minDist = Infinity;
              for (let i = 0; i < stepStops.length; i++) {
                const d = Math.abs(p - stepStops[i]);
                if (d < minDist) {
                  minDist = d;
                  closest = i;
                }
              }
              setActiveIndex((prev) => (prev === closest ? prev : closest));
            },
          },
        });

        // ---- STAGE 1 (0 -> 1.65): Giant centered 0+ -> 10+ introduction ----
        // Hold space for deterministic count-up (handled by syncNumberFromProgress)
        tl.to({}, { duration: T_STAGE1_HOLD_END }, 0);

        // ---- STAGE 2 (1.65 -> 3.0): Smooth glide from center to left ----
        tl.fromTo(
          statAnchor,
          {
            x: () => getCenterDelta().x,
            y: () => getCenterDelta().y,
            scale: 1.85,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            duration: T_MOVE_END - T_STAGE1_HOLD_END,
            ease: "power2.inOut",
          },
          T_STAGE1_HOLD_END
        );

        // CTA enters gracefully right as 10+ settles on the left
        tl.to(
          ctaEl,
          {
            opacity: 1,
            y: 0,
            pointerEvents: "auto",
            duration: 0.55,
            ease: "power2.out",
          },
          T_MOVE_END - 0.35
        );

        // ---- STAGE 3 (3.0 -> 4.0): Heading, divider & first review enter and center ----
        tl.to(
          header,
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: "power2.out",
          },
          T_MOVE_END
        );
        tl.to(
          dividerLine,
          {
            scaleY: 1,
            duration: 0.7,
            ease: "power2.out",
          },
          T_MOVE_END + 0.1
        );
        tl.to(
          rightEl,
          {
            opacity: 1,
            y: 0,
            pointerEvents: "auto",
            duration: 0.75,
            ease: "power2.out",
          },
          T_MOVE_END + 0.2
        );

        // ---- STAGE 4 (4.85 -> end): Vertical bottom-to-top testimonial transitions ----
        let at = T_REVEAL_END + T_SLIDE_HOLD;
        for (let i = 0; i < total - 1; i++) {
          const outSlide = slides[i];
          const inSlide = slides[i + 1];

          tl.to(
            outSlide,
            {
              yPercent: -66,
              duration: T_SLIDE_TRANS,
              ease: "power2.inOut",
              pointerEvents: "none",
            },
            at
          );
          tl.to(
            outSlide,
            {
              opacity: 0,
              duration: T_SLIDE_TRANS * 0.48,
              ease: "power2.out",
            },
            at
          );

          tl.fromTo(
            inSlide,
            { yPercent: 66, pointerEvents: "none" },
            {
              yPercent: 0,
              duration: T_SLIDE_TRANS,
              ease: "power2.inOut",
              pointerEvents: "auto",
            },
            at
          );
          tl.fromTo(
            inSlide,
            { opacity: 0 },
            {
              opacity: 1,
              duration: T_SLIDE_TRANS * 0.54,
              ease: "power2.out",
            },
            at + T_SLIDE_TRANS * 0.44
          );

          at += T_SLIDE_TRANS + T_SLIDE_HOLD;
        }

        // Trailing hold so final review stays centered & readable before unpinning
        tl.to({}, { duration: T_SLIDE_HOLD }, at - T_SLIDE_HOLD);

        stRef.current = { st: tl.scrollTrigger, stops: stepStops };

        // Sync trigger measurements after all upstream pinned sections settle
        ScrollTrigger.sort();
        const refreshAll = () => {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
        };
        const rafId = requestAnimationFrame(refreshAll);
        const timerId = setTimeout(refreshAll, 900);
        window.addEventListener("load", refreshAll);

        return () => {
          cancelAnimationFrame(rafId);
          clearTimeout(timerId);
          window.removeEventListener("load", refreshAll);
          isPinnedRef.current = false;
          stRef.current = null;
          numberEl.textContent = "10+";
          gsap.set(
            [statAnchor, header, ctaEl, dividerLine, rightEl, ...slides],
            { clearProps: "all" }
          );
        };
      }
    );

    return () => {
      mm.revert();
    };
  }, []);

  const goToIndex = useCallback((target) => {
    const clamped =
      ((target % reviewsData.length) + reviewsData.length) % reviewsData.length;

    if (isPinnedRef.current && stRef.current?.st) {
      const { st, stops } = stRef.current;
      const targetY = st.start + (st.end - st.start) * (stops[clamped] ?? 0);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }

    setActiveIndex(clamped);
  }, []);

  const formattedIndex = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(reviewsData.length).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      className="feedback-section pcs-fb-section"
      id="client-feedback"
    >
      {/* Safe full-viewport area positioned cleanly below the fixed navbar */}
      <div ref={viewportRef} className="pcs-fb-viewport">
        <div className="pcs-fb-inner">
          {/* TOP HEADER */}
          <div ref={headerRef} className="pcs-fb-header">
            <CommonTopTag text="Feed Back" icon={tagicon} />
            <h2 className="pcs-fb-heading">
              Real reviews <span className="pcs-fb-italic">from real</span>{" "}
              people!
            </h2>
          </div>

          {/* TWO-COLUMN BODY */}
          <div className="pcs-fb-body">
            {/* LEFT: 10+ HAPPY CLIENTS (starts giant centered -> glides left -> fixed) */}
            <aside className="pcs-fb-left">
              <div ref={statAnchorRef} className="pcs-fb-stat-wrap">
                <div className="pcs-fb-orbit" aria-hidden="true">
                  <span className="pcs-fb-ring" />
                  <span className="pcs-fb-dot pcs-fb-dot-1" />
                  <span className="pcs-fb-dot pcs-fb-dot-2" />
                  <span className="pcs-fb-dot pcs-fb-dot-3" />
                </div>

                <div className="pcs-fb-stat-content">
                  <h1 ref={numberRef} className="pcs-fb-number">
                    10+
                  </h1>
                  <p className="pcs-fb-label">Happy Clients</p>
                </div>
              </div>

              <div ref={ctaRef} className="pcs-fb-cta-wrap">
                <Link
                  to="/contact"
                  state={{ mode: "work" }}
                  className="pcs-fb-discuss-link"
                >
                  <button type="button" className="pcs-fb-discuss-btn">
                    <span className="pcs-fb-circle-arrow" aria-hidden="true">
                      <img src={rightarrow} alt="" />
                    </span>
                    <span>Let’s Discuss</span>
                  </button>
                </Link>
              </div>
            </aside>

            {/* ANIMATED VERTICAL DIVIDER */}
            <div
              ref={dividerLineRef}
              className="pcs-fb-vdivider"
              aria-hidden="true"
            />

            {/* RIGHT: CENTERED SCROLL-DRIVEN TESTIMONIAL STAGE */}
            <div ref={rightRef} className="pcs-fb-right">
              <div className="pcs-fb-top-meta">
                <div className="pcs-fb-quote" aria-hidden="true">
                  <img src={quote} alt="" />
                </div>

                <div className="pcs-fb-counter" aria-live="polite">
                  <span className="pcs-fb-counter-current">
                    {formattedIndex}
                  </span>
                  <span className="pcs-fb-counter-sep">/</span>
                  <span className="pcs-fb-counter-total">{formattedTotal}</span>
                </div>
              </div>

              <div className="pcs-fb-stage">
                {reviewsData.map((review, i) => {
                  const isActive = i === activeIndex;
                  return (
                    <article
                      key={review.name}
                      ref={(el) => {
                        slideRefs.current[i] = el;
                      }}
                      className={`pcs-fb-slide ${isActive ? "is-active" : ""}`}
                      aria-hidden={!isActive}
                    >
                      <p className="pcs-fb-review">{review.text}</p>

                      <div className="pcs-fb-divider" aria-hidden="true" />

                      <div className="pcs-fb-profile">
                        <div className="pcs-fb-avatar" aria-hidden="true">
                          {review.name.charAt(0)}
                        </div>
                        <div className="pcs-fb-profile-meta">
                          <h4 className="pcs-fb-name">{review.name}</h4>
                          <span className="pcs-fb-role">{review.role}</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* INDICATORS & MANUAL ARROWS */}
              <div className="pcs-fb-controls">
                <div
                  className="pcs-fb-dots"
                  role="tablist"
                  aria-label="Client testimonials"
                >
                  {reviewsData.map((review, i) => {
                    const isActive = i === activeIndex;
                    return (
                      <button
                        key={review.name}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`View testimonial ${i + 1} from ${review.name}`}
                        className={`pcs-fb-dot-btn ${isActive ? "is-active" : ""}`}
                        onClick={() => goToIndex(i)}
                      />
                    );
                  })}
                </div>

                <div className="pcs-fb-arrows">
                  <button
                    type="button"
                    className="pcs-fb-arrow-btn"
                    aria-label="Previous testimonial"
                    onClick={() => goToIndex(activeIndex - 1)}
                  >
                    <img src={leftarrow} alt="" />
                  </button>
                  <button
                    type="button"
                    className="pcs-fb-arrow-btn"
                    aria-label="Next testimonial"
                    onClick={() => goToIndex(activeIndex + 1)}
                  >
                    <img src={rightarrow} alt="" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeedbackSection;
