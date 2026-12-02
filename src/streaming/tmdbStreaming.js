export function streamingFilters(mode, region, providerIds) {
  if (mode === "free") {
    return { watch_region: region, with_watch_monetization_types: "free|ads" };
  }
  if (mode === "services" && providerIds.length > 0) {
    return {
      watch_region: region,
      with_watch_providers: providerIds.join("|"),
      with_watch_monetization_types: "flatrate",
    };
  }
  return {};
}
