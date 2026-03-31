import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const outputPath = path.join(projectRoot, "src", "data", "mediaLibrary.tmdb.json");

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_LANGUAGE = process.env.TMDB_LANGUAGE || "en-GB";
const TMDB_REGION = process.env.TMDB_REGION || "GB";
const TMDB_IMAGE_SIZE = process.env.TMDB_IMAGE_SIZE || "original";
const TMDB_MOVIE_PAGES = Number(process.env.TMDB_MOVIE_PAGES || 2);
const TMDB_TV_PAGES = Number(process.env.TMDB_TV_PAGES || 2);

if (!TMDB_API_KEY) {
  console.error("Missing TMDB_API_KEY. Add it to your environment or .env.local before running the sync.");
  process.exit(1);
}

const genreNameFallbacks = {
  10759: "Action & Adventure",
  10765: "Sci-Fi & Fantasy",
  9648: "Mystery",
  10762: "Kids",
  10751: "Family",
  10763: "News",
  10764: "Reality",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
};

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const pickGradient = (id) => {
  const palette = [
    ["#6d1724", "#111827"],
    ["#0f6177", "#0b1326"],
    ["#6b3fd7", "#1d123f"],
    ["#bd4d29", "#2d1813"],
    ["#54816f", "#2c160e"],
    ["#7fe2ee", "#4a8d4f"],
    ["#af8e57", "#342012"],
    ["#2f5574", "#111827"],
  ];

  return palette[id % palette.length];
};

const minutesToDuration = (minutes) => {
  if (!minutes || Number.isNaN(minutes)) {
    return "";
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (!hours) {
    return `${remainingMinutes}m`;
  }

  return `${hours}h ${remainingMinutes}m`;
};

const episodeMinutesToDuration = (minutes) => {
  if (!minutes || Number.isNaN(minutes)) {
    return "";
  }

  return `${minutes} min`;
};

const buildImageUrl = (posterPath) => {
  if (!posterPath) {
    return "";
  }

  return `https://image.tmdb.org/t/p/${TMDB_IMAGE_SIZE}${posterPath}`;
};

const fetchTmdb = async (resource) => {
  const separator = resource.includes("?") ? "&" : "?";
  const url = `https://api.themoviedb.org/3/${resource}${separator}api_key=${TMDB_API_KEY}&language=${encodeURIComponent(TMDB_LANGUAGE)}&region=${encodeURIComponent(TMDB_REGION)}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`TMDB request failed for ${resource}: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

const loadGenreMaps = async () => {
  const [movieGenres, tvGenres] = await Promise.all([
    fetchTmdb("genre/movie/list"),
    fetchTmdb("genre/tv/list"),
  ]);

  const movieGenreMap = new Map(movieGenres.genres.map((genre) => [genre.id, genre.name]));
  const tvGenreMap = new Map(tvGenres.genres.map((genre) => [genre.id, genre.name]));

  return { movieGenreMap, tvGenreMap };
};

const fetchPagedResults = async (resource, pages) => {
  const results = [];

  for (let page = 1; page <= pages; page += 1) {
    const data = await fetchTmdb(`${resource}?page=${page}`);
    results.push(...data.results);
  }

  return results;
};

const fetchMovieDetails = async (tmdbId) => fetchTmdb(`movie/${tmdbId}?append_to_response=external_ids`);
const fetchTvDetails = async (tmdbId) => fetchTmdb(`tv/${tmdbId}?append_to_response=external_ids`);

const mapMovie = (movie, details, genreMap, indexOffset) => {
  const [colorStart, colorEnd] = pickGradient(movie.id);

  return {
    id: indexOffset,
    slug: slugify(movie.title),
    title: movie.title,
    type: "movie",
    category: "movie",
    imdbId: details.external_ids?.imdb_id || "",
    tmdbId: String(movie.id),
    year: movie.release_date ? Number(movie.release_date.slice(0, 4)) : null,
    rating: Number((movie.vote_average || 0).toFixed(1)),
    featured: indexOffset <= 10,
    featuredRank: indexOffset,
    genres: (movie.genre_ids || []).map((id) => genreMap.get(id)).filter(Boolean),
    description: movie.overview || "",
    duration: minutesToDuration(details.runtime),
    image: buildImageUrl(movie.poster_path),
    colorStart,
    colorEnd,
  };
};

const mapSeries = (show, details, genreMap, indexOffset) => {
  const [colorStart, colorEnd] = pickGradient(show.id);
  const genres = (show.genre_ids || [])
    .map((id) => genreMap.get(id) || genreNameFallbacks[id])
    .filter(Boolean);

  const category = genres.some((genre) => ["Animation", "Anime"].includes(genre)) ? "anime" : "series";
  const firstRuntime = Array.isArray(details.episode_run_time) ? details.episode_run_time[0] : null;
  const seasonCount = Math.min(details.number_of_seasons || 1, 3);

  return {
    id: indexOffset,
    slug: slugify(show.name),
    title: show.name,
    type: "series",
    category,
    imdbId: details.external_ids?.imdb_id || "",
    tmdbId: String(show.id),
    year: show.first_air_date ? Number(show.first_air_date.slice(0, 4)) : null,
    rating: Number((show.vote_average || 0).toFixed(1)),
    featured: indexOffset <= 10,
    featuredRank: indexOffset,
    genres,
    description: show.overview || "",
    image: buildImageUrl(show.poster_path),
    colorStart,
    colorEnd,
    seasons: Array.from({ length: seasonCount }, (_, seasonIndex) => ({
      season: seasonIndex + 1,
      episodes: [
        {
          episode: 1,
          title: "Episode 1",
          duration: episodeMinutesToDuration(firstRuntime),
          overview: "Add episode data from TMDB season endpoints when you want detailed episode cards.",
          image: "",
        },
      ],
    })),
  };
};

const dedupeByTmdbId = (items) => {
  const seen = new Set();

  return items.filter((item) => {
    const key = `${item.type}-${item.tmdbId}`;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
};

const main = async () => {
  const { movieGenreMap, tvGenreMap } = await loadGenreMaps();

  const movieResults = await fetchPagedResults("movie/popular", TMDB_MOVIE_PAGES);
  const tvResults = await fetchPagedResults("tv/popular", TMDB_TV_PAGES);

  const movieItems = await Promise.all(
    movieResults.map(async (movie, index) => {
      const details = await fetchMovieDetails(movie.id);
      return mapMovie(movie, details, movieGenreMap, index + 1);
    })
  );

  const tvItems = await Promise.all(
    tvResults.map(async (show, index) => {
      const details = await fetchTvDetails(show.id);
      return mapSeries(show, details, tvGenreMap, movieItems.length + index + 1);
    })
  );

  const output = dedupeByTmdbId([...movieItems, ...tvItems]);

  await fs.writeFile(outputPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");
  console.log(`Wrote ${output.length} items to ${outputPath}`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
