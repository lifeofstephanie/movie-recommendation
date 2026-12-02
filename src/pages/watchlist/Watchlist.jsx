import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Film } from "lucide-react";
import { CATEGORIES, useWatchlist } from "../../watchlist/WatchlistContext";
import MovieCard from "../../components/ui/MovieCard";
import Pagination from "../../components/ui/Pagination";

const PAGE_SIZE = 15;

const Watchlist = () => {
  const { lists, counts } = useWatchlist();
  const [params, setParams] = useSearchParams();

  const tab = params.get("tab");
  const category = CATEGORIES.find(({ id }) => id === tab) ?? CATEGORIES[0];
  const active = category.id;
  const [sectionState, setSectionState] = useState({});
  const { search = "", page = 1 } = sectionState[active] ?? {};

  const updateSection = (changes) => {
    setSectionState((previous) => ({
      ...previous,
      [active]: { ...previous[active], ...changes },
    }));
  };

  const items = lists[active] || [];
  const query = search.trim().toLowerCase();
  const matches = items.filter((item) =>
    (item.title || item.name || "Untitled").toLowerCase().includes(query)
  );
  const totalPages = Math.ceil(matches.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(1, totalPages));
  const offset = (currentPage - 1) * PAGE_SIZE;
  const visibleItems = matches.slice(offset, offset + PAGE_SIZE);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">My Watchlist</h1>

      {/* Tabs */}
      <div className="mb-8 flex flex-wrap gap-2 border-b border-gray-200">
        {CATEGORIES.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setParams({ tab: id }, { replace: true })}
            className={`relative -mb-px flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
              active === id
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            {label}
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                active === id ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-500"
              }`}
            >
              {counts[id] ?? 0}
            </span>
          </button>
        ))}
      </div>

      <input
        type="search"
        aria-label={`Search ${category.label}`}
        placeholder={`Search ${category.label.toLowerCase()}...`}
        value={search}
        onChange={(event) => updateSection({ search: event.target.value, page: 1 })}
        className="mb-6 w-full rounded-lg border border-gray-300 px-3 py-2 sm:max-w-sm"
      />

      {visibleItems.length > 0 ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {visibleItems.map((item) => (
            <MovieCard
              key={`${item.mediaType}-${item.id}`}
              item={item}
              mediaType={item.mediaType}
            />
          ))}
        </div>
      ) : query ? (
        <p className="text-gray-600">No titles match your search.</p>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-20 text-center">
          <Film className="mb-4 h-12 w-12 text-gray-300" />
          <p className="text-lg font-medium text-gray-700">Nothing here yet</p>
          <p className="mt-1 text-sm text-gray-500">
            Browse titles and add them to your list.
          </p>
          <Link
            to="/"
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
          >
            Discover movies
          </Link>
        </div>
      )}
      <Pagination
        page={currentPage}
        totalPages={totalPages}
        onPageChange={(nextPage) => updateSection({ page: nextPage })}
      />
    </div>
  );
};

export default Watchlist;
