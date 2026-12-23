import React, { useCallback, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";

import Banner from "./components/homepage/banner";
import Header from "./components/homepage/header";
import Preloader from "./components/homepage/Preloader";
import AboutBanner from "./components/aboutpage/aboutbanner";
import Footer from "./components/homepage/footer";
import TrainingHomeBanner from "./pcstraining/homepage/banner";
import Webdesign from "./components/servicespage/webdesign";
import Services from "./components/servicespage/services";
import Appdesign from "./components/servicespage/appdesign";
import DigitalMarketing from "./components/servicespage/digitalmarketing";
import Branding from "./components/servicespage/branding";
import Products from "./components/products/products";
import BillingDemoPage from "./components/products/BillingDemoPage";
import CabsDemoPage from "./components/products/CabsDemoPage";
import BoutiqueDemoPage from "./components/products/BoutiqueDemoPage";
import LearningJourneyPage from "./components/contact/banner";
import ProductDetails from "./components/products/productdetails";
import Works from "./components/works/work";
import ContactSection from "./components/contact/banner";
import ScrollToTop from "./components/scrolltotop";
import AllCourses from "./pcstraining/homepage/allcourses";
import CourseDetails from "./pcstraining/homepage/coursedetails";
import TechLogoStrip from "./components/servicespage/teachstrip";
import BlogPage from "./blog/BlogPage";
import BlogDetails from "./blog/blogdetailsh";
import CreateBlog from "./blog/createblog";
import NotFound404 from "./components/NotFound404/NotFound404";
import Lenis from "@studio-freight/lenis";
gsap.registerPlugin(ScrollTrigger);

/* 🔥 Layout WITH Header & Footer */
const MainLayout = ({ children }) => {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
};

function App() {
  const [heroRevealReady, setHeroRevealReady] = useState(false);

  const handlePreloaderReveal = useCallback(() => {
    setHeroRevealReady(true);
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const lenis = new Lenis({
      lerp: prefersReducedMotion ? 1 : 0.045,
      wheelMultiplier: prefersReducedMotion ? 1 : 0.55,
      touchMultiplier: prefersReducedMotion ? 1 : 0.7,
      smoothWheel: !prefersReducedMotion,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
    };
  }, []);

  return (
    <Router>
      <Preloader onReadyToReveal={handlePreloaderReveal} />
      <ScrollToTop />

      <Routes>
        {/* ✅ ALL NORMAL PAGES */}
        <Route
          path="/"
          element={
            <MainLayout>
              <Banner revealReady={heroRevealReady} />
            </MainLayout>
          }
        />

        <Route
          path="/aboutbanner"
          element={
            <MainLayout>
              <AboutBanner />
            </MainLayout>
          }
        />

        <Route
          path="/servicespage"
          element={
            <MainLayout>
              <Services />
            </MainLayout>
          }
        />

        <Route
          path="/webdesign"
          element={
            <MainLayout>
              <Webdesign />
            </MainLayout>
          }
        />

        <Route
          path="/appdesign"
          element={
            <MainLayout>
              <Appdesign />
            </MainLayout>
          }
        />

        <Route
          path="/digitalmarketing"
          element={
            <MainLayout>
              <DigitalMarketing />
            </MainLayout>
          }
        />

        <Route
          path="/branding"
          element={
            <MainLayout>
              <Branding />
            </MainLayout>
          }
        />





        <Route path="/training" element={<MainLayout><TrainingHomeBanner /></MainLayout>} />
        <Route path="/products" element={<MainLayout><Products /></MainLayout>} />
        <Route path="/billing-software-demo" element={<MainLayout><BillingDemoPage /></MainLayout>} />
        <Route path="/billing-demo" element={<MainLayout><BillingDemoPage /></MainLayout>} />
        <Route path="/cabs-management-demo" element={<MainLayout><CabsDemoPage /></MainLayout>} />
        <Route path="/cabs-demo" element={<MainLayout><CabsDemoPage /></MainLayout>} />
        <Route path="/cabz-management-demo" element={<MainLayout><CabsDemoPage /></MainLayout>} />
        <Route path="/cabz-demo" element={<MainLayout><CabsDemoPage /></MainLayout>} />
        <Route path="/boutique-billing-management-software-demo" element={<MainLayout><BoutiqueDemoPage /></MainLayout>} />
        <Route path="/padmavathu-boutique-demo" element={<MainLayout><BoutiqueDemoPage /></MainLayout>} />
        <Route path="/boutique-demo" element={<MainLayout><BoutiqueDemoPage /></MainLayout>} />
        <Route path="/boutique-collection-demo" element={<MainLayout><BoutiqueDemoPage /></MainLayout>} />
        <Route path="/productdetails/:id" element={<MainLayout><ProductDetails /></MainLayout>} />

        <Route path="/learningJourneyPage" element={<MainLayout><LearningJourneyPage /></MainLayout>} />
        <Route path="/teachstrip" element={<MainLayout><TechLogoStrip /></MainLayout>} />
        <Route path="/works" element={<MainLayout><Works /></MainLayout>} />
        <Route path="/contact" element={<MainLayout><ContactSection /></MainLayout>} />

        <Route path="/allcourses" element={<MainLayout><AllCourses /></MainLayout>} />
        <Route path="/coursedetails/:id" element={<MainLayout><CourseDetails /></MainLayout>} />

        <Route path="/blog" element={<MainLayout><BlogPage /></MainLayout>} />
        <Route path="/blog/:id" element={<MainLayout><BlogDetails /></MainLayout>} />
        <Route path="/createblog" element={<MainLayout><CreateBlog /></MainLayout>} />

        {/* ❌ WRONG URL – ONLY 404 PAGE */}
        <Route path="*" element={<NotFound404 />} />
      </Routes>
    </Router>
  );
}

export default App;
