import { useState } from "react";
import { Link } from "react-router-dom";
import { Film } from "lucide-react";
import { useRecommendations } from "../recommendations/useRecommendations";
import MovieCard from "../components/ui/MovieCard";
import MovieCardSkeleton from "../components/ui/MovieCardSkeleton";
import Pagination from "../components/ui/Pagination";

const PAGE_SIZE = 15;

const Recommendations = () => {
  const [page, setPage] = useState(1);
  const { recommendations, topGenreNames, hasSignal, isLoggedIn, isLoading } =
    useRecommendations();
  const totalPages = Math.ceil(recommendations.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(1, totalPages));
  const offset = (currentPage - 1) * PAGE_SIZE;
  const visibleRecommendations = recommendations.slice(offset, offset + PAGE_SIZE);

  // Not signed in.
  if (!isLoggedIn) {
    return (
      <EmptyState
        title="Sign in for recommendations"
        message="Log in and mark a few titles as Watched or Watching to get picks tuned to your taste."
        cta={{ to: "/signin", label: "Sign in" }}
      />
    );
  }

  // Signed in but nothing to learn from yet.
  if (!hasSignal) {
    return (
      <EmptyState
        title="Not enough to go on yet"
        message="Mark some movies or shows as Watched or Watching, and we'll recommend more like them."
        cta={{ to: "/browse", label: "Browse titles" }}
      />
    );
  }

  return (
    <div className="page-content">
      <div className="mb-8">
        <h1 className="page-title">
          Recommended for You
        </h1>
        {topGenreNames.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <span>Because you like</span>
            {topGenreNames.map((name) => (
              <span
                key={name}
                className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700"
              >
                {name}
              </span>
            ))}
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="collection-grid">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      ) : recommendations.length > 0 ? (
        <div className="collection-grid">
          {visibleRecommendations.map((item) => (
            <MovieCard
              key={`${item.mediaType}-${item.id}`}
              item={item}
              mediaType={item.mediaType}
            />
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-gray-500">
          No new recommendations right now — try adding more titles to your watchlist.
        </p>
      )}
      {!isLoading && (
        <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
      )}
    </div>
  );
};

const EmptyState = ({ title, message, cta }) => (
  <div className="page-width flex flex-col items-center justify-center py-24 text-center">
    <Film className="mb-4 h-12 w-12 text-gray-300" />
    <h1 className="page-title">{title}</h1>
    <p className="mt-2 max-w-md text-gray-500">{message}</p>
    <Link
      to={cta.to}
      className="mt-6 primary-action"
    >
      {cta.label}
    </Link>
  </div>
);

export default Recommendations;
