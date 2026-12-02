import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const scrollKeys = new Set([
  "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ",
]);

export default function ScrollRestoration() {
  const { key, pathname } = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map());
  const previousPath = useRef();

  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    const changedPage = previousPath.current !== pathname;
    previousPath.current = pathname;
    const saved = positions.current.get(key);
    const target = navigationType === "POP" && saved !== undefined
      ? saved
      : changedPage ? 0 : window.scrollY;

    let pending = true;
    let observer;
    const record = () => {
      if (!pending) positions.current.set(key, window.scrollY);
    };

    const stopRestoring = () => {
      pending = false;
      observer?.disconnect();
      record();
    };

    const restore = () => {
      window.scrollTo({ top: target, behavior: "instant" });
      if (Math.abs(window.scrollY - target) < 1) stopRestoring();
    };

    const onKeyDown = (event) => {
      if (scrollKeys.has(event.key)) stopRestoring();
    };

    restore();
    // A page can render a short loading state before its original content returns.
    if (pending && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(restore);
      observer.observe(document.body);
    } else if (pending) {
      stopRestoring();
    }

    window.addEventListener("scroll", record, { passive: true });
    // Capture the offset before a link changes the route, even between scroll events.
    window.addEventListener("click", record, true);
    window.addEventListener("popstate", record, true);
    window.addEventListener("wheel", stopRestoring, { passive: true });
    window.addEventListener("touchstart", stopRestoring, { passive: true });
    window.addEventListener("pointerdown", stopRestoring, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", record);
      window.removeEventListener("click", record, true);
      window.removeEventListener("popstate", record, true);
      window.removeEventListener("wheel", stopRestoring);
      window.removeEventListener("touchstart", stopRestoring);
      window.removeEventListener("pointerdown", stopRestoring);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [key, pathname, navigationType]);

  return null;
}
