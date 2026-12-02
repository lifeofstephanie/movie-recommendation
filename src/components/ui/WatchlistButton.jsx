import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Bookmark, BookmarkCheck, Check, ChevronDown, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../auth/AuthContext";
import { CATEGORIES, useWatchlist } from "../../watchlist/WatchlistContext";

/**
 * Add / change / remove a title from the watchlist.
 *
 * The menu is rendered in a portal with fixed positioning so it can't be
 * clipped by cards/carousels that use `overflow-hidden` / `overflow-x-scroll`.
 *
 * Props:
 *  - item: raw TMDB movie or tv object
 *  - mediaType: "movie" | "tv"
 *  - variant: "full" (block button) | "compact" (bar on cards)
 */
const MENU_WIDTH = 208; // matches w-52

const WatchlistButton = ({ item, mediaType = "movie", variant = "full" }) => {
  const { user } = useAuth();
  const { getStatus, setCategory, removeItem } = useWatchlist();
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, dropUp: false });
  const btnRef = useRef(null);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  const status = item ? getStatus(item.id, mediaType) : null;
  const statusLabel = CATEGORIES.find((c) => c.id === status)?.label;

  const positionMenu = () => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const itemCount = CATEGORIES.length + (status ? 1 : 0);
    const menuHeight = itemCount * 42 + 8;
    const dropUp =
      rect.bottom + menuHeight > window.innerHeight && rect.top > menuHeight;
    const left = Math.min(
      Math.max(8, rect.left),
      window.innerWidth - MENU_WIDTH - 8
    );
    setCoords({
      top: dropUp ? rect.top - menuHeight - 6 : rect.bottom + 6,
      left,
      dropUp,
    });
  };

  useLayoutEffect(() => {
    if (open) positionMenu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (
        !btnRef.current?.contains(e.target) &&
        !menuRef.current?.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const onReflow = () => setOpen(false);
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("scroll", onReflow, true);
    window.addEventListener("resize", onReflow);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("scroll", onReflow, true);
      window.removeEventListener("resize", onReflow);
    };
  }, [open]);

  const handleTrigger = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info("Sign in to save titles to your watchlist");
      navigate("/signin");
      return;
    }
    setOpen((v) => !v);
  };

  const choose = (category, label) => {
    setCategory(item, mediaType, category);
    toast.success(`${status ? "Moved" : "Added"} to ${label}`);
    setOpen(false);
  };

  const remove = () => {
    removeItem(item.id, mediaType);
    toast.info("Removed from watchlist");
    setOpen(false);
  };

  const isCompact = variant === "compact";
  const base =
    "flex items-center justify-center gap-2 font-medium transition-colors";
  const color = status
    ? "bg-emerald-600 text-white hover:bg-emerald-500"
    : "bg-blue-600 text-white hover:bg-blue-500";

  return (
    <>
      <button
        ref={btnRef}
        data-saved={isCompact ? Boolean(status) : undefined}
        aria-label={isCompact && !status ? "Add to Watchlist" : undefined}
        onClick={handleTrigger}
        className={
          isCompact
            ? `${base} ${color} w-full px-2 py-2 text-xs sm:px-3 sm:text-sm`
            : `${base} ${color} h-[50px] rounded-lg px-5 shadow-sm`
        }
      >
        {status ? (
          <BookmarkCheck className="h-5 w-5" />
        ) : (
          <Bookmark className="h-5 w-5" />
        )}
        {isCompact && !status ? (
          <>
            <span aria-hidden="true" className="sm:hidden">Save</span>
            <span className="hidden truncate sm:block">Add to Watchlist</span>
          </>
        ) : (
          <span className="truncate">{status ? statusLabel : "Add to Watchlist"}</span>
        )}
        <ChevronDown
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            style={{ top: coords.top, left: coords.left, width: MENU_WIDTH }}
            className="fixed z-[9999] overflow-hidden rounded-xl border border-gray-100 bg-white shadow-2xl"
          >
            <p className="px-4 pb-1 pt-2.5 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Add to
            </p>
            {CATEGORIES.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => choose(id, label)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50"
              >
                {label}
                {status === id && <Check className="h-4 w-4 text-emerald-600" />}
              </button>
            ))}
            {status && (
              <button
                onClick={remove}
                className="flex w-full items-center gap-2 border-t border-gray-100 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </button>
            )}
          </div>,
          document.body
        )}
    </>
  );
};

export default WatchlistButton;
