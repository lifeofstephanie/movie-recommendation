import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../auth/AuthContext";
import { useStreamingPreferences } from "../streaming/StreamingPreferences";
import { streamingFilters } from "../streaming/tmdbStreaming";
import { fetchTmdb, formatDate } from "../utils/tmdb";
import { useWatchlist } from "../watchlist/WatchlistContext";

/**
 * Content-based recommendations, computed client-side.
 *
 * 1. Signal  – the user's "Watched" and "Watching" titles (To Watch is ignored,
 *    since it reflects intent, not proven taste). Watched counts more.
 * 2. Profile – a weighted count of the genres across those titles, kept
 *    separately for movies and TV (TMDB genre ids differ between the two).
 * 3. Candidates – TMDB /discover for the top genres of each media type.
 * 4. Ranking – each candidate is scored by how well its genres overlap the
 *    profile (plus a small rating tie-breaker). Titles already in any watchlist
 *    category are removed.
 */

const TOP_GENRE_COUNT = 3;
const WEIGHTS = { watched: 2, watching: 1 };
const TEN_MIN = 1000 * 60 * 10;

const topKeys = (counts, n) =>
  Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([id]) => id);

// Convert raw counts into fractions that sum to 1 (a simple affinity vector).
const normalize = (counts) => {
  const total = Object.values(counts).reduce((s, v) => s + v, 0) || 1;
  const out = {};
  for (const [id, v] of Object.entries(counts)) out[id] = v / total;
  return out;
};

export function useRecommendations({ limit, onMyServices = false, maxRuntime } = {}) {
  const { user } = useAuth();
  const { lists } = useWatchlist();
  const { region, providerIds } = useStreamingPreferences();
  const usingServices = onMyServices && providerIds.length > 0;
  const availability = streamingFilters(usingServices ? "services" : "all", region, providerIds);
  const today = usingServices || maxRuntime ? formatDate(new Date()) : null;

  // 1. Signal: watched + watching only.
  const signal = useMemo(
    () => [
      ...(lists.watched || []).map((i) => ({ ...i, weight: WEIGHTS.watched })),
      ...(lists.watching || []).map((i) => ({ ...i, weight: WEIGHTS.watching })),
    ],
    [lists]
  );

  // 2. Genre affinity, split by media type.
  const { movieGenres, tvGenres } = useMemo(() => {
    const movieGenres = {};
    const tvGenres = {};
    for (const item of signal) {
      const target = item.mediaType === "tv" ? tvGenres : movieGenres;
      for (const g of item.genre_ids || []) {
        target[g] = (target[g] || 0) + item.weight;
      }
    }
    return { movieGenres, tvGenres };
  }, [signal]);

  const topMovieGenres = topKeys(movieGenres, TOP_GENRE_COUNT);
  const topTvGenres = topKeys(tvGenres, TOP_GENRE_COUNT);
  const hasSignal =
    signal.length > 0 && (topMovieGenres.length > 0 || topTvGenres.length > 0);

  // 3. Candidate generation via /discover.
  const discover = (type, genres, signal) => {
    const dateField = type === "tv" ? "first_air_date" : "primary_release_date";
    return fetchTmdb(`discover/${type}`, {
      sort_by: "popularity.desc",
      "vote_count.gte": 100,
      with_genres: genres.join("|"),
      ...(today ? { [`${dateField}.lte`]: today } : {}),
      ...(maxRuntime ? { "with_runtime.gte": 1, "with_runtime.lte": maxRuntime } : {}),
      ...availability,
    }, signal);
  };

  const movieQuery = useQuery({
    queryKey: ["rec-discover-movie", topMovieGenres, availability, today, maxRuntime],
    queryFn: ({ signal }) => discover("movie", topMovieGenres, signal),
    enabled: Boolean(user) && topMovieGenres.length > 0,
    staleTime: TEN_MIN,
  });

  const tvQuery = useQuery({
    queryKey: ["rec-discover-tv", topTvGenres, availability, today, maxRuntime],
    queryFn: ({ signal }) => discover("tv", topTvGenres, signal),
    enabled: Boolean(user) && topTvGenres.length > 0,
    staleTime: TEN_MIN,
  });

  // Genre id -> name, for the "Because you like…" chips.
  const genreNamesQuery = useQuery({
    queryKey: ["rec-genre-names"],
    queryFn: async ({ signal }) => {
      const [m, t] = await Promise.all([
        fetchTmdb("genre/movie/list", {}, signal),
        fetchTmdb("genre/tv/list", {}, signal),
      ]);
      const map = {};
      [...(m.genres || []), ...(t.genres || [])].forEach((g) => {
        map[g.id] = g.name;
      });
      return map;
    },
    enabled: Boolean(user) && hasSignal,
    staleTime: 1000 * 60 * 60,
  });

  const genreNames = genreNamesQuery.data;

  // 4. Score, filter out owned titles, rank.
  const recommendations = useMemo(() => {
    const owned = new Set();
    for (const cat of ["toWatch", "watching", "watched"]) {
      for (const m of lists[cat] || []) owned.add(`${m.mediaType}-${m.id}`);
    }

    const movieFrac = normalize(movieGenres);
    const tvFrac = normalize(tvGenres);

    const scoreOf = (raw, mediaType) => {
      const frac = mediaType === "tv" ? tvFrac : movieFrac;
      const affinity = (raw.genre_ids || []).reduce(
        (s, g) => s + (frac[g] || 0),
        0
      );
      return affinity * 10 + (raw.vote_average || 0) / 10;
    };

    const pool = [];
    for (const raw of movieQuery.data?.results || []) {
      if (owned.has(`movie-${raw.id}`)) continue;
      pool.push({ ...raw, mediaType: "movie", __score: scoreOf(raw, "movie") });
    }
    for (const raw of tvQuery.data?.results || []) {
      if (owned.has(`tv-${raw.id}`)) continue;
      pool.push({ ...raw, mediaType: "tv", __score: scoreOf(raw, "tv") });
    }

    pool.sort((a, b) => b.__score - a.__score);
    const ranked = limit ? pool.slice(0, limit) : pool;
    if (!maxRuntime || !genreNames) return ranked;

    return ranked.map((item) => {
      const affinity = item.mediaType === "tv" ? tvFrac : movieFrac;
      const strongestGenre = (item.genre_ids || []).reduce((best, id) =>
        (affinity[id] || 0) > (affinity[best] || 0) ? id : best, null
      );
      return { ...item, matchedGenre: genreNames[strongestGenre] };
    });
  }, [movieQuery.data, tvQuery.data, movieGenres, tvGenres, lists, limit, maxRuntime, genreNames]);

  // Top overall genres (combined) as names.
  const topGenreNames = useMemo(() => {
    const map = genreNamesQuery.data || {};
    const combined = {};
    for (const [g, v] of Object.entries(movieGenres))
      combined[g] = (combined[g] || 0) + v;
    for (const [g, v] of Object.entries(tvGenres))
      combined[g] = (combined[g] || 0) + v;
    return topKeys(combined, 4)
      .map((id) => map[id])
      .filter(Boolean);
  }, [genreNamesQuery.data, movieGenres, tvGenres]);

  return {
    recommendations,
    topGenreNames,
    hasSignal: Boolean(user) && hasSignal,
    isLoggedIn: Boolean(user),
    isLoading: movieQuery.isLoading || tvQuery.isLoading,
    isError: movieQuery.isError || tvQuery.isError,
    hasServices: providerIds.length > 0,
    usingServices,
  };
}
