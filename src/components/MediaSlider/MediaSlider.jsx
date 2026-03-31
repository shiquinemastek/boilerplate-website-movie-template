import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "https://esm.sh/gsap@3.12.7";
import { getTitlePath } from "../../utils/embed.js";
import "./MediaSlider.css";

const sortComparators = {
  featuredRank: (a, b) => a.featuredRank - b.featuredRank,
  rating: (a, b) => a.rating - b.rating,
  year: (a, b) => a.year - b.year,
  title: (a, b) => a.title.localeCompare(b.title),
};

function MediaSlider({
  title,
  items,
  genre,
  onlyFeatured = false,
  sortBy = "featuredRank",
  sortOrder = "asc",
  limit = 8,
  defaultType = "all",
  showTypeTabs = true,
}) {
  const railRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const [activeType, setActiveType] = useState(defaultType);

  const visibleItems = useMemo(() => {
    const nextItems = [...items]
      .filter((item) => {
        if (onlyFeatured && !item.featured) {
          return false;
        }

        if (genre && !item.genres.includes(genre)) {
          return false;
        }

        if (activeType !== "all" && item.type.toLowerCase() !== activeType) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const compare = sortComparators[sortBy] || sortComparators.featuredRank;
        const result = compare(a, b);

        return sortOrder === "desc" ? result * -1 : result;
      });

    return nextItems.slice(0, limit);
  }, [activeType, genre, items, limit, onlyFeatured, sortBy, sortOrder]);

  const scrollRail = (direction) => {
    if (!railRef.current || isAnimatingRef.current) {
      return;
    }

    const scrollAmount = railRef.current.clientWidth * 0.88;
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

  const handleTypeChange = (nextType) => {
    setActiveType(nextType);

    if (railRef.current) {
      railRef.current.scrollLeft = 0;
    }
  };

  return (
    <section className="media-slider-section">
      <div className="media-slider-header">
        <div className="media-slider-heading-wrap">
          <span className="media-slider-accent" />
          <h2 className="media-slider-heading">{title}</h2>
        </div>

        {showTypeTabs ? (
          <div className="media-slider-tabs" role="tablist" aria-label={`${title} type filters`}>
            {[
              { label: "All", value: "all" },
              { label: "Movies", value: "movie" },
              { label: "Series", value: "series" },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                className={activeType === tab.value ? "media-slider-tab active" : "media-slider-tab"}
                onClick={() => handleTypeChange(tab.value)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="media-slider-shell">
        <button
          type="button"
          className="media-slider-nav media-slider-nav-left"
          onClick={() => scrollRail("prev")}
          aria-label={`Show previous ${title} titles`}
        >
          <span>&lt;</span>
        </button>

        <div className="media-slider-rail" ref={railRef}>
          {visibleItems.map((item) => (
            <Link className="media-slider-card" to={getTitlePath(item)} key={item.id}>
              <div
                className="media-slider-poster"
                style={{
                  backgroundImage: item.image
                    ? `linear-gradient(180deg, rgba(8, 8, 8, 0.12), rgba(8, 8, 8, 0.6)), url(${item.image})`
                    : `linear-gradient(135deg, ${item.colorStart}, ${item.colorEnd})`,
                }}
              >
                <div className="media-slider-card-top">
                  <span className="media-slider-badge">{item.type.toUpperCase()}</span>
                  <span className="media-slider-rating">&#9733; {item.rating.toFixed(1)}</span>
                </div>

                {!item.image ? (
                  <div className="media-slider-fallback-copy">
                    <h3>{item.title}</h3>
                  </div>
                ) : null}

                <div className="media-slider-card-bottom">
                  <h3 className="media-slider-card-title">{item.title}</h3>
                  <p className="media-slider-card-meta">
                    {item.year} | {item.genres.join(" | ")}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <button
          type="button"
          className="media-slider-nav media-slider-nav-right"
          onClick={() => scrollRail("next")}
          aria-label={`Show more ${title} titles`}
        >
          <span>&gt;</span>
        </button>
      </div>
    </section>
  );
}

export default MediaSlider;

