import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import ClearIcon from "@mui/icons-material/Clear";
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

  const handleSearchInputChange = (e) => {
    setSearchInput(e.target.value);
    // if (searchInput === "") {
    //   setSearchInput("");
    //   // setSearchQuery("");
    // }
  };

  const handleSearchButtonClick = () => {
    setSearchQuery(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearchQuery("");
  };

  const MovieToggle = () => {
    setContentType("movie");
  };
  const SeriesToggle = () => {
    setContentType("tv");
  };
  // const handleToggleContentType = () => {
  //   setContentType((prevType) => (prevType === "movie" ? "tv" : "movie"));
  // };

  const toggleGenre = (genreId) => {
    setSelectedGenres((prevGenres) =>
      prevGenres.includes(genreId)
        ? prevGenres.filter((id) => id !== genreId)
        : [...prevGenres, genreId]
    );
  };

  if (isError) {
    return (
      <p className="text-center text-lg text-red-600">
        Failed to load content.
      </p>
    );
  }

  return (
    <div className="relative">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div className="relative w-full mb-4 md:mb-0 md:w-1/3 flex flex-row gap-4">
            <input
              type="text"
              placeholder="Search content..."
              value={searchInput}
              onChange={handleSearchInputChange}
              className="w-full p-2 border border-gray-300 rounded-lg "
            />
            {searchInput && (
              <ClearIcon
                onClick={handleClearSearch}
                className="absolute text-gray-500 left-[70%] top-[10px] cursor-pointer"
              />
            )}
            <button
              onClick={handleSearchButtonClick}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-500 flex gap-2 justify-center items-center"
            >
              Search
            </button>
          </div>
          <div className="flex gap-2 md:gap-10 justify-end md:justify-normal">
            <div className="relative flex justify-center items-center">
              <button
                className="hidden md:inline px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
              >
                Filter by Genre
              </button>
              <button
                className="md:hidden px-8 py-2 bg-blue-600 text-white rounded-lg shadow-lg"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
              >
                Filter
              </button>
              {isDropdownOpen && (
                <div className="absolute top-12 left-[-50px] bg-white shadow-lg rounded-lg border border-gray-300 w-[200px] p-4 z-10">
                  {genres?.length > 0 &&
                    genres.map((genre) => (
                      <label
                        key={genre.id}
                        className="flex items-center space-x-2 mb-2"
                      >
                        <input
                          type="checkbox"
                          checked={selectedGenres.includes(genre.id)}
                          onChange={() => toggleGenre(genre.id)}
                          className="form-checkbox h-5 w-5 text-blue-600"
                        />
                        <span>{genre.name}</span>
                      </label>
                    ))}
                </div>
              )}
            </div>
            <div className="flex relative gap-[10px]">
              <button
                className={`px-4 py-2 rounded-lg shadow-lg  ${
                  contentType === "movie"
                    ? "bg-blue-600 text-white"
                    : "bg-white text-black"
                }`}
                onClick={MovieToggle}
              >
                Movies
              </button>
              <button
                className={`px-4 py-2 rounded-lg shadow-lg  ${
                  contentType === "tv"
                    ? "bg-blue-600 text-white"
                    : "bg-white text-black"
                }`}
                onClick={SeriesToggle}
              >
                Series
              </button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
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
