import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";

/**
 * Watchlist state, persisted to localStorage, namespaced per user.
 *
 * Each account gets its own key (`mm_watchlist_<uid>`), so different users keep
 * separate lists and switching accounts loads the right one. Logged-out
 * visitors use a shared "guest" bucket. Three categories are kept as separate
 * arrays. Each item is normalized so a movie and a TV show look the same to the
 * UI (and so it's easy to feed the recommendation engine later). Items are
 * keyed by `${mediaType}-${id}` so the same title can't land in two categories.
 */

const storageKeyFor = (uid) => `mm_watchlist_${uid || "guest"}`;

export const CATEGORIES = [
  { id: "toWatch", label: "To Watch" },
  { id: "watching", label: "Watching" },
  { id: "watched", label: "Watched" },
];

const EMPTY = { toWatch: [], watching: [], watched: [] };

const WatchlistContext = createContext(null);

const keyOf = (id, mediaType) => `${mediaType}-${id}`;

// Turn a raw TMDB movie/tv object into our normalized shape.
export const normalizeItem = (raw, mediaType = "movie") => ({
  id: raw.id,
  mediaType,
  title: raw.title || raw.name || "Untitled",
  poster_path: raw.poster_path || null,
  vote_average: raw.vote_average ?? null,
  overview: raw.overview || "",
  date: raw.release_date || raw.first_air_date || "",
  genre_ids: raw.genre_ids || (raw.genres || []).map((g) => g.id),
  addedAt: Date.now(),
});

export const WatchlistProvider = ({ children }) => {
  const { user } = useAuth();
  const storageKey = storageKeyFor(user?.uid);
  const [lists, setLists] = useState(EMPTY);

  // Load the current user's list whenever the account changes.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setLists(saved ? { ...EMPTY, ...JSON.parse(saved) } : EMPTY);
    } catch {
      localStorage.removeItem(storageKey);
      setLists(EMPTY);
    }
  }, [storageKey]);

  const commit = (next) => {
    setLists(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };

  // Which category is this title in? Returns the category id or null.
  const getStatus = (id, mediaType) => {
    const k = keyOf(id, mediaType);
    return (
      CATEGORIES.find(({ id: cat }) =>
        lists[cat].some((m) => keyOf(m.id, m.mediaType) === k)
      )?.id || null
    );
  };

  // Add (or move) a title to a category. Removes it from any other category.
  const setCategory = (raw, mediaType, category) => {
    const item = normalizeItem(raw, mediaType);
    const k = keyOf(item.id, item.mediaType);
    const next = {};
    for (const { id: cat } of CATEGORIES) {
      next[cat] = lists[cat].filter((m) => keyOf(m.id, m.mediaType) !== k);
    }
    next[category] = [item, ...next[category]];
    commit(next);
  };

  const removeItem = (id, mediaType) => {
    const k = keyOf(id, mediaType);
    const next = {};
    for (const { id: cat } of CATEGORIES) {
      next[cat] = lists[cat].filter((m) => keyOf(m.id, m.mediaType) !== k);
    }
    commit(next);
  };

  const counts = useMemo(
    () =>
      CATEGORIES.reduce(
        (acc, { id }) => ({ ...acc, [id]: lists[id].length }),
        {}
      ),
    [lists]
  );

  return (
    <WatchlistContext.Provider
      value={{ lists, counts, getStatus, setCategory, removeItem }}
    >
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = () => {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error("useWatchlist must be used within a <WatchlistProvider>");
  return ctx;
};
