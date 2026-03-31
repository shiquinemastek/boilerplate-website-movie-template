import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { gsap } from "https://esm.sh/gsap@3.12.7";
import Footer from "../../components/Footer/Footer.jsx";
import mediaLibrary from "../../data/mediaLibrary.json";
import { getEmbedUrl, getTitlePath } from "../../utils/embed.js";
import "./TitleDetailPage.css";

function TitleDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const heroCopyRef = useRef(null);
  const playerRef = useRef(null);
  const episodesRef = useRef(null);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [titleData, setTitleData] = useState(null);
  const [seasonData, setSeasonData] = useState(null);
  const [isTitleLoading, setIsTitleLoading] = useState(false);
  const [isSeasonLoading, setIsSeasonLoading] = useState(false);
  const [titleError, setTitleError] = useState("");
  const [seasonError, setSeasonError] = useState("");

  const sourceItem = useMemo(() => mediaLibrary.find((entry) => entry.slug === slug), [slug]);
  const relatedTitles = useMemo(() => {
    if (!sourceItem) {
      return [];
    }

    return mediaLibrary
      .filter((entry) => entry.slug !== sourceItem.slug && entry.genres.some((genre) => sourceItem.genres.includes(genre)))
      .slice(0, 4);
  }, [sourceItem]);

  const [selectedSeason, setSelectedSeason] = useState(sourceItem?.seasons?.[0]?.season ?? 1);
  const [selectedEpisode, setSelectedEpisode] = useState(sourceItem?.seasons?.[0]?.episodes?.[0]?.episode ?? 1);

  useEffect(() => {
    setPlayerOpen(searchParams.get("autoplay") === "1");
    setTitleData(null);
    setSeasonData(null);
    setTitleError("");
    setSeasonError("");
    setSelectedSeason(sourceItem?.seasons?.[0]?.season ?? 1);
    setSelectedEpisode(sourceItem?.seasons?.[0]?.episodes?.[0]?.episode ?? 1);
  }, [sourceItem, searchParams]);

  useEffect(() => {
    if (!heroCopyRef.current) {
      return;
    }

    const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    timeline.fromTo(
      heroCopyRef.current.children,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.72, stagger: 0.1 }
    );

    return () => timeline.kill();
  }, [sourceItem]);

  useEffect(() => {
    if (!playerOpen || !playerRef.current) {
      return;
    }

    requestAnimationFrame(() => {
      playerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [playerOpen, selectedEpisode, selectedSeason]);

  useEffect(() => {
    if (!sourceItem) {
      return;
    }

    const controller = new AbortController();
    const endpoint = sourceItem.type === "movie"
      ? `/api/tmdb/movie/${sourceItem.tmdbId}`
      : `/api/tmdb/tv/${sourceItem.tmdbId}`;

    setIsTitleLoading(true);
    setTitleError("");

    fetch(endpoint, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.error || "Unable to load title details from TMDB.");
        }

        return response.json();
      })
      .then((payload) => {
        setTitleData(payload);

        if (sourceItem.type === "series" && payload.seasons?.length) {
          const firstSeason = payload.seasons[0].season;
          setSelectedSeason(firstSeason);
          setSelectedEpisode(1);
        }
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setTitleError(error.message || "Unable to load title details from TMDB.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsTitleLoading(false);
        }
      });

    return () => controller.abort();
  }, [sourceItem]);

  useEffect(() => {
    if (!sourceItem || sourceItem.type !== "series") {
      return;
    }

    const controller = new AbortController();

    setIsSeasonLoading(true);
    setSeasonError("");

    fetch(`/api/tmdb/tv/${sourceItem.tmdbId}/season/${selectedSeason}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.error || "Unable to load season details from TMDB.");
        }

        return response.json();
      })
      .then((payload) => {
        setSeasonData(payload);
        const firstEpisode = payload.episodes?.[0]?.episode ?? 1;
        setSelectedEpisode((currentEpisode) => {
          const hasSelectedEpisode = payload.episodes?.some((episode) => episode.episode === currentEpisode);
          return hasSelectedEpisode ? currentEpisode : firstEpisode;
        });
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setSeasonError(error.message || "Unable to load season details from TMDB.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsSeasonLoading(false);
        }
      });

    return () => controller.abort();
  }, [sourceItem, selectedSeason]);

  if (!sourceItem) {
    return (
      <div className="title-page title-page-missing">
        <div className="title-page-missing-box">
          <h1>Title not found</h1>
          <p>The item you selected is not in the library yet.</p>
          <Link to="/" className="title-page-back-link">Back Home</Link>
        </div>
      </div>
    );
  }

  const displayItem = {
    ...sourceItem,
    title: titleData?.title ?? sourceItem.title,
    year: titleData?.year ?? sourceItem.year,
    rating: titleData?.rating ?? sourceItem.rating,
    genres: titleData?.genres?.length ? titleData.genres : sourceItem.genres,
    description: titleData?.description || sourceItem.description,
    duration: titleData?.duration || sourceItem.duration,
    image: titleData?.backdrop || titleData?.image || sourceItem.image,
    imdbId: titleData?.imdbId || sourceItem.imdbId,
  };

  const availableSeasons = displayItem.type === "series"
    ? (titleData?.seasons?.length ? titleData.seasons : sourceItem.seasons || [])
    : [];

  const fallbackSeason = sourceItem.seasons?.find((season) => season.season === Number(selectedSeason)) || sourceItem.seasons?.[0] || null;
  const activeEpisodes = seasonData?.episodes?.length ? seasonData.episodes : fallbackSeason?.episodes || [];
  const activeEpisode = activeEpisodes.find((episode) => episode.episode === Number(selectedEpisode)) || activeEpisodes[0] || null;

  const playerUrl = displayItem.type === "movie"
    ? getEmbedUrl(displayItem)
    : getEmbedUrl(displayItem, { season: Number(selectedSeason), episode: activeEpisode?.episode ?? 1 });

  const openPlayer = () => {
    setPlayerOpen(true);
  };

  const handleEpisodeSelect = (seasonNumber, episodeNumber) => {
    setSelectedSeason(seasonNumber);
    setSelectedEpisode(episodeNumber);
    setPlayerOpen(true);
  };

  return (
    <div className="title-page">
      <section
        className="title-page-hero"
        style={{
          backgroundImage: displayItem.image
            ? `linear-gradient(to right, rgba(0, 0, 0, 0.86), rgba(0, 0, 0, 0.48) 45%, rgba(0, 0, 0, 0.8)), linear-gradient(to top, rgba(0, 0, 0, 0.92), rgba(0, 0, 0, 0.18)), url(${displayItem.image})`
            : `linear-gradient(135deg, ${displayItem.colorStart}, ${displayItem.colorEnd})`,
        }}
      >
        <button type="button" className="title-page-back" onClick={() => navigate(-1)}>
          ←
        </button>

        <div className="title-page-copy" ref={heroCopyRef}>
          <p className="title-page-type">{displayItem.category === "anime" ? "Anime" : displayItem.type === "movie" ? "Movie" : "TV Series"}</p>
          <h1 className="title-page-title">{displayItem.title}</h1>

          <div className="title-page-meta">
            <span>★ {Number(displayItem.rating || 0).toFixed(1)}</span>
            <span>{displayItem.year}</span>
            {displayItem.duration ? <span>{displayItem.duration}</span> : null}
            <span>{displayItem.genres.join(" | ")}</span>
          </div>

          <p className="title-page-description">{displayItem.description}</p>

          {isTitleLoading ? <p className="title-page-status">Loading live TMDB details...</p> : null}
          {titleError ? <p className="title-page-status title-page-status-error">{titleError}</p> : null}

          <div className="title-page-actions">
            <button type="button" className="title-page-primary" onClick={openPlayer}>Play</button>
            {displayItem.type === "series" ? (
              <button
                type="button"
                className="title-page-secondary"
                onClick={() => episodesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                Episodes
              </button>
            ) : null}
            <button type="button" className="title-page-secondary">+ Watchlist</button>
          </div>
        </div>
      </section>

      {playerOpen ? (
        <section className="title-player-section" ref={playerRef}>
          <div className="title-player-wrap">
            <div className="title-player-header">
              <div>
                <h2>{displayItem.type === "movie" ? "Now Playing" : `${displayItem.title} - S${String(selectedSeason).padStart(2, "0")}E${String(activeEpisode?.episode ?? 1).padStart(2, "0")}`}</h2>
                <p>
                  {displayItem.type === "movie"
                    ? `${displayItem.title} | IMDb ${displayItem.imdbId || "N/A"}`
                    : `${activeEpisode?.title || "Episode"} | IMDb ${displayItem.imdbId || "N/A"}`}
                </p>
              </div>
            </div>

            <div className="title-player-frame">
              <iframe
                src={playerUrl}
                title={`${displayItem.title} player`}
                allowFullScreen
                loading="lazy"
              />
            </div>
          </div>
        </section>
      ) : null}

      {displayItem.type === "series" ? (
        <section className="title-episodes-section" ref={episodesRef}>
          <div className="title-section-heading">
            <span className="title-section-accent" />
            <h2>Episodes</h2>
          </div>

          <div className="title-episodes-toolbar">
            <select
              className="title-season-select"
              value={selectedSeason}
              onChange={(event) => setSelectedSeason(Number(event.target.value))}
            >
              {availableSeasons.map((season) => (
                <option key={season.season} value={season.season}>
                  Season {season.season}
                </option>
              ))}
            </select>
          </div>

          {isSeasonLoading ? <p className="title-page-status">Loading season details...</p> : null}
          {seasonError ? <p className="title-page-status title-page-status-error">{seasonError}</p> : null}

          <div className="title-episodes-list">
            {activeEpisodes.map((episode) => {
              const isActive = episode.episode === activeEpisode?.episode;

              return (
                <button
                  type="button"
                  className={isActive ? "title-episode-card active" : "title-episode-card"}
                  key={`${selectedSeason}-${episode.episode}`}
                  onClick={() => handleEpisodeSelect(Number(selectedSeason), episode.episode)}
                >
                  <div className="title-episode-thumb">
                    <span>{episode.episode}</span>
                  </div>
                  <div className="title-episode-copy">
                    <h3>{episode.title}</h3>
                    <p className="title-episode-duration">{episode.duration}</p>
                    <p>{episode.overview}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="title-similar-section">
        <div className="title-section-heading">
          <span className="title-section-accent" />
          <h2>Similar Titles</h2>
        </div>

        <div className="title-similar-grid">
          {relatedTitles.map((entry) => (
            <Link className="title-similar-card" to={getTitlePath(entry)} key={entry.id}>
              <div
                className="title-similar-poster"
                style={{
                  backgroundImage: entry.image
                    ? `linear-gradient(180deg, rgba(8, 8, 8, 0.12), rgba(8, 8, 8, 0.6)), url(${entry.image})`
                    : `linear-gradient(145deg, ${entry.colorStart}, ${entry.colorEnd})`,
                }}
              >
                <span className="title-similar-badge">{entry.type.toUpperCase()}</span>
                <div className="title-similar-copy">
                  <h3>{entry.title}</h3>
                  <p>{entry.year} | {entry.genres.join(" | ")}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default TitleDetailPage;
