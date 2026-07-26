import MovieCardSkeleton from "./MovieCardSkeleton";

/**
 * Skeleton for the movie/TV details page while data loads.
 */
const DetailSkeleton = () => (
  <div className="min-h-screen animate-pulse bg-white">
    <div className="container px-4 py-6">
      <div className="h-[300px] w-[200px] rounded-lg bg-gray-200" />

      <div className="mt-6 space-y-4">
        <div className="h-10 w-2/3 rounded bg-gray-200" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-gray-200" />
          <div className="h-4 w-11/12 rounded bg-gray-200" />
          <div className="h-4 w-4/5 rounded bg-gray-200" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-20 rounded bg-gray-200" />
          <div className="h-8 w-24 rounded bg-gray-200" />
          <div className="h-8 w-16 rounded bg-gray-200" />
        </div>
        <div className="h-[50px] w-56 rounded-lg bg-gray-200" />
      </div>

      <div className="mt-10">
        <div className="mb-6 h-8 w-48 rounded bg-gray-200" />
        <div className="flex space-x-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="min-w-[180px] max-w-[180px]">
              <MovieCardSkeleton />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default DetailSkeleton;
