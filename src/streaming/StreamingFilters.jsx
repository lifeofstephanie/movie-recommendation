import { useId, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { useStreamingPreferences } from "./StreamingPreferences";
import { fetchTmdb } from "../utils/tmdb";

const modes = [
  ["all", "All"],
  ["services", "On my services"],
  ["free", "Free to watch"],
];

export default function StreamingFilters({ mode, onModeChange, searching }) {
  const { region, providerIds, setRegion, toggleProvider } = useStreamingPreferences();
  const id = useId();
  const settingsButton = useRef(null);
  const [params] = useSearchParams();
  const [isOpen, setIsOpen] = useState(() => params.get("services") === "1");
  const [serviceSearch, setServiceSearch] = useState("");

  const { data: countries = [], isLoading: loadingCountries, isError: countryError } = useQuery({
    queryKey: ["streamingRegions"],
    queryFn: async ({ signal }) => {
      const { results } = await fetchTmdb("watch/providers/regions", {}, signal);
      return [...results].sort((a, b) => a.english_name.localeCompare(b.english_name));
    },
    enabled: isOpen,
    staleTime: 60 * 60 * 1000,
  });

  const { data: providers = [], isLoading: loadingProviders, isError: providerError } = useQuery({
    queryKey: ["streamingProviders", region],
    queryFn: async ({ signal }) => {
      const lists = await Promise.all(
        ["movie", "tv"].map((type) =>
          fetchTmdb(`watch/providers/${type}`, { watch_region: region }, signal)
        )
      );
      const unique = new Map(lists.flatMap(({ results }) =>
        results.map((provider) => [provider.provider_id, provider])
      ));
      return [...unique.values()].sort((a, b) => a.provider_name.localeCompare(b.provider_name));
    },
    enabled: isOpen,
    staleTime: 60 * 60 * 1000,
  });

  const closeSettings = () => {
    setIsOpen(false);
    settingsButton.current?.focus();
  };

  const term = serviceSearch.trim().toLowerCase();
  const visibleProviders = providers.filter(({ provider_name }) =>
    provider_name.toLowerCase().includes(term)
  );

  return (
    <section aria-labelledby={`${id}-availability`} className="mb-8 border-y border-[var(--border-color)] py-4">
      <h2 id={`${id}-availability`} className="mb-2 text-sm font-semibold text-slate-700">Availability</h2>
      <div className="flex flex-wrap items-center gap-2">
        {modes.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={!searching && mode === value}
            className="filter-choice"
            disabled={searching}
            onClick={() => {
              onModeChange(value);
              if (value === "services" && providerIds.length === 0) setIsOpen(true);
            }}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          ref={settingsButton}
          aria-expanded={isOpen}
          aria-controls={isOpen ? id : undefined}
          className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold text-blue-700 hover:underline sm:ml-auto"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? "Hide settings" : `Edit services${providerIds.length ? ` (${providerIds.length})` : ""}`}
          <ChevronDown aria-hidden="true" className={`h-4 w-4 ${isOpen ? "rotate-180" : ""}`} />
        </button>
      </div>
      {searching && (
        <p className="mt-3 text-sm text-slate-600">Clear title search to use streaming filters.</p>
      )}
      {isOpen && (
        <div id={id} className="surface mt-4 p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-end gap-3">
            <label className="grid min-w-0 max-w-full gap-1.5 text-sm font-medium text-slate-700">
              Streaming country
              <select
                className="field min-w-0 max-w-full"
                value={region}
                onChange={(event) => {
                  setRegion(event.target.value);
                  setServiceSearch("");
                }}
              >
                {!countries.some(({ iso_3166_1 }) => iso_3166_1 === region) && (
                  <option value={region}>{region}</option>
                )}
                {countries.map(({ iso_3166_1, english_name }) => (
                  <option key={iso_3166_1} value={iso_3166_1}>{english_name}</option>
                ))}
              </select>
            </label>
            <label className="grid min-w-0 max-w-full gap-1.5 text-sm font-medium text-slate-700">
              Find a service
              <input
                type="search"
                className="field min-w-0 max-w-full"
                value={serviceSearch}
                onChange={(event) => setServiceSearch(event.target.value)}
                placeholder="Search services…"
              />
            </label>
          </div>
          {(countryError || providerError) && (
            <p role="alert" className="text-sm text-red-700">Some streaming data couldn’t load. Try again shortly.</p>
          )}
          {(loadingProviders || loadingCountries) && (
            <p role="status" className="text-sm text-slate-600">Loading streaming services…</p>
          )}
          {!loadingProviders && !providerError && visibleProviders.length === 0 && (
            <p className="text-sm text-slate-600">No matching services found.</p>
          )}
          {visibleProviders.length > 0 && (
            <div className="grid max-h-64 gap-2 overflow-y-auto p-1 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProviders.map(({ provider_id, provider_name }) => (
                <label key={provider_id} className="flex min-h-11 min-w-0 items-center gap-2 rounded-md border border-[var(--border-color)] bg-white px-3 py-2 text-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 accent-blue-600"
                    checked={providerIds.includes(provider_id)}
                    onChange={() => toggleProvider(provider_id)}
                  />
                  <span className="min-w-0 break-words">{provider_name}</span>
                </label>
              ))}
            </div>
          )}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-3">
            <p className="text-xs text-slate-600">Choices are saved in this browser. Availability data by JustWatch via TMDB.</p>
            <button type="button" className="primary-action" onClick={closeSettings}>Done</button>
          </div>
        </div>
      )}
    </section>
  );
}
