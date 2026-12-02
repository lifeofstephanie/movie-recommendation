import { useMemo, useState } from "react";
import { useStreamingPreferences } from "../../streaming/StreamingPreferences";

/**
 * "Where to watch" using TMDB's JustWatch provider data.
 *
 * `providers` is the `results` object from /watch/providers, keyed by country
 * code. A dropdown lets the viewer pick their region. Per TMDB's terms, each
 * logo links out to the JustWatch `link` for that title/region rather than
 * deep-linking into the streaming service.
 */

const regionNames = (() => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    return null;
  }
})();
const nameOf = (code) => (regionNames ? regionNames.of(code) : code) || code;

const GROUPS = [
  { key: "flatrate", label: "Stream" },
  { key: "free", label: "Free" },
  { key: "ads", label: "Free with ads" },
  { key: "rent", label: "Rent" },
  { key: "buy", label: "Buy" },
];

const PREFERRED = ["US", "GB", "CA", "NG", "AU"];

const WhereToWatch = ({ providers }) => {
  const results = useMemo(() => providers || {}, [providers]);
  const regions = useMemo(
    () =>
      Object.keys(results).sort((a, b) => nameOf(a).localeCompare(nameOf(b))),
    [results]
  );

  const { region: preferredRegion } = useStreamingPreferences();
  const [selectedRegion, setSelectedRegion] = useState("");
  const region = results[selectedRegion] ? selectedRegion
    : results[preferredRegion] ? preferredRegion
    : PREFERRED.find((code) => results[code]) ?? regions[0];

  if (regions.length === 0) return null;

  const data = results[region] || {};
  const hasAny = GROUPS.some(({ key }) => data[key]?.length);

  return (
    <div className="surface p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="display-type text-2xl">Where to Watch</h2>
        <select
          value={region}
          onChange={(e) => setSelectedRegion(e.target.value)}
          className="field min-w-0 max-w-full"
          aria-label="Select region"
        >
          {regions.map((r) => (
            <option key={r} value={r}>
              {nameOf(r)}
            </option>
          ))}
        </select>
      </div>

      {hasAny ? (
        <div className="space-y-4">
          {GROUPS.map(({ key, label }) =>
            data[key]?.length ? (
              <div key={key}>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {label}
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {data[key].map((p) => (
                    <a
                      key={p.provider_id}
                      href={data.link}
                      target="_blank"
                      rel="noreferrer"
                      title={`${p.provider_name} — view on JustWatch`}
                      className="transition-transform hover:-translate-y-0.5"
                    >
                      <img
                        src={`https://image.tmdb.org/t/p/w45${p.logo_path}`}
                        alt={p.provider_name}
                        className="h-11 w-11 rounded-xl ring-1 ring-gray-200"
                      />
                    </a>
                  ))}
                </div>
              </div>
            ) : null
          )}
          <p className="pt-1 text-xs text-gray-400">
            Streaming availability by JustWatch, via TMDB.
          </p>
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          Not available to stream, rent, or buy in {nameOf(region)}.
        </p>
      )}
    </div>
  );
};

export default WhereToWatch;
