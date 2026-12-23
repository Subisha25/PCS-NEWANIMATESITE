import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import "./products.css";
import tagicon from "../assets/Group 15.svg";
import FeedbackSection from "./feedback.js";
import CommonTopTag from "../common/toptag.js";

const PRODUCTS = [
  {
    id: "billing",
    index: "01",
    shortLabel: "Billing Software",
    title: "Billing Software",
    category: "Retail POS & GST",
    description:
      "High-speed retail billing, barcode scanning, GST-compliant invoicing, inventory tracking, and live sales analytics.",
    tags: ["POS Counter", "GST Invoices", "Live Stock"],
    poster: "/images/products/billing.jpg",
    video: "/videos/products/billing.webm",
    route: "/productdetails/4",
    cta: "Explore Billing",
    accent: "#38bdf8",
  },
  {
    id: "lms",
    index: "02",
    shortLabel: "LMS",
    title: "Learning Management System (LMS)",
    category: "EdTech Platform",
    description:
      "Interactive online learning platform with structured courses, live student progress tracking, quizzes, and certifications.",
    tags: ["Course Builder", "Progress Tracking", "Student Portal"],
    poster: "/images/products/lms.jpg",
    video: "/videos/products/lms.webm",
    route: "/productdetails/7",
    cta: "Explore LMS",
    accent: "#a78bfa",
  },
  {
    id: "ecommerce",
    index: "03",
    shortLabel: "E-Commerce",
    title: "E-Commerce",
    category: "Digital Storefront",
    description:
      "Scalable online shopping experiences with smooth product browsing, smart carts, secure checkout, and order tracking.",
    tags: ["Smart Cart", "Fast Checkout", "Order Tracking"],
    poster: "/images/products/ecommerce.jpg",
    video: "/videos/products/ecommerce.webm",
    route: "/productdetails/2",
    cta: "Explore E-Commerce",
    accent: "#60a5fa",
  },
  {
    id: "custom",
    index: "04",
    shortLabel: "Custom Software",
    title: "Custom Software Solutions",
    category: "Enterprise Engineering",
    description:
      "Tailored enterprise web apps, real-time dashboards, cloud APIs, and scalable digital systems built around your workflow.",
    tags: ["Enterprise Apps", "API Systems", "Dashboards"],
    poster: "/images/products/custom.jpg",
    video: "/videos/products/custom.webm",
    route: "/products",
    cta: "Explore Solutions",
    accent: "#818cf8",
  },
];

const Products = () => {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(null);
  const [canPlayVideo, setCanPlayVideo] = useState(false);
  const videoRefs = useRef({});

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const mq = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const sync = () => setCanPlayVideo(mq.matches);
    sync();

    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", sync);
      return () => mq.removeEventListener("change", sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  const stopAndResetVideo = useCallback((id) => {
    const vid = videoRefs.current[id];
    if (!vid) return;
    try {
      vid.pause();
      vid.currentTime = 0;
    } catch {
      // Ignore media reset errors during unmount/unloaded states
    }
  }, []);

  const playPanelVideo = useCallback(
    (id) => {
      if (!canPlayVideo) return;
      const vid = videoRefs.current[id];
      if (!vid) return;
      try {
        const playPromise = vid.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      } catch {
        // Autoplay or unready video fallback keeps matched poster visible
      }
    },
    [canPlayVideo]
  );

  const handleEnter = useCallback(
    (id) => {
      Object.keys(videoRefs.current).forEach((key) => {
        if (key !== id) stopAndResetVideo(key);
      });
      setActiveId(id);
      playPanelVideo(id);
    },
    [playPanelVideo, stopAndResetVideo]
  );

  const handleLeaveAll = useCallback(() => {
    Object.keys(videoRefs.current).forEach((key) => stopAndResetVideo(key));
    setActiveId(null);
  }, [stopAndResetVideo]);

  const handlePanelClick = useCallback(
    (product) => {
      if (window.innerWidth < 1025) {
        if (activeId !== product.id) {
          handleEnter(product.id);
          return;
        }
      }
      navigate(product.route);
    },
    [activeId, handleEnter, navigate]
  );

  const handleKeyDown = useCallback(
    (e, product) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        navigate(product.route);
      }
    },
    [navigate]
  );

  return (
    <>
      <section className="products-section" id="our-products">
        <div className="pcs-prod-ambient" aria-hidden="true" />

        {/* TOP CENTER HEADER */}
        <div className="top-centers pcs-prod-header">
          <CommonTopTag
            icon={tagicon}
            text={<span className="products-tag-text">Our Products</span>}
          />

          <h2 className="titles">
            Proud wins from <span>passion</span> <br /> products
          </h2>
          <p className="pcs-prod-subtitle">
            Hover any panel to preview the product in motion and explore what powers your business.
          </p>
        </div>

        {/* OWO-INSPIRED HORIZONTAL EXPANDING PANELS */}
        <div
          className={`pcs-prod-showcase ${activeId ? "has-active" : ""}`}
          onMouseLeave={handleLeaveAll}
        >
          {PRODUCTS.map((product) => {
            const isActive = activeId === product.id;

            return (
              <article
                key={product.id}
                className={`pcs-prod-panel ${isActive ? "is-active" : ""}`}
                style={{ "--panel-accent": product.accent }}
                tabIndex={0}
                aria-label={product.title}
                onMouseEnter={() => handleEnter(product.id)}
                onFocus={() => handleEnter(product.id)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    stopAndResetVideo(product.id);
                    setActiveId((prev) => (prev === product.id ? null : prev));
                  }
                }}
                onClick={() => handlePanelClick(product)}
                onKeyDown={(e) => handleKeyDown(e, product)}
              >
                {/* MATCHED POSTER + VIDEO MEDIA LAYER */}
                <div className="pcs-prod-media">
                  <img
                    className="pcs-prod-poster"
                    src={product.poster}
                    alt={product.title}
                    loading="lazy"
                    decoding="async"
                  />

                  {canPlayVideo && (
                    <video
                      ref={(el) => {
                        if (el) videoRefs.current[product.id] = el;
                      }}
                      className="pcs-prod-video"
                      poster={product.poster}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-hidden="true"
                    >
                      <source src={product.video} type="video/webm" />
                    </video>
                  )}

                  <div className="pcs-prod-overlay" aria-hidden="true" />
                  <div className="pcs-prod-accent-glow" aria-hidden="true" />
                </div>

                {/* TOP META BAR */}
                <div className="pcs-prod-top">
                  <span className="pcs-prod-index">{product.index}</span>
                  <span className="pcs-prod-corner-icon" aria-hidden="true">
                    <ArrowUpRight size={18} strokeWidth={2} />
                  </span>
                </div>

                {/* COLLAPSED VERTICAL LABEL (DESKTOP DEFAULT) */}
                <div className="pcs-prod-vertical-wrap" aria-hidden={isActive}>
                  <span className="pcs-prod-vertical-title">{product.shortLabel}</span>
                </div>

                {/* EXPANDED DETAILS (REVEALED ON HOVER / FOCUS / MOBILE TAP) */}
                <div className="pcs-prod-details">
                  <span className="pcs-prod-category">{product.category}</span>
                  <h3 className="pcs-prod-title">{product.title}</h3>
                  <p className="pcs-prod-desc">{product.description}</p>

                  <div className="pcs-prod-tags">
                    {product.tags.map((tag) => (
                      <span key={tag} className="pcs-prod-tag">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="pcs-prod-cta"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(product.route);
                    }}
                  >
                    <span>{product.cta}</span>
                    <ArrowUpRight size={17} strokeWidth={2.2} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <FeedbackSection />
    </>
  );
};

export default Products;
