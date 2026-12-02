/**
 * Pick the best YouTube trailer key from a TMDB `videos.results` array.
 * Prefers an official Trailer, then any Trailer, then a Teaser, then anything.
 */
export const pickTrailerKey = (videos = []) => {
  const yt = videos.filter((v) => v.site === "YouTube");
  const find = (type, officialOnly) =>
    yt.find((v) => v.type === type && (!officialOnly || v.official));
  return (
    find("Trailer", true)?.key ||
    find("Trailer", false)?.key ||
    find("Teaser", false)?.key ||
    yt[0]?.key ||
    null
  );
};

export const TMDB_MAX_PAGES = 500;

export function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function fetchTmdb(path, params, signal) {
  const response = await fetch(
    `https://api.themoviedb.org/3/${path}?${new URLSearchParams(params)}`,
    {
      headers: { Authorization: `Bearer ${process.env.REACT_APP_BEARER_API_KEY}` },
      signal,
    }
  );
  if (!response.ok) {
    throw new Error(`HTTP status ${response.status}`);
  }
  return response.json();
}

export async function fetchMovieReleases({
  startDate,
  endDate,
  sortBy = "primary_release_date.asc",
  page = 1,
  signal,
}) {
  const params = new URLSearchParams({
    "primary_release_date.gte": startDate,
    sort_by: sortBy,
    page,
  });
  if (endDate) params.set("primary_release_date.lte", endDate);

  const { results, total_pages } = await fetchTmdb("discover/movie", params, signal);
  return {
    results: results.filter(({ release_date }) =>
      release_date >= startDate && (!endDate || release_date <= endDate)
    ),
    totalPages: Math.min(total_pages, TMDB_MAX_PAGES),
  };
}

export async function searchUpcomingMovies({ query, startDate, endDate, signal }) {
  const fetchPage = (page) => {
    const params = new URLSearchParams({ query, page });
    if (endDate && startDate.slice(0, 4) === endDate.slice(0, 4)) {
      params.set("primary_release_year", endDate.slice(0, 4));
    }
    return fetchTmdb("search/movie", params, signal);
  };

  const first = await fetchPage(1);
  const totalPages = Math.min(first.total_pages, TMDB_MAX_PAGES);
  const matches = new Map();
  const addResults = ({ results }) => {
    for (const movie of results) {
      if (movie.release_date >= startDate && (!endDate || movie.release_date <= endDate)) {
        matches.set(movie.id, movie);
      }
    }
  };

  addResults(first);
  // TMDB search returns relevance-ranked pages. Collect matches before sorting.
  const batchSize = 5;
  for (let page = 2; page <= totalPages; page += batchSize) {
    const batch = await Promise.all(
      Array.from(
        { length: Math.min(batchSize, totalPages - page + 1) },
        (_, offset) => fetchPage(page + offset)
      )
    );
    batch.forEach(addResults);
  }

  return [...matches.values()].sort((a, b) =>
    a.release_date.localeCompare(b.release_date)
  );
}
