import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MovieCard from "../components/ui/MovieCard";
import MovieCardSkeleton from "../components/ui/MovieCardSkeleton";
import Pagination from "../components/ui/Pagination";
import { fetchMovieReleases, formatDate, searchUpcomingMovies } from "../utils/tmdb";

const SEARCH_PAGE_SIZE = 20;

export default function UpcomingMovies() {
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const startDate = formatDate(tomorrow);

  const { data: browse, isLoading: isLoadingBrowse, isError: isBrowseError } = useQuery({
    queryKey: ["upcomingMovies", startDate, page],
    queryFn: ({ signal }) => fetchMovieReleases({ startDate, page, signal }),
    enabled: !query,
  });

  const { data: matches, isLoading: isLoadingSearch, isError: isSearchError } = useQuery({
    queryKey: ["upcomingMovieSearch", startDate, query],
    queryFn: ({ signal }) => searchUpcomingMovies(query, startDate, signal),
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

  const clearSearch = () => {
    setSearchInput("");
    setQuery("");
    setPage(1);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Upcoming Movies</h1>
      <form role="search" onSubmit={submitSearch} className="mb-8 flex flex-wrap gap-2">
        <input
          type="search"
          aria-label="Search upcoming movies"
          placeholder="Search upcoming movies..."
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 sm:max-w-sm"
        />
        <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-white">
          Search
        </button>
        {query && (
          <button type="button" onClick={clearSearch} className="px-2 text-blue-700">
            Clear
          </button>
        )}
      </form>

      {isError ? (
        <p role="alert" className="text-red-600">Couldn’t load upcoming movies.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {isLoading
              ? Array.from({ length: 10 }, (_, index) => <MovieCardSkeleton key={index} />)
              : items?.map((item) => <MovieCard key={item.id} item={item} showReleaseDate />)}
          </div>
          {!isLoading && !items?.length && (
            <p className="text-gray-600">No upcoming movies found.</p>
          )}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
