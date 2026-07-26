/**
 * Pick the best YouTube trailer key from a TMDB `videos.results` array.
 * Prefers an official Trailer, then any Trailer, then a Teaser, then anything.
 */
export const pickTrailerKey = (videos = []) => {
  const yt = videos.filter((v) => v.site === "YouTube");
  const find = (type, officialOnly) =>
    yt.find((v) => v.type === type && (!officialOnly || v.official));
  return (
    find("Trailer", true)?.key ||
    find("Trailer", false)?.key ||
    find("Teaser", false)?.key ||
    yt[0]?.key ||
    null
  );
};
