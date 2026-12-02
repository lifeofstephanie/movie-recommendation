import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import MovieCard from "../components/ui/MovieCard";
import MovieCardSkeleton from "../components/ui/MovieCardSkeleton";
import Pagination from "../components/ui/Pagination";
import { formatDate, TMDB_MAX_PAGES } from "../utils/tmdb";

const API_KEY = process.env.REACT_APP_BEARER_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

const fetchGenres = async () => {
  const response = await fetch(`${BASE_URL}/genre/movie/list`, {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
    },
  });
  const data = await response.json();
  return data.genres;
};

const fetchMoviesAndSeries = async (
  page,
  type,
  searchQuery,
  genreIds,
  today,
  signal
) => {
  const isSeries = type === "tv";
  const dateField = isSeries ? "first_air_date" : "release_date";
  const filterField = isSeries ? dateField : "primary_release_date";
  const params = new URLSearchParams({ page });

  if (searchQuery) {
    params.set("query", searchQuery);
  } else {
    params.set("sort_by", `${filterField}.desc`);
    params.set(`${filterField}.lte`, today);
    if (genreIds.length > 0) params.set("with_genres", genreIds.join(","));
  }

  const endpoint = searchQuery ? "search" : "discover";
  const contentResponse = await fetch(`${BASE_URL}/${endpoint}/${type}?${params}`, {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
    },
    signal,
  });

  if (!contentResponse.ok) {
    throw new Error("Failed to fetch content.");
  }

  const contentData = await contentResponse.json();
  return {
    content: contentData.results.filter(
      (item) => item[dateField] && item[dateField] <= today
    ),
    totalPages: Math.min(contentData.total_pages, TMDB_MAX_PAGES),
  };
};

function MoviesAndSeries() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [contentType, setContentType] = useState("movie");
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const today = formatDate(new Date());

  const { data: genres } = useQuery({
    queryKey: ["genres"],
    queryFn: fetchGenres,
  });

  const {
    data,
    isError,
    isLoading: queryLoading,
  } = useQuery({
    queryKey: [
      "moviesAndSeries",
      currentPage,
      contentType,
      searchQuery,
      selectedGenres,
      today,
    ],
    queryFn: ({ signal }) =>
      fetchMoviesAndSeries(
        currentPage,
        contentType,
        searchQuery,
        selectedGenres,
        today,
        signal
      ),
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedGenres, contentType]);

  const submitSearch = (event) => {
    event.preventDefault();
    setSearchQuery(searchInput.trim());
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearchQuery("");
  };

  const toggleGenre = (genreId) => {
    setSelectedGenres((prevGenres) =>
      prevGenres.includes(genreId)
        ? prevGenres.filter((id) => id !== genreId)
        : [...prevGenres, genreId]
    );
  };

  if (isError) {
    return (
      <p role="alert" className="page-content text-red-700">
        Failed to load content.
      </p>
    );
  }

  return (
    <div className="relative">
      <div className="page-content">
        <h1 className="page-title">Browse Movies &amp; Series</h1>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <form role="search" onSubmit={submitSearch} className="flex w-full max-w-sm flex-wrap items-center gap-2">
            <input
              type="search"
              aria-label="Search movies and series"
              placeholder="Search titles..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="field min-w-0 flex-1"
            />
            <button type="submit" className="primary-action">Search</button>
            {(searchInput || searchQuery) && (
              <button type="button" onClick={clearSearch} className="text-sm font-semibold text-blue-700">
                Clear
              </button>
            )}
          </form>
          <div className="relative flex flex-wrap items-center gap-2">
            {["movie", "tv"].map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={contentType === type}
                className={contentType === type ? "primary-action" : "secondary-action"}
                onClick={() => setContentType(type)}
              >
                {type === "movie" ? "Movies" : "Series"}
              </button>
            ))}
            <div>
              <button
                type="button"
                className="secondary-action"
                aria-expanded={isDropdownOpen}
                onClick={() => setIsDropdownOpen((prev) => !prev)}
              >
                Filter by genre
                <ChevronDown aria-hidden="true" className="h-4 w-4" />
              </button>
              {isDropdownOpen && (
                <div className="surface absolute right-0 top-full z-10 mt-2 max-h-72 w-48 space-y-2 overflow-y-auto p-4 shadow-lg">
                  {genres?.map((genre) => (
                    <label key={genre.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedGenres.includes(genre.id)}
                        onChange={() => toggleGenre(genre.id)}
                        className="h-4 w-4 accent-blue-600"
                      />
                      {genre.name}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="collection-grid">
          {queryLoading || !data
            ? Array.from({ length: 15 }).map((_, i) => (
                <MovieCardSkeleton key={i} />
              ))
            : data.content?.map((item) => (
                <MovieCard key={item.id} item={item} mediaType={contentType} />
              ))}
        </div>
        {!queryLoading && data?.content?.length === 0 && (
          <p className="mt-10 text-center text-gray-500">No results found.</p>
        )}
        <Pagination
          page={currentPage}
          totalPages={data?.totalPages ?? 0}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}

export default MoviesAndSeries;
