import { Link } from "react-router-dom";
import { Sparkles, Film } from "lucide-react";
import { useRecommendations } from "../recommendations/useRecommendations";
import MovieCard from "../components/ui/MovieCard";
import MovieCardSkeleton from "../components/ui/MovieCardSkeleton";

const Recommendations = () => {
  const { recommendations, topGenreNames, hasSignal, isLoggedIn, isLoading } =
    useRecommendations();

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
        cta={{ to: "/genres", label: "Browse titles" }}
      />
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="flex items-center gap-2 text-3xl font-bold text-gray-900">
          <Sparkles className="h-7 w-7 text-blue-600" />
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
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 15 }).map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      ) : recommendations.length > 0 ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {recommendations.map((item) => (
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
    </div>
  );
};

const EmptyState = ({ title, message, cta }) => (
  <div className="container mx-auto flex flex-col items-center justify-center px-4 py-24 text-center">
    <Film className="mb-4 h-12 w-12 text-gray-300" />
    <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
    <p className="mt-2 max-w-md text-gray-500">{message}</p>
    <Link
      to={cta.to}
      className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
    >
      {cta.label}
    </Link>
  </div>
);

export default Recommendations;
