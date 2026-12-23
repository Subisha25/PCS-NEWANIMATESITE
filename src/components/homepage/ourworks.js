import React from "react";
import "./aboutus.css";
import "./ourworks.css";

/**
 * Seamless dark anchor transition directly preceding the pinned Our Works
 * AI Robot showcase (which now hosts the monumental centered "Our Works" tag
 * and "Explore our work..." heading inside Scene 1 with zero duplication).
 */
export default function OurWorkExplore() {
  return (
    <div
      id="our-works"
      className="pcs-ow-anchor"
      aria-hidden="true"
      style={{
        height: 0,
        margin: 0,
        padding: 0,
        background: "#040512",
      }}
    />
  );
}
