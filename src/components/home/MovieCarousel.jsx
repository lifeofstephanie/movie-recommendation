import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import MovieCard from "../ui/MovieCard";
import MovieCardSkeleton from "../ui/MovieCardSkeleton";

const arrowClass =
  "grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-700 transition-colors hover:border-slate-500 hover:bg-white disabled:opacity-35 disabled:hover:border-slate-300 disabled:hover:bg-transparent";

export default function MovieCarousel({
  title,
  items = [],
  mediaType = "movie",
  isLoading = false,
  error = null,
  seeMoreTo = "/browse",
  emptyMessage = "No titles to show.",
  showReleaseDate = false,
}) {
  const carouselRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const hasItems = items.length > 0;
  const showRow = !error && (isLoading || hasItems);

  useEffect(() => {
    const row = carouselRef.current;
    if (!row) return undefined;

    const measure = () => {
      const start = row.scrollLeft <= 1;
      const end = row.scrollWidth - row.clientWidth - row.scrollLeft <= 1;
      setEdges((previous) =>
        previous.start === start && previous.end === end ? previous : { start, end }
      );
    };

    measure();
    row.addEventListener("scroll", measure, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(row);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
      row.removeEventListener("scroll", measure);
    };
  }, [showRow, isLoading, items.length]);

  const scroll = (direction) => {
    const row = carouselRef.current;
    const firstCard = row?.firstElementChild;
    if (!firstCard) return;
    const cardWidth = firstCard.getBoundingClientRect().width;
    const cardsPerPage = Math.max(1, Math.floor(row.clientWidth / (cardWidth + 16)));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({
      left: direction * cardsPerPage * (cardWidth + 16),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section className="movie-shelf page-width py-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-5 gap-y-2">
        <h2 className="display-type text-[clamp(2rem,4vw,3rem)] leading-tight text-[var(--ink)]">
          {title}
        </h2>
        <div className="flex items-center gap-4">
          {seeMoreTo && (
            <Link
              to={seeMoreTo}
              aria-label={`See more ${title.toLowerCase()}`}
              className="inline-flex items-center gap-1.5 whitespace-nowrap py-2 text-sm font-semibold text-blue-700 hover:underline"
            >
              See More <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          )}
          {!isLoading && !error && hasItems && (!edges.start || !edges.end) && (
            <div className="hidden gap-2 sm:flex">
              <button
                type="button"
                className={arrowClass}
                disabled={edges.start}
                onClick={() => scroll(-1)}
                aria-label={`Scroll ${title} left`}
              >
                <ChevronLeft aria-hidden="true" className="h-5 w-5" />
              </button>
              <button
                type="button"
                className={arrowClass}
                disabled={edges.end}
                onClick={() => scroll(1)}
                aria-label={`Scroll ${title} right`}
              >
                <ChevronRight aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {error ? (
        <p className="text-sm text-red-700">
          Couldn't load {title.toLowerCase()}. Please try again later.
        </p>
      ) : showRow ? (
        <div
          ref={carouselRef}
          className="scrollbar-hide -mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-4 pt-1"
        >
          {isLoading
            ? Array.from({ length: 7 }, (_, index) => (
                <div key={index} className="movie-shelf-card">
                  <MovieCardSkeleton />
                </div>
              ))
            : items.map((item) => (
                <div key={`${item.mediaType || mediaType}-${item.id}`} className="movie-shelf-card">
                  <MovieCard
                    item={item}
                    mediaType={item.mediaType || mediaType}
                    showReleaseDate={showReleaseDate}
                  />
                </div>
              ))}
        </div>
      ) : (
        <p className="text-sm text-slate-600">{emptyMessage}</p>
      )}
    </section>
  );
}
