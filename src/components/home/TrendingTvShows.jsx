import { useQuery } from "@tanstack/react-query";
import MovieCarousel from "./MovieCarousel";

export default function TrendingTvShows() {
  const API_KEY = process.env.REACT_APP_BEARER_API_KEY;

  const { isLoading, error, data } = useQuery({
    queryKey: ["trendingTvShows"],
    queryFn: () =>
      fetch("https://api.themoviedb.org/3/trending/tv/day", {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
        },
      }).then((res) => res.json()),
  });

  return (
    <MovieCarousel
      title="Trending TV Shows"
      items={data?.results || []}
      mediaType="tv"
      isLoading={isLoading}
      error={error}
    />
  );
}
