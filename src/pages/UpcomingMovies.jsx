import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MovieCard from "../components/ui/MovieCard";
import MovieCardSkeleton from "../components/ui/MovieCardSkeleton";
import Pagination from "../components/ui/Pagination";
import ReleaseDatePicker from "../components/ui/ReleaseDatePicker";
import { fetchMovieReleases, formatDate, searchUpcomingMovies } from "../utils/tmdb";

const SEARCH_PAGE_SIZE = 20;
const RELEASE_RANGES = [
  ["all", "All upcoming"],
  ["week", "This week"],
  ["month", "This month"],
];

export default function UpcomingMovies() {
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [releaseDate, setReleaseDate] = useState("");
  const [releaseRange, setReleaseRange] = useState("all");
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const firstUpcomingDate = formatDate(tomorrow);
  const endOfWeek = new Date(today);
  endOfWeek.setDate(today.getDate() + (7 - today.getDay()) % 7);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const startDate = releaseDate || firstUpcomingDate;
  const endDate = releaseDate || (
    releaseRange === "week" ? formatDate(endOfWeek)
    : releaseRange === "month" ? formatDate(endOfMonth)
    : ""
  );
  const hasDateWindow = !endDate || startDate <= endDate;

  const { data: browse, isLoading: isLoadingBrowse, isError: isBrowseError } = useQuery({
    queryKey: ["upcomingMovies", startDate, endDate, page],
    queryFn: ({ signal }) =>
      fetchMovieReleases({ startDate, endDate, page, signal }),
    enabled: !query && hasDateWindow,
  });

  const { data: matches, isLoading: isLoadingSearch, isError: isSearchError } = useQuery({
    queryKey: ["upcomingMovieSearch", startDate, endDate, query],
    queryFn: ({ signal }) =>
      searchUpcomingMovies({ query, startDate, endDate, signal }),
    enabled: Boolean(query) && hasDateWindow,
  });

  const isLoading = query ? isLoadingSearch : isLoadingBrowse;
  const isError = query ? isSearchError : isBrowseError;
  const searchOffset = (page - 1) * SEARCH_PAGE_SIZE;
  const items = query
    ? matches?.slice(searchOffset, searchOffset + SEARCH_PAGE_SIZE)
    : browse?.results;
  const totalPages = query
    ? Math.ceil((matches?.length ?? 0) / SEARCH_PAGE_SIZE)
    : browse?.totalPages ?? 0;

  const submitSearch = (event) => {
    event.preventDefault();
    setQuery(searchInput.trim());
    setPage(1);
  };

  const changeReleaseDate = (date) => {
    if (date && date < firstUpcomingDate) return;
    setReleaseDate(date);
    setReleaseRange("all");
    setPage(1);
  };

  const changeReleaseRange = (range) => {
    setReleaseRange(range);
    setReleaseDate("");
    setPage(1);
  };

  const clearFilters = () => {
    setSearchInput("");
    setQuery("");
    setReleaseDate("");
    setReleaseRange("all");
    setPage(1);
  };

  return (
    <div className="page-content">
      <h1 className="page-title">Upcoming Movies</h1>
      <form role="search" onSubmit={submitSearch} className="mb-4 flex flex-wrap items-end gap-3">
        <div className="flex w-full max-w-sm gap-2">
          <input
            type="search"
            aria-label="Search upcoming movies"
            placeholder="Search by title..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className="field min-w-0 flex-1"
          />
          <button type="submit" className="primary-action">
            Search
          </button>
        </div>
      </form>
      <p id="release-filter-label" className="mb-2 text-sm font-semibold text-slate-700">Release date</p>
      <div role="group" aria-labelledby="release-filter-label" className="mb-8 flex flex-wrap items-center gap-2">
        {RELEASE_RANGES.map(([range, label]) => {
          const selected = !releaseDate && releaseRange === range;
          return (
            <button
              key={range}
              type="button"
              aria-pressed={selected}
              className="filter-choice"
              onClick={() => changeReleaseRange(range)}
            >
              {label}
            </button>
          );
        })}
        <ReleaseDatePicker
          value={releaseDate}
          min={firstUpcomingDate}
          onChange={changeReleaseDate}
        />
        {(searchInput || query || endDate) && (
          <button type="button" onClick={clearFilters} className="min-h-11 px-2 text-sm font-medium text-blue-700 hover:underline">
            Clear filters
          </button>
        )}
      </div>

      {isError ? (
        <p role="alert" className="text-red-600">Couldn’t load upcoming movies.</p>
      ) : (
        <>
          <div className="collection-grid">
            {isLoading
              ? Array.from({ length: 10 }, (_, index) => <MovieCardSkeleton key={index} />)
              : items?.map((item) => <MovieCard key={item.id} item={item} showReleaseDate />)}
          </div>
          {!isLoading && !items?.length && (
            <p className="text-gray-600">
              {endDate ? "No upcoming movies match the selected dates." : "No upcoming movies found."}
            </p>
          )}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
