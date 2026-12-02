import { useQuery } from "@tanstack/react-query";
import { formatDate, fetchMovieReleases } from "../../utils/tmdb";
import MovieCarousel from "./MovieCarousel";

const UPCOMING_START = "2026-01-01";
const UPCOMING_END = "2026-12-31";

function MovieReleaseCarousel({ title, startDate, endDate, sortBy, emptyMessage, seeMoreTo = null, showReleaseDate = false }) {
  const { isLoading, error, data } = useQuery({
    queryKey: ["movieReleases", startDate, endDate, sortBy],
    queryFn: ({ signal }) => fetchMovieReleases({ startDate, endDate, sortBy, signal }),
    select: (data) => data.results,
    enabled: startDate <= endDate,
  });

  return (
    <MovieCarousel
      title={title}
      items={data}
      isLoading={isLoading}
      error={error}
      seeMoreTo={seeMoreTo}
      showReleaseDate={showReleaseDate}
      emptyMessage={emptyMessage}
    />
  );
}

export default function NewMovieReleases() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  const tomorrow = new Date(year, month, day + 1);
  const lastDayThreeMonthsAgo = new Date(year, month - 2, 0).getDate();
  const threeMonthsAgo = new Date(
    year,
    month - 3,
    Math.min(day, lastDayThreeMonthsAgo)
  );
  const upcomingStart = formatDate(tomorrow);

  return (
    <>
      <MovieReleaseCarousel
        title="Upcoming Movies"
        seeMoreTo="/upcoming"
        showReleaseDate
        startDate={upcomingStart < UPCOMING_START ? UPCOMING_START : upcomingStart}
        endDate={UPCOMING_END}
        sortBy="primary_release_date.asc"
        emptyMessage="No upcoming 2026 releases found."
      />
      <MovieReleaseCarousel
        title="New Movies"
        startDate={formatDate(threeMonthsAgo)}
        endDate={formatDate(today)}
        sortBy="primary_release_date.desc"
        emptyMessage="No movie releases found in the past three months."
      />
    </>
  );
}
