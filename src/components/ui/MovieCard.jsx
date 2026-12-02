import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import WatchlistButton from "./WatchlistButton";

/**
 * Reusable poster card used on detail pages and the watchlist.
 *
 * Props:
 *  - item: raw TMDB movie/tv object (or a normalized watchlist item)
 *  - mediaType: "movie" | "tv"
 */
const MovieCard = ({ item, mediaType = "movie", showReleaseDate = false }) => {
  const title = item.title || item.name || "Untitled";
  const date = item.release_date || item.first_air_date || item.date;
  const dateLabel = date && (showReleaseDate
    ? new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { dateStyle: "medium" })
    : date.slice(0, 4));
  const rating = item.vote_average != null ? Number(item.vote_average).toFixed(1) : null;
  const poster = item.poster_path
    ? `https://image.tmdb.org/t/p/w300${item.poster_path}`
    : null;

  return (
    <div className="group flex w-full flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 transition-shadow hover:shadow-lg">
      <Link to={`/${mediaType}/${item.id}`} className="relative block overflow-hidden">
        {poster ? (
          <img
            src={poster}
            alt={title}
            className="aspect-[2/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex aspect-[2/3] w-full items-center justify-center bg-gray-100 text-sm text-gray-400">
            No image
          </div>
        )}
        {rating && (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-xs font-medium text-white backdrop-blur">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            {rating}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3">
        <Link to={`/${mediaType}/${item.id}`}>
          <h3 className="line-clamp-1 text-sm font-semibold text-gray-900 hover:text-blue-600">
            {title}
          </h3>
        </Link>
        {dateLabel && <time dateTime={date} className="mt-0.5 text-xs text-gray-500">{dateLabel}</time>}
      </div>

      <div className="overflow-hidden rounded-b-xl">
        <WatchlistButton item={item} mediaType={mediaType} variant="compact" />
      </div>
    </div>
  );
};

export default MovieCard;
