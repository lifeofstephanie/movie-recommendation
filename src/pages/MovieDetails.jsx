import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { Star, Calendar, Clock, Activity } from "lucide-react";
import WatchlistButton from "../components/ui/WatchlistButton";
import MovieCarousel from "../components/home/MovieCarousel";
import DetailSkeleton from "../components/ui/DetailSkeleton";
import TrailerPlayer from "../components/ui/TrailerPlayer";
import WhereToWatch from "../components/ui/WhereToWatch";
import { pickTrailerKey } from "../utils/tmdb";

const MovieDetails = () => {
  const API_KEY = process.env.REACT_APP_BEARER_API_KEY;
  const { id } = useParams();

  const {
    isLoading: isMovieLoading,
    error: movieError,
    data: movieData,
  } = useQuery({
    queryKey: ["movieDetails", id],
    queryFn: () =>
      fetch(
        `https://api.themoviedb.org/3/movie/${id}?language=en-US&append_to_response=videos`,
        { headers: { Authorization: `Bearer ${API_KEY}` } }
      ).then((res) => res.json()),
  });

  const { data: providersData } = useQuery({
    queryKey: ["movieProviders", id],
    queryFn: () =>
      fetch(`https://api.themoviedb.org/3/movie/${id}/watch/providers`, {
        headers: { Authorization: `Bearer ${API_KEY}` },
      }).then((res) => res.json()),
  });

  const {
    isLoading: recLoading,
    error: recError,
    data: recData,
  } = useQuery({
    queryKey: ["recommendation", id],
    queryFn: () =>
      fetch(`https://api.themoviedb.org/3/movie/${id}/recommendations`, {
        headers: { Authorization: `Bearer ${API_KEY}` },
      }).then((res) => res.json()),
  });

  if (isMovieLoading || recLoading) return <DetailSkeleton />;
  if (movieError || recError)
    return "Error: " + (movieError?.message || recError?.message);

  const backdrop = movieData.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${movieData.backdrop_path}`
    : null;
  const poster = movieData.poster_path
    ? `https://image.tmdb.org/t/p/w500${movieData.poster_path}`
    : null;
  const year = movieData.release_date?.substring(0, 4);
  const trailerKey = pickTrailerKey(movieData.videos?.results);
  const hasProviders =
    Object.keys(providersData?.results || {}).length > 0;

  const stats = [
    { icon: Star, label: "Rating", value: movieData.vote_average?.toFixed(1) },
    { icon: Calendar, label: "Released", value: year || "N/A" },
    { icon: Clock, label: "Runtime", value: movieData.runtime ? `${movieData.runtime} min` : "N/A" },
    { icon: Activity, label: "Status", value: movieData.status || "N/A" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Backdrop banner */}
      <div className="relative">
        {backdrop && (
          <div className="absolute inset-0 h-full w-full overflow-hidden">
            <img src={backdrop} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-50 via-gray-900/80 to-gray-900/60" />
          </div>
        )}

        <div className="container relative mx-auto px-4 pt-10 pb-8">
          <div className="flex flex-col gap-8 md:flex-row">
            {/* Poster */}
            <div className="mx-auto w-48 shrink-0 sm:w-56 md:mx-0">
              {poster ? (
                <img
                  src={poster}
                  alt={movieData.title}
                  className="w-full rounded-2xl shadow-2xl ring-1 ring-black/10"
                />
              ) : (
                <div className="flex aspect-[2/3] w-full items-center justify-center rounded-2xl bg-gray-200 text-gray-400">
                  No image
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 text-white md:pt-4">
              <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-4xl lg:text-5xl">
                {movieData.title}
              </h1>
              {movieData.tagline && (
                <p className="mt-2 text-lg italic text-gray-300">{movieData.tagline}</p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {movieData.genres?.length
                  ? movieData.genres.map((genre) => (
                      <span
                        key={genre.id}
                        className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm text-white backdrop-blur"
                      >
                        {genre.name}
                      </span>
                    ))
                  : null}
              </div>

              <p className="mt-5 max-w-3xl text-gray-200">{movieData.overview}</p>

              <div className="mt-6">
                <WatchlistButton item={movieData} mediaType="movie" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="container mx-auto px-4">
        <div className="-mt-2 grid grid-cols-2 gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100 sm:grid-cols-4">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-xs uppercase tracking-wide text-gray-400">{label}</div>
                <div className="font-semibold">{value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trailer + where to watch */}
      {(trailerKey || hasProviders) && (
        <section className="container mx-auto px-4 py-10">
          <div className="grid gap-8 lg:grid-cols-3">
            {trailerKey && (
              <div className="lg:col-span-2">
                <h2 className="mb-4 text-2xl font-bold text-gray-900">Trailer</h2>
                <TrailerPlayer videoKey={trailerKey} />
              </div>
            )}
            {hasProviders && (
              <div className={trailerKey ? "" : "lg:col-span-3"}>
                <WhereToWatch providers={providersData.results} />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Recommendations */}
      {recData?.results?.length > 0 && (
        <MovieCarousel
          title="More Like This"
          items={recData.results}
          mediaType="movie"
          seeMoreTo={null}
        />
      )}
    </div>
  );
};

export default MovieDetails;
