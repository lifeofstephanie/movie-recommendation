import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Star } from "lucide-react";
import Pagination from "./Pagination";
import { fetchTmdb, TMDB_MAX_PAGES } from "../../utils/tmdb";

const PREVIEW_LENGTH = 420;
const dateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

function Review({ review }) {
  const [expanded, setExpanded] = useState(false);
  const content = review.content?.trim() || "";
  const isLong = content.length > PREVIEW_LENGTH;
  const rating = review.author_details?.rating;
  const date = new Date(review.created_at);

  return (
    <article className="surface min-w-0 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words font-semibold">{review.author || "TMDB member"}</h3>
          {review.created_at && !Number.isNaN(date.getTime()) && (
            <time dateTime={review.created_at} className="text-sm text-slate-600">
              {dateLabel.format(date)}
            </time>
          )}
        </div>
        {rating != null && (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2 py-1 text-sm font-semibold text-amber-900">
            <Star aria-hidden="true" className="h-4 w-4 fill-amber-400 text-amber-500" />
            {rating}/10
          </span>
        )}
      </div>
      <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-slate-700">
        {isLong && !expanded ? `${content.slice(0, PREVIEW_LENGTH).trimEnd()}…` : content}
      </p>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        {isLong && (
          <button
            type="button"
            aria-expanded={expanded}
            className="text-sm font-semibold text-blue-700 hover:underline"
            onClick={() => setExpanded((open) => !open)}
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
        <a
          href={`https://www.themoviedb.org/review/${encodeURIComponent(review.id)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
        >
          View on TMDB <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </a>
      </div>
    </article>
  );
}

export default function AudienceReviews({ id, mediaType }) {
  const [page, setPage] = useState(1);
  const heading = useRef(null);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["audienceReviews", mediaType, id, page],
    queryFn: ({ signal }) => fetchTmdb(
      `${mediaType}/${encodeURIComponent(id)}/reviews`, { page }, signal
    ),
    staleTime: 5 * 60 * 1000,
  });

  const changePage = (next) => {
    setPage(next);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  };

  return (
    <section className="page-width py-8" aria-labelledby="audience-reviews">
      <h2 id="audience-reviews" ref={heading} tabIndex={-1} className="display-type scroll-mt-24 text-3xl">
        Audience Reviews
      </h2>
      <p className="mb-5 mt-1 text-sm text-slate-600">Written by TMDB members</p>
      {isLoading ? (
        <p role="status" className="text-sm text-slate-600">Loading reviews…</p>
      ) : isError ? (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-sm text-red-700">Couldn’t load reviews.</p>
          <button type="button" onClick={() => refetch()} className="secondary-action">Try again</button>
        </div>
      ) : data?.results?.length ? (
        <>
          <div className="grid gap-4">
            {data.results.map((review) => <Review key={review.id} review={review} />)}
          </div>
          <Pagination
            page={page}
            totalPages={Math.min(data.total_pages, TMDB_MAX_PAGES)}
            onPageChange={changePage}
          />
        </>
      ) : (
        <p className="text-sm text-slate-600">No audience reviews yet.</p>
      )}
    </section>
  );
}
