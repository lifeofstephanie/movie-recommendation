import { useQuery } from "@tanstack/react-query";
import MovieCarousel from "./MovieCarousel";

export function usePopularMovies() {
  return useQuery({
    queryKey: ["popularMovies"],
    queryFn: async ({ signal }) => {
      const response = await fetch("https://api.themoviedb.org/3/movie/popular?language=en-US", {
        headers: {
          Authorization: `Bearer ${process.env.REACT_APP_BEARER_API_KEY}`,
        },
        signal,
      });
      if (!response.ok) throw new Error(`HTTP status ${response.status}`);
      return response.json();
    },
  });
}

export default function PopularMovies({ items, isLoading, error }) {
  return (
    <MovieCarousel
      title="Popular Movies"
      items={items}
      isLoading={isLoading}
      error={error}
    />
  );
}
