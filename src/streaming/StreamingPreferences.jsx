import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "mm_streamingPreferences";
const StreamingContext = createContext(null);
const NO_SERVICES = [];

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (/^[A-Z]{2}$/.test(saved?.region) && saved.services) return saved;
  } catch {
    // A fresh set of preferences also works without browser storage.
  }
  const region = navigator.language.match(/[-_]([A-Z]{2})\b/i)?.[1]?.toUpperCase();
  return { region: region || "US", services: {} };
}

export function StreamingPreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(readPreferences);
  const { region, services } = preferences;
  const providerIds = services[region] ?? NO_SERVICES;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Keep the current choices available for this visit.
    }
  }, [preferences]);

  const setRegion = (nextRegion) => {
    setPreferences((current) => ({ ...current, region: nextRegion }));
  };

  const toggleProvider = (id) => {
    setPreferences((current) => {
      const selected = current.services[current.region] ?? NO_SERVICES;
      const next = selected.includes(id)
        ? selected.filter((provider) => provider !== id)
        : [...selected, id].sort((a, b) => a - b);
      return {
        ...current,
        services: { ...current.services, [current.region]: next },
      };
    });
  };

  return (
    <StreamingContext.Provider value={{ region, providerIds, setRegion, toggleProvider }}>
      {children}
    </StreamingContext.Provider>
  );
}

export function useStreamingPreferences() {
  return useContext(StreamingContext);
}
