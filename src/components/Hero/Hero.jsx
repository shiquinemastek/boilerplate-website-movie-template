import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "https://esm.sh/gsap@3.12.7";
import "./Hero.css";
import heroSlides from "../../data/heroSlides.json";
import mediaLibrary from "../../data/mediaLibrary.json";
import { findLibraryItemByTitle, getTitlePath } from "../../utils/embed.js";

function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const contentRef = useRef(null);
  const slideTimerRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const currentSlideRef = useRef(0);

  const animateIn = () => {
    if (!contentRef.current) {
      return;
    }

    gsap.fromTo(
      contentRef.current,
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform",
        onComplete: () => {
          isAnimatingRef.current = false;
        },
      }
    );
  };

  const changeSlide = (newIndex) => {
    if (!contentRef.current || isAnimatingRef.current || newIndex === currentSlideRef.current) {
      return;
    }

    isAnimatingRef.current = true;

    gsap.to(contentRef.current, {
      opacity: 0,
      y: -24,
      duration: 0.28,
      ease: "power2.in",
      onComplete: () => {
        currentSlideRef.current = newIndex;
        setCurrentSlide(newIndex);

        requestAnimationFrame(() => {
          animateIn();
        });
      },
    });
  };

  const nextSlide = () => {
    changeSlide((currentSlideRef.current + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    changeSlide((currentSlideRef.current - 1 + heroSlides.length) % heroSlides.length);
  };

  useEffect(() => {
    animateIn();

    slideTimerRef.current = setInterval(() => {
      changeSlide((currentSlideRef.current + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(slideTimerRef.current);
  }, []);

  useEffect(() => {
    currentSlideRef.current = currentSlide;
  }, [currentSlide]);

  const slide = heroSlides[currentSlide];
  const linkedItem = useMemo(() => findLibraryItemByTitle(mediaLibrary, slide.title), [slide.title]);

  return (
    <section
      className="hero"
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.38) 45%, rgba(0,0,0,0.6) 100%),
          linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.08) 45%, rgba(0,0,0,0.35) 100%),
          url(${slide.image})
        `,
      }}
    >
      <div className="hero-overlay">
        <div className="hero-content" ref={contentRef}>
          <p className="hero-tag">{slide.tag}</p>
          <h1 className="hero-title">{slide.title}</h1>
          <h2 className="hero-subtitle">{slide.subtitle}</h2>

          <div className="hero-meta">
            <span>{slide.rating}</span>
            <span>{slide.year}</span>
            <span>{slide.genre}</span>
            <span>{slide.category}</span>
          </div>

          <p className="hero-description">{slide.description}</p>
          <div className="hero-actions">
            {linkedItem ? (
              <>
                <Link className="hero-btn hero-btn-primary" to={`${getTitlePath(linkedItem)}?autoplay=1`}>
                  <span className="hero-btn-icon">&#9654;</span>
                  <span>Play</span>
                </Link>

                <Link className="hero-btn hero-btn-secondary" to={getTitlePath(linkedItem)}>
                  <span className="hero-btn-icon">i</span>
                  <span>See Details</span>
                </Link>
              </>
            ) : (
              <>
                <div className="hero-btn hero-btn-primary" role="button" tabIndex={0}>
                  <span className="hero-btn-icon">&#9654;</span>
                  <span>Play</span>
                </div>

                <div className="hero-btn hero-btn-secondary" role="button" tabIndex={0}>
                  <span className="hero-btn-icon">i</span>
                  <span>See Details</span>
                </div>
              </>
            )}
          </div>

          <div className="hero-slider-controls">
            <div className="hero-arrow" onClick={prevSlide} role="button" tabIndex={0}>
              &lt;
            </div>

            <div className="hero-arrow" onClick={nextSlide} role="button" tabIndex={0}>
              &gt;
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
