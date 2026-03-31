import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "https://esm.sh/gsap@3.12.7";
import Footer from "../../components/Footer/Footer.jsx";
import mediaLibrary from "../../data/mediaLibrary.json";
import { getTitlePath } from "../../utils/embed.js";
import "./TVShowsPage.css";

const sortOptions = [
  { label: "Most Popular", value: "featured" },
  { label: "Most Rating", value: "rating" },
  { label: "Most Recent", value: "recent" },
];

function TVShowsPage() {
  const [activeSort, setActiveSort] = useState("featured");
  const [activeGenre, setActiveGenre] = useState("All");
  const heroRef = useRef(null);
  const toolbarRef = useRef(null);
  const gridRef = useRef(null);

  const tvShows = useMemo(() => {
    return mediaLibrary.filter((item) => item.type === "series" && item.category !== "anime");
  }, []);

  const genres = useMemo(() => {
    const genreSet = new Set();

    tvShows.forEach((item) => {
      item.genres.forEach((genre) => genreSet.add(genre));
    });

    return ["All", ...Array.from(genreSet)];
  }, [tvShows]);

  const filteredShows = useMemo(() => {
    const nextShows = tvShows.filter((item) => {
      if (activeGenre === "All") {
        return true;
      }

      return item.genres.includes(activeGenre);
    });

    nextShows.sort((a, b) => {
      if (activeSort === "rating") {
        return b.rating - a.rating;
      }

      if (activeSort === "recent") {
        return b.year - a.year;
      }

      return a.featuredRank - b.featuredRank;
    });

    return nextShows;
  }, [activeGenre, activeSort, tvShows]);

  useEffect(() => {
    if (!heroRef.current || !toolbarRef.current) {
      return;
    }

    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

    intro
      .fromTo(
        heroRef.current.children,
        { opacity: 0, y: 32 },
        { opacity: 1, y: 0, duration: 0.75, stagger: 0.12 }
      )
      .fromTo(
        toolbarRef.current.children,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 },
        "-=0.35"
      );

    return () => {
      intro.kill();
    };
  }, []);

  useEffect(() => {
    if (!gridRef.current) {
      return;
    }

    const cards = gridRef.current.querySelectorAll(".tv-page-card");

    if (!cards.length) {
      return;
    }

    const gridAnimation = gsap.fromTo(
      cards,
      { opacity: 0, y: 38, scale: 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      }
    );

    return () => {
      gridAnimation.kill();
    };
  }, [filteredShows]);

  return (
    <div className="tv-page">
      <section className="tv-page-hero">
        <div className="tv-page-copy" ref={heroRef}>
          <p className="tv-page-kicker">Browse</p>
          <h1 className="tv-page-title">TV Shows</h1>
          <p className="tv-page-description">
            Explore every series in the library with quick filters for genre, popularity, rating, and release date.
          </p>
        </div>
      </section>

      <section className="tv-page-content">
        <div className="tv-page-toolbar" ref={toolbarRef}>
          <div className="tv-page-sort-tabs">
            {sortOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                className={activeSort === option.value ? "tv-page-tab active" : "tv-page-tab"}
                onClick={() => setActiveSort(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="tv-page-genre-row">
            {genres.map((genre) => (
              <button
                key={genre}
                type="button"
                className={activeGenre === genre ? "tv-page-chip active" : "tv-page-chip"}
                onClick={() => setActiveGenre(genre)}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        <div className="tv-page-grid" ref={gridRef}>
          {filteredShows.map((show) => (
            <Link className="tv-page-card-link" to={getTitlePath(show)} key={show.id}>
              <article className="tv-page-card">
                <div
                  className="tv-page-poster"
                  style={{
                    backgroundImage: show.image
                      ? `linear-gradient(180deg, rgba(8, 8, 8, 0.12), rgba(8, 8, 8, 0.6)), url(${show.image})`
                      : `linear-gradient(145deg, ${show.colorStart}, ${show.colorEnd})`,
                  }}
                >
                  <div className="tv-page-card-top">
                    <span className="tv-page-badge">TV SHOW</span>
                    <span className="tv-page-rating">★ {show.rating.toFixed(1)}</span>
                  </div>

                  {!show.image ? (
                    <div className="tv-page-fallback-copy">
                      <h2>{show.title}</h2>
                    </div>
                  ) : null}

                  <div className="tv-page-card-bottom">
                    <h3>{show.title}</h3>
                    <p>{show.year} | {show.genres.join(" | ")}</p>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default TVShowsPage;
