import { useEffect, useRef } from "react";

/**
 * Inline YouTube trailer that auto-plays (muted) when scrolled into view and
 * pauses when it leaves the viewport.
 *
 * Uses the YouTube IFrame Player API so we can call play/pause in response to
 * an IntersectionObserver. Autoplay is muted because browsers block autoplay
 * with sound — the viewer can unmute with the player's own controls.
 */

let apiPromise;
function loadYouTubeApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === "function") prev();
      resolve(window.YT);
    };
  });
  return apiPromise;
}

const TrailerPlayer = ({ videoKey }) => {
  const containerRef = useRef(null);
  const holderRef = useRef(null);
  const playerRef = useRef(null);

  useEffect(() => {
    if (!videoKey) return;
    let destroyed = false;
    let observer;

    loadYouTubeApi().then((YT) => {
      if (destroyed || !holderRef.current) return;

      playerRef.current = new YT.Player(holderRef.current, {
        videoId: videoKey,
        width: "100%",
        height: "100%",
        playerVars: {
          mute: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
        },
      });

      observer = new IntersectionObserver(
        ([entry]) => {
          const p = playerRef.current;
          if (!p || typeof p.playVideo !== "function") return;
          if (entry.isIntersecting) p.playVideo();
          else p.pauseVideo();
        },
        { threshold: 0.5 }
      );
      if (containerRef.current) observer.observe(containerRef.current);
    });

    return () => {
      destroyed = true;
      if (observer) observer.disconnect();
      if (playerRef.current && typeof playerRef.current.destroy === "function") {
        playerRef.current.destroy();
      }
    };
  }, [videoKey]);

  if (!videoKey) return null;

  return (
    <div
      ref={containerRef}
      className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lg [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:h-full [&_iframe]:w-full"
    >
      <div ref={holderRef} className="h-full w-full" />
    </div>
  );
};

export default TrailerPlayer;
