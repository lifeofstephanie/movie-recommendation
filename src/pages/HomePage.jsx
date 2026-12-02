import Hero from "../components/gen/Hero";
import RecommendedForYou from "../components/home/RecommendedForYou";
import NewMovieReleases from "../components/home/newMovieRelease";
import PopularMovies, { usePopularMovies } from "../components/home/PopularMovies";
import TrendingTvShows from "../components/home/TrendingTvShows";

export default function HomePage() {
  const { data, isLoading, error } = usePopularMovies();
  const popularMovies = data?.results ?? [];
  const featuredMovie = popularMovies.find((movie) => movie.backdrop_path);

  return (
    <div className="home-page pb-12">
      <Hero movie={featuredMovie} />
      <div className="page-width">
        <RecommendedForYou />
        <NewMovieReleases />
        <PopularMovies items={popularMovies} isLoading={isLoading} error={error} />
        <TrendingTvShows />
      </div>
    </div>
  );
}
