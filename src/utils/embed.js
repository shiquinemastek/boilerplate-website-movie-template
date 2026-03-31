export function getEmbedUrl(item, options = {}) {
  if (!item) {
    return "#";
  }

  const baseUrl = "https://www.vidking.net/embed";
  const sharedParams = "color=9146ff&autoPlay=true";

  if (item.type === "movie") {
    return `${baseUrl}/movie/${item.tmdbId}?${sharedParams}`;
  }

  const season = options.season ?? item.seasons?.[0]?.season;
  const episode = options.episode ?? item.seasons?.[0]?.episodes?.[0]?.episode;

  return `${baseUrl}/tv/${item.tmdbId}/${season}/${episode}?${sharedParams}`;
}

export function getTitlePath(item) {
  return `/title/${item.slug}`;
}

export function findLibraryItemByTitle(items, title) {
  const normalizedTitle = title?.trim().toLowerCase();

  if (!normalizedTitle) {
    return null;
  }

  return items.find((item) => item.title.trim().toLowerCase() === normalizedTitle) ?? null;
}
