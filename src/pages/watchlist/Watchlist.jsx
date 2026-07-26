import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Film } from "lucide-react";
import { CATEGORIES, useWatchlist } from "../../watchlist/WatchlistContext";
import MovieCard from "../../components/ui/MovieCard";

const Watchlist = () => {
  const { lists, counts } = useWatchlist();
  const [params, setParams] = useSearchParams();

  const initial = CATEGORIES.some((c) => c.id === params.get("tab"))
    ? params.get("tab")
    : CATEGORIES[0].id;
  const [active, setActive] = useState(initial);

  const selectTab = (id) => {
    setActive(id);
    setParams({ tab: id }, { replace: true });
  };

  const items = lists[active] || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">My Watchlist</h1>

      {/* Tabs */}
      <div className="mb-8 flex flex-wrap gap-2 border-b border-gray-200">
        {CATEGORIES.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => selectTab(id)}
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

      {items.length > 0 ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {items.map((item) => (
            <MovieCard
              key={`${item.mediaType}-${item.id}`}
              item={item}
              mediaType={item.mediaType}
            />
          ))}
        </div>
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
    </div>
  );
};

export default Watchlist;
