import { Link } from "react-router-dom";
import { Compass, Bookmark, Sparkles } from "lucide-react";

const Hero = () => {
  return (
    <section className="relative overflow-hidden poster bg-gray-900 bg-cover bg-center">
      {/* dark gradient overlay so the artwork stays readable */}
      <div className="absolute inset-0 bg-gradient-to-r from-gray-950/95 via-gray-900/80 to-gray-900/40" />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-100 via-transparent to-transparent" />

      <div className="container relative mx-auto px-4 py-20 md:py-28">
        <div className="max-w-2xl">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-medium text-blue-200 backdrop-blur">
            <Sparkles className="h-4 w-4" />
            Personalized picks, powered by your watchlist
          </span>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">
            Discover Your Next{" "}
            <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              Favorite Movie
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-lg text-gray-300">
            Track what you love, build your watchlist, and get recommendations
            tuned to your taste.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/genres"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white shadow-lg shadow-blue-600/30 transition-colors hover:bg-blue-500"
            >
              <Compass className="h-5 w-5" />
              Explore Movies
            </Link>
            <Link
              to="/watchlist"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/5 px-6 py-3 font-medium text-white backdrop-blur transition-colors hover:bg-white/15"
            >
              <Bookmark className="h-5 w-5" />
              My Watchlist
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
