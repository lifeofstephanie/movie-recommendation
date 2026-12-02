import { useState } from "react";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { useRecommendations } from "./useRecommendations";

const timeOptions = [45, 90, 120, 180];

export default function TonightPicks({ onMyServices, id }) {
  const [maxRuntime, setMaxRuntime] = useState(120);
  const { recommendations, isLoading, isError, usingServices } = useRecommendations({
    limit: 3,
    onMyServices,
    maxRuntime,
  });

  return (
    <section id={id} aria-label="Pick for Tonight" className="surface mb-6 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-700">
          <Clock3 aria-hidden="true" className="h-4 w-4 text-blue-700" />
          Time to watch
          <select
            className="field"
            value={maxRuntime}
            onChange={(event) => setMaxRuntime(Number(event.target.value))}
          >
            {timeOptions.map((minutes) => (
              <option key={minutes} value={minutes}>Up to {minutes} min</option>
            ))}
          </select>
        </label>
        {usingServices && <span className="text-sm text-slate-600">On your services</span>}
      </div>

      {isLoading ? (
        <p role="status" className="text-sm text-slate-600">Finding picks for tonight…</p>
      ) : recommendations.length > 0 ? (
        <ul className="divide-y divide-[var(--border-color)]" aria-live="polite">
          {recommendations.map((item) => (
            <li key={`${item.mediaType}-${item.id}`}>
              <Link
                to={`/${item.mediaType}/${item.id}`}
                className="flex items-center justify-between gap-3 py-3 hover:text-blue-700"
              >
                <span className="min-w-0">
                  <span className="block break-words font-semibold">{item.title || item.name}</span>
                  <span className="mt-0.5 block text-sm text-slate-600">
                    {item.mediaType === "tv" ? "Series · per episode" : "Movie"}
                    {" · "}
                    {item.matchedGenre ? `Because you watch ${item.matchedGenre.toLowerCase()}` : "Based on your watch history"}
                  </span>
                </span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-700" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p role={isError ? "alert" : "status"} className="text-sm text-slate-600">
          {isError
            ? "Couldn’t load tonight’s picks."
            : "No picks fit this time limit. Try a longer window."}
        </p>
      )}
    </section>
  );
}
