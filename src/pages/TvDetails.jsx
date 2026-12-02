import AudienceReviews from "../components/ui/AudienceReviews";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { Star, Calendar, Tv, Activity } from "lucide-react";
import WatchlistButton from "../components/ui/WatchlistButton";
import MovieCarousel from "../components/home/MovieCarousel";
import DetailSkeleton from "../components/ui/DetailSkeleton";
import TrailerPlayer from "../components/ui/TrailerPlayer";
import WhereToWatch from "../components/ui/WhereToWatch";
import { pickTrailerKey } from "../utils/tmdb";

const TVSeriesDetails = () => {
  const API_KEY = process.env.REACT_APP_BEARER_API_KEY;
  const { id } = useParams();

  const {
    isLoading: isTvLoading,
    error: tvError,
    data: tvData,
  } = useQuery({
    queryKey: ["tvSeriesDetails", id],
    queryFn: () =>
      fetch(
        `https://api.themoviedb.org/3/tv/${id}?language=en-US&append_to_response=videos`,
        { headers: { Authorization: `Bearer ${API_KEY}` } }
      ).then((res) => res.json()),
  });

  const { data: providersData } = useQuery({
    queryKey: ["tvProviders", id],
    queryFn: () =>
      fetch(`https://api.themoviedb.org/3/tv/${id}/watch/providers`, {
        headers: { Authorization: `Bearer ${API_KEY}` },
      }).then((res) => res.json()),
  });

  const {
    isLoading: isRecLoading,
    error: recError,
    data: recData,
  } = useQuery({
    queryKey: ["tvSeriesRecommendation", id],
    queryFn: () =>
      fetch(`https://api.themoviedb.org/3/tv/${id}/recommendations`, {
        headers: { Authorization: `Bearer ${API_KEY}` },
      }).then((res) => res.json()),
  });

  if (isRecLoading || isTvLoading) return <DetailSkeleton />;
  if (tvError || recError)
    return <p role="alert" className="page-content text-red-700">Couldn’t load this series.</p>;

  const backdrop = tvData.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${tvData.backdrop_path}`
    : null;
  const poster = tvData.poster_path
    ? `https://image.tmdb.org/t/p/w500${tvData.poster_path}`
    : null;
  const year = tvData.first_air_date?.substring(0, 4);
  const showName =
    tvData.name === tvData.original_name
      ? tvData.name
      : `${tvData.name} (${tvData.original_name})`;
  const trailerKey = pickTrailerKey(tvData.videos?.results);
  const hasProviders =
    Object.keys(providersData?.results || {}).length > 0;

  const stats = [
    { icon: Star, label: "Rating", value: tvData.vote_average?.toFixed(1) },
    { icon: Calendar, label: "First Aired", value: year || "N/A" },
    { icon: Tv, label: "Seasons", value: tvData.number_of_seasons ?? "N/A" },
    { icon: Activity, label: "Status", value: tvData.status || "N/A" },
  ];

  return (
    <div className="min-h-screen pb-8">
      <div className="detail-hero relative">
        {backdrop && (
          <div className="absolute inset-0 h-full w-full overflow-hidden">
            <img src={backdrop} alt="" className="h-full w-full object-cover" />
            <div className="detail-scrim absolute inset-0" />
          </div>
        )}

        <div className="page-width relative pt-10 pb-8 sm:pt-14 sm:pb-12">
          <div className="flex flex-col gap-8 md:flex-row">
            <div className="mx-auto w-48 shrink-0 sm:w-56 md:mx-0">
              {poster ? (
                <img
                  src={poster}
                  alt={tvData.name}
                  className="w-full rounded-2xl shadow-2xl ring-1 ring-black/10"
                />
              ) : (
                <div className="flex aspect-[2/3] w-full items-center justify-center rounded-2xl bg-gray-200 text-gray-400">
                  No image
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 text-white md:pt-4">
              <h1 className="display-type break-words text-4xl sm:text-5xl lg:text-6xl">
                {showName}
              </h1>
              {tvData.tagline && (
                <p className="mt-2 text-lg italic text-gray-300">{tvData.tagline}</p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {tvData.genres?.length
                  ? tvData.genres.map((genre) => (
                      <span
                        key={genre.id}
                        className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm text-white backdrop-blur"
                      >
                        {genre.name}
                      </span>
                    ))
                  : null}
              </div>

              <p className="mt-5 max-w-3xl text-gray-200">{tvData.overview}</p>

              <div className="mt-6">
                <WatchlistButton item={tvData} mediaType="tv" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="page-width">
        <div className="surface mt-6 grid grid-cols-2 gap-4 p-5 sm:grid-cols-4">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-xs font-medium text-slate-600">{label}</div>
                <div className="font-semibold">{value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trailer + where to watch */}
      {(trailerKey || hasProviders) && (
        <section className="page-width py-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {trailerKey && (
              <div className="lg:col-span-2">
                <h2 className="display-type mb-4 text-3xl">Trailer</h2>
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

      <AudienceReviews key={id} id={id} mediaType="tv" />

      {recData?.results?.length > 0 && (
        <MovieCarousel
          title="More Like This"
          items={recData.results}
          mediaType="tv"
          seeMoreTo={null}
        />
      )}
    </div>
  );
};

export default TVSeriesDetails;
