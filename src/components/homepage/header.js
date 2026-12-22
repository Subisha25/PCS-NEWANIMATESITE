import React, { useState, useEffect, useRef } from "react";
import "./header.css";
import logo from "../assets/logo.png";
import logoSmall from "../assets/bluelogo.png";
import { useLocation, useNavigate } from "react-router-dom";

function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false); // manual open/close
  const [menuReveal, setMenuReveal] = useState(false); // stagger reveal
  const [isMobile, setIsMobile] = useState(false);
  const [heroHeaderVisible, setHeroHeaderVisible] = useState(false);

  // ✅ top-scroll animation helper (non-home routes)
  const [autoOpenAnim, setAutoOpenAnim] = useState(false);
  const prevScrolledRef = useRef(false);
  const heroVisibleRef = useRef(false);

  const openTimer = useRef(null);
  const closeTimer = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  const clearTimers = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  const openMenu = () => {
    clearTimers();
    setAutoOpenAnim(false);
    setMenuOpen(true);
    setMenuReveal(false);

    const bgDelay = isMobile ? 120 : 260;
    openTimer.current = setTimeout(() => setMenuReveal(true), bgDelay);
  };

  const closeMenu = () => {
    clearTimers();
    setAutoOpenAnim(false);
    setMenuReveal(false);

    closeTimer.current = setTimeout(() => {
      setMenuOpen(false);
    }, 10);
  };

  const handleToggleButtonClick = (e) => {
    e.stopPropagation();
    if (menuOpen) closeMenu();
    else openMenu();
  };

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Reset homepage hero header visibility state on route change
  useEffect(() => {
    if (!isHome) {
      heroVisibleRef.current = true;
      setHeroHeaderVisible(true);
      setIsScrolled(window.scrollY > 50);
      prevScrolledRef.current = window.scrollY > 50;
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobileNow = typeof window !== "undefined" && window.innerWidth <= 767;
    const initialVisible = prefersReduced || isMobileNow || window.scrollY > 60;
    heroVisibleRef.current = initialVisible;
    setHeroHeaderVisible(initialVisible);
    // Keep the full floating rounded pill expanded on homepage once revealed
    setIsScrolled(false);
    prevScrolledRef.current = false;
  }, [isHome]);

  // Listen to scroll-threshold event from homepage ScrollTrigger hero
  useEffect(() => {
    if (!isHome) return;

    const handleHeroVisibilityEvent = (event) => {
      const isMobileNow = window.innerWidth <= 767;
      const nextVisible = isMobileNow || Boolean(event.detail?.visible);
      if (nextVisible !== heroVisibleRef.current) {
        heroVisibleRef.current = nextVisible;
        setHeroHeaderVisible(nextVisible);
        if (!nextVisible && menuOpen) {
          closeMenu();
        }
      }
    };

    // Lightweight fallback in case user scrolls or resizes across desktop/mobile
    const handleHomeScroll = () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isMobileNow = window.innerWidth <= 767;
      const shouldShow = prefersReduced || isMobileNow || window.scrollY > 60;
      if (shouldShow !== heroVisibleRef.current) {
        heroVisibleRef.current = shouldShow;
        setHeroHeaderVisible(shouldShow);
      }
    };

    window.addEventListener("pcs:hero-header", handleHeroVisibilityEvent);
    window.addEventListener("scroll", handleHomeScroll, { passive: true });
    window.addEventListener("resize", handleHomeScroll);
    return () => {
      window.removeEventListener("pcs:hero-header", handleHeroVisibilityEvent);
      window.removeEventListener("scroll", handleHomeScroll);
      window.removeEventListener("resize", handleHomeScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHome, menuOpen]);

  // Existing scroll handler — preserved for all non-homepage routes
  useEffect(() => {
    if (isHome) return;

    prevScrolledRef.current = window.scrollY > 50;

    const handleScroll = () => {
      const scrolledNow = window.scrollY > 50;

      // If scrolling down while manual menu open → close it
      if (scrolledNow && menuOpen) closeMenu();

      // Detect change only
      if (scrolledNow !== prevScrolledRef.current) {
        setIsScrolled(scrolledNow);

        // when coming back to TOP (true -> false) trigger sequence animation
        if (prevScrolledRef.current === true && scrolledNow === false && !menuOpen) {
          clearTimers();

          setAutoOpenAnim(true);
          setMenuReveal(false);

          const bgDelay = isMobile ? 120 : 260;
          openTimer.current = setTimeout(() => {
            setMenuReveal(true);
            setTimeout(() => setAutoOpenAnim(false), 30);
          }, bgDelay);
        } else {
          if (scrolledNow) {
            setAutoOpenAnim(false);
            setMenuReveal(false);
          }
        }

        prevScrolledRef.current = scrolledNow;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHome, menuOpen, isMobile]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuOpen && !event.target.closest(".header-container")) {
        closeMenu();
      }
    };

    if (menuOpen) document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen && isMobile) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [menuOpen, isMobile]);

  const handleMenuClick = (e) => {
    e.stopPropagation();
    if (isScrolled && !menuOpen) openMenu();
  };

  const handleLinkClick = () => closeMenu();

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const isAnimOpen = menuOpen || autoOpenAnim;
  const effectiveScrolled = isHome ? false : isScrolled;

  return (
    <header
      className={`header
        ${isHome ? "header--home" : ""}
        ${isHome ? (heroHeaderVisible ? "header--hero-visible" : "header--hero-hidden") : ""}
        ${effectiveScrolled ? "scrolled" : ""}
        ${effectiveScrolled && !menuOpen && !isMobile ? "small" : ""}
        ${isAnimOpen ? "menu-open" : ""}
        ${menuReveal ? "menu-reveal" : ""}
      `}
      aria-hidden={isHome && !heroHeaderVisible ? "true" : undefined}
    >
      <div
        className="header-container"
        onClick={effectiveScrolled ? handleMenuClick : undefined}
      >
        {/* Logo */}
        <div
          className="header-logo"
          onClick={(e) => {
            e.stopPropagation();
            navigate("/");
          }}
        >
          <img
            src={effectiveScrolled && !menuOpen && !isMobile ? logoSmall : logo}
            alt="PCS Logo"
          />
        </div>

        {/* Desktop Menu */}
        {!isMobile && (!effectiveScrolled || menuOpen) && (
          <nav className={`header-menu ${menuOpen ? "show-menu" : ""}`}>
            <a href="/aboutbanner" onClick={handleLinkClick}>About</a>
            <a href="/servicespage" onClick={handleLinkClick}>Services</a>
            <a href="/products" onClick={handleLinkClick}>Products</a>
            <a href="/training" onClick={handleLinkClick}>Training</a>
          </nav>
        )}

        {/* Mobile Menu */}
        {isMobile && menuOpen && (
          <nav className="header-menu show-menu">
            <a href="/aboutbanner" onClick={handleLinkClick}>About</a>
            <a href="/servicespage" onClick={handleLinkClick}>Services</a>
            <a href="/products" onClick={handleLinkClick}>Products</a>
            <a href="/training" onClick={handleLinkClick}>Training</a>
            <button
              className="header-btn"
              onClick={() => {
                closeMenu();
                navigate("/contact");
              }}
            >
              Let's Discuss
            </button>
          </nav>
        )}

        {/* Right side */}
        <div className="header-right">
          {!isMobile && (
            <button
              className={`header-btn ${
                effectiveScrolled && !menuOpen ? "btn-collapse" : "btn-expand"
              }`}
              onClick={() => navigate("/contact")}
            >
              Let's Discuss
            </button>
          )}

          {(isMobile || (effectiveScrolled && !menuOpen)) && (
            <button className="menu-toggle-btn" onClick={handleMenuClick}>
              Menu
            </button>
          )}

          {(isMobile || (effectiveScrolled && !menuOpen)) && (
            <button
              className={`menu-togglemobile-btn ${menuOpen ? "close" : ""}`}
              onClick={handleToggleButtonClick}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? (
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 11-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" />
                </svg>
              ) : (
                <svg fill="currentColor" viewBox="0 0 24 24" width="24" height="24">
                  <path
                    d="M4 6h16M4 12h16M4 18h16"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
