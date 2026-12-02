import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import posterCollage from "../../assets/images (6).jpeg";

function HeroArtwork({ movie }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showMovie = movie && !imageFailed;

  return (
    <div className="home-hero-art relative isolate aspect-[5/2] overflow-hidden bg-[#213044] md:aspect-auto">
      <img
        className="absolute inset-0 h-full w-full object-cover object-center"
        src={showMovie ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}` : posterCollage}
        onError={showMovie ? () => setImageFailed(true) : undefined}
        alt=""
        fetchPriority="high"
      />
      {showMovie && (
        <Link
          to={`/movie/${movie.id}`}
          className="absolute bottom-4 right-5 z-10 inline-flex max-w-[85%] items-center gap-2 border-b border-white/60 pb-1 text-sm font-medium text-white hover:border-white md:bottom-6 md:right-8"
        >
          <span className="truncate">{movie.title}</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
        </Link>
      )}
    </div>
  );
}

export default function Hero({ movie }) {
  return (
    <section className="bg-[var(--ink)] text-white">
      <div className="mx-auto grid max-w-[1440px] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="px-5 py-12 sm:px-8 sm:py-16 lg:py-[4.5rem] lg:pl-12 xl:pl-16">
          <h1 className="display-type text-[clamp(3.1rem,6.5vw,6.4rem)] leading-[0.94] text-[#fffaf1]">
            Find your<br />next favorite.
          </h1>
          <p className="mt-5 max-w-[31ch] text-base leading-relaxed text-slate-300 sm:mt-6 sm:text-lg">
            Discover films and series, keep a watchlist, and get picks shaped by what you watch.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4 sm:mt-8">
            <Link
              to="/browse"
              className="primary-action px-5 py-3"
            >
              Explore Movies
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              to="/watchlist"
              className="text-sm font-medium text-slate-200 underline decoration-slate-500 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
            >
              My Watchlist
            </Link>
          </div>
        </div>
        <HeroArtwork key={movie?.backdrop_path} movie={movie} />
      </div>
    </section>
  );
}
