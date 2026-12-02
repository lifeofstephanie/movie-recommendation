import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import MovieCard from "../ui/MovieCard";
import MovieCardSkeleton from "../ui/MovieCardSkeleton";

/**
 * Horizontal, scrollable row of MovieCards with a heading and arrows.
 * Shows skeleton placeholders while `isLoading`.
 *
 * Props:
 *  - title, items, mediaType
 *  - isLoading, error
 *  - seeMoreTo: route for the trailing "See More" card (null to hide)
 */
const MovieCarousel = ({
  title,
  items = [],
  mediaType = "movie",
  isLoading = false,
  error = null,
  seeMoreTo = "/genres",
  emptyMessage,
}) => {
  const carouselRef = useRef(null);
  const navigate = useNavigate();

  const scrollBy = (delta) =>
    carouselRef.current?.scrollBy({ left: delta, behavior: "smooth" });

  return (
    <section className="py-10">
      <div className="container relative mx-auto px-4">
        <h2 className="mb-6 text-2xl font-bold text-gray-900 sm:text-3xl">
          {title}
        </h2>

        {error ? (
          <p className="text-red-600">
            Couldn't load {title.toLowerCase()}. Please try again later.
          </p>
        ) : !isLoading && items.length === 0 && emptyMessage ? (
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-gray-600">{emptyMessage}</p>
            {seeMoreTo && (
              <Link to={seeMoreTo} className="font-medium text-blue-600 hover:underline">
                See More
              </Link>
            )}
          </div>
        ) : (
          <div className="relative">
            <button
              className="absolute left-0 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white/90 p-2 text-gray-800 shadow-md ring-1 ring-gray-200 hover:bg-white sm:block"
              onClick={() => scrollBy(-320)}
              aria-label={`Scroll ${title} left`}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div
              ref={carouselRef}
              className="flex space-x-4 overflow-x-scroll scrollbar-hide py-2"
            >
              {isLoading
                ? Array.from({ length: 7 }).map((_, i) => (
                    <div key={i} className="min-w-[220px] max-w-[220px]">
                      <MovieCardSkeleton />
                    </div>
                  ))
                : items.map((item) => (
                    <div
                      key={`${item.mediaType || mediaType}-${item.id}`}
                      className="min-w-[220px] max-w-[220px]"
                    >
                      <MovieCard item={item} mediaType={item.mediaType || mediaType} />
                    </div>
                  ))}

              {!isLoading && seeMoreTo && (
                <div className="flex min-w-[220px] max-w-[220px] items-center justify-center">
                  <button
                    onClick={() => navigate(seeMoreTo)}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
                  >
                    See More
                  </button>
                </div>
              )}
            </div>

            <button
              className="absolute right-0 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white/90 p-2 text-gray-800 shadow-md ring-1 ring-gray-200 hover:bg-white sm:block"
              onClick={() => scrollBy(320)}
              aria-label={`Scroll ${title} right`}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default MovieCarousel;
