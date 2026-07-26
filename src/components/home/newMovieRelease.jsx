import { useQuery } from "@tanstack/react-query";
import MovieCarousel from "./MovieCarousel";

export default function NewMovieReleases() {
  const API_KEY = process.env.REACT_APP_BEARER_API_KEY;

  const { isLoading, error, data } = useQuery({
    queryKey: ["upcomingMovies"],
    queryFn: () =>
      fetch(
        "https://api.themoviedb.org/3/movie/upcoming?language=en-US&page=1",
        {
          headers: {
            Authorization: `Bearer ${API_KEY}`,
          },
        }
      ).then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP status ${res.status}`);
        }
        return res.json();
      }),
  });

  return (
    <MovieCarousel
      title="Upcoming Movies"
      items={data?.results || []}
      mediaType="movie"
      isLoading={isLoading}
      error={error}
    />
  );
}
