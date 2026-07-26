/**
 * Placeholder that mirrors MovieCard's shape while data loads.
 */
const MovieCardSkeleton = () => (
  <div className="w-full animate-pulse overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100">
    <div className="aspect-[2/3] w-full bg-gray-200" />
    <div className="space-y-2 p-3">
      <div className="h-4 w-3/4 rounded bg-gray-200" />
      <div className="h-3 w-1/3 rounded bg-gray-200" />
    </div>
    <div className="h-9 w-full bg-gray-200" />
  </div>
);

export default MovieCardSkeleton;
