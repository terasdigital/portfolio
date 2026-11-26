"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const rotationDelay = 8000;
type Direction = "next" | "previous";

export default function TestimonialCarousel({ cards }: { cards: ReactNode[] }) {
  const carousel = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState({
    index: 0,
    previous: -1,
    direction: "next" as Direction,
  });
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [paused, setPaused] = useState(false);
  const count = cards.length;

  useEffect(() => {
    const target = carousel.current;
    if (!target) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(motion.matches);
    const updateTab = () => setTabVisible(document.visibilityState === "visible");
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && entry.intersectionRatio >= 0.25);
    }, { threshold: 0.25 });

    updateMotion();
    updateTab();
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateTab);
    observer.observe(target);

    return () => {
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateTab);
      observer.disconnect();
    };
  }, []);

  const move = useCallback((direction: Direction) => {
    const step = direction === "next" ? 1 : -1;
    setSlide((current) => ({
      index: (current.index + step + count) % count,
      previous: current.index,
      direction,
    }));
  }, [count]);

  const rotating = inView && tabVisible && !reducedMotion && !hovered && !keyboardFocus && !paused;
  useEffect(() => {
    if (!rotating) return;

    const timer = window.setTimeout(() => move("next"), rotationDelay);
    return () => window.clearTimeout(timer);
  }, [rotating, slide.index, move]);

  return (
    <div
      ref={carousel}
      className="testimonial-carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      data-direction={slide.direction}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" || event.pointerType === "pen") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setKeyboardFocus(event.target.matches(":focus-visible"))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false);
      }}
    >
      <div className="testimonial-viewport" aria-live={rotating ? "off" : "polite"}>
        {cards.map((card, index) => {
          const active = index === slide.index;
          const state = active ? "active" : index === slide.previous ? "leaving" : "inactive";
          return (
            <div
              className="testimonial-slide"
              key={index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              aria-hidden={!active}
              data-state={state}
              data-animate={slide.previous !== -1}
            >
              {card}
            </div>
          );
        })}
      </div>
      <div className="testimonial-controls">
        <button
          type="button"
          className="button button-outline testimonial-rotation"
          aria-label={paused ? "Play automatic rotation" : "Pause automatic rotation"}
          onClick={() => setPaused((current) => !current)}
        >
          {paused ? "Play" : "Pause"}
        </button>
        <div className="testimonial-navigation">
          <button type="button" className="button button-outline" aria-label="Previous testimonial" onClick={() => move("previous")}>
            Previous
          </button>
          <span className="testimonial-position" aria-hidden="true">{slide.index + 1} / {count}</span>
          <button type="button" className="button button-outline" aria-label="Next testimonial" onClick={() => move("next")}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
