import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MovieCard from "../components/ui/MovieCard";
import MovieCardSkeleton from "../components/ui/MovieCardSkeleton";
import Pagination from "../components/ui/Pagination";
import ReleaseDatePicker from "../components/ui/ReleaseDatePicker";
import { fetchMovieReleases, formatDate, searchUpcomingMovies } from "../utils/tmdb";

const SEARCH_PAGE_SIZE = 20;

export default function UpcomingMovies() {
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [releaseDate, setReleaseDate] = useState("");
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const firstUpcomingDate = formatDate(tomorrow);
  const startDate = releaseDate || firstUpcomingDate;

  const { data: browse, isLoading: isLoadingBrowse, isError: isBrowseError } = useQuery({
    queryKey: ["upcomingMovies", startDate, releaseDate, page],
    queryFn: ({ signal }) =>
      fetchMovieReleases({ startDate, endDate: releaseDate, page, signal }),
    enabled: !query,
  });

  const { data: matches, isLoading: isLoadingSearch, isError: isSearchError } = useQuery({
    queryKey: ["upcomingMovieSearch", startDate, releaseDate, query],
    queryFn: ({ signal }) =>
      searchUpcomingMovies({ query, startDate, endDate: releaseDate, signal }),
    enabled: Boolean(query),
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
    setPage(1);
  };

  const clearFilters = () => {
    setSearchInput("");
    setQuery("");
    setReleaseDate("");
    setPage(1);
  };

  return (
    <div className="page-content">
      <h1 className="page-title">Upcoming Movies</h1>
      <form role="search" onSubmit={submitSearch} className="mb-8 flex flex-wrap items-end gap-3">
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
        <ReleaseDatePicker
          value={releaseDate}
          min={firstUpcomingDate}
          onChange={changeReleaseDate}
        />
        {(searchInput || query || releaseDate) && (
          <button type="button" onClick={clearFilters} className="px-2 py-2.5 text-sm font-medium text-blue-700">
            Clear filters
          </button>
        )}
      </form>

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
              {releaseDate ? "No upcoming movies match this release date." : "No upcoming movies found."}
            </p>
          )}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
