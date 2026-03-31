import { useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap } from "https://esm.sh/gsap@3.12.7";
import "./TopTen.css";
import topTenTitles from "../../data/topTenTitles.json";
import mediaLibrary from "../../data/mediaLibrary.json";
import { findLibraryItemByTitle, getTitlePath } from "../../utils/embed.js";

function TopTen() {
  const railRef = useRef(null);
  const isAnimatingRef = useRef(false);

  const enrichedTitles = useMemo(
    () => topTenTitles.map((item) => ({
      ...item,
      linkedItem: findLibraryItemByTitle(mediaLibrary, item.title),
    })),
    []
  );

  const scrollRail = (direction) => {
    if (!railRef.current || isAnimatingRef.current) {
      return;
    }

    const scrollAmount = railRef.current.clientWidth * 0.82;
    const currentScroll = railRef.current.scrollLeft;
    const maxScroll = railRef.current.scrollWidth - railRef.current.clientWidth;
    const targetScroll = direction === "next"
      ? Math.min(currentScroll + scrollAmount, maxScroll)
      : Math.max(currentScroll - scrollAmount, 0);

    isAnimatingRef.current = true;

    gsap.to(railRef.current, {
      scrollLeft: targetScroll,
      duration: 0.9,
      ease: "power3.inOut",
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });
  };

  return (
    <section className="top-ten-section">
      <div className="top-ten-heading">
        <span className="top-ten-heading-outline">TOP 10</span>
        <div className="top-ten-heading-copy">
          <p className="top-ten-kicker">Most Watched Right Now</p>
          <h2 className="top-ten-title">Content Today</h2>
        </div>
      </div>

      <div className="top-ten-slider">
        <button
          type="button"
          className="top-ten-nav top-ten-nav-left"
          onClick={() => scrollRail("prev")}
          aria-label="Show previous titles"
        >
          <span>&lt;</span>
        </button>

        <div className="top-ten-rail" ref={railRef}>
          {enrichedTitles.map((item) => {
            const cardContent = (
              <>
                <span className="top-ten-rank" data-rank={item.rank}>{item.rank}</span>

                <div className="top-ten-card">
                  {item.image ? (
                    <img
                      className="top-ten-poster"
                      src={item.image}
                      alt={item.title}
                    />
                  ) : (
                    <div
                      className="top-ten-poster top-ten-poster-fallback"
                      style={{
                        backgroundImage: `linear-gradient(160deg, ${item.colorStart}, ${item.colorEnd})`,
                      }}
                    >
                      <span className="top-ten-fallback-title">{item.title}</span>
                    </div>
                  )}

                  <div className="top-ten-card-overlay">
                    <p className="top-ten-card-title">{item.title}</p>
                    <p className="top-ten-card-meta">
                      {item.year} | {item.genre}
                    </p>
                  </div>
                </div>
              </>
            );

            return item.linkedItem ? (
              <Link className="top-ten-item" to={getTitlePath(item.linkedItem)} key={item.rank}>
                {cardContent}
              </Link>
            ) : (
              <article className="top-ten-item" key={item.rank}>
                {cardContent}
              </article>
            );
          })}
        </div>

        <button
          type="button"
          className="top-ten-nav top-ten-nav-right"
          onClick={() => scrollRail("next")}
          aria-label="Show more titles"
        >
          <span>&gt;</span>
        </button>
      </div>
    </section>
  );
}

export default TopTen;
