import { useQuery } from "@tanstack/react-query";
import MovieCarousel from "./MovieCarousel";

export default function PopularMovies() {
  const API_KEY = process.env.REACT_APP_BEARER_API_KEY;

  const { isLoading, error, data } = useQuery({
    queryKey: ["popularMovies"],
    queryFn: () =>
      fetch("https://api.themoviedb.org/3/movie/popular?language=en-US", {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
        },
      }).then((res) => res.json()),
  });

  return (
    <MovieCarousel
      title="Popular Movies"
      items={data?.results || []}
      mediaType="movie"
      isLoading={isLoading}
      error={error}
    />
  );
}
