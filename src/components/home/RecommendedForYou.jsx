import { useRecommendations } from "../../recommendations/useRecommendations";
import MovieCarousel from "./MovieCarousel";

/**
 * Home-page "Recommended for You" row. Renders nothing until the user is
 * logged in and has enough Watched/Watching history to work from.
 */
export default function RecommendedForYou() {
  const { recommendations, hasSignal, isLoading, isError } = useRecommendations({
    limit: 18,
  });

  if (!hasSignal) return null;

  return (
    <MovieCarousel
      title="Recommended for You"
      items={recommendations}
      isLoading={isLoading}
      error={isError}
      seeMoreTo="/recommendations"
    />
  );
}
