import { CalendarPlus } from "lucide-react";
import { formatDate } from "../../utils/tmdb";
import { useWatchlist } from "../../watchlist/WatchlistContext";

const escapeCalendarText = (text) => text
  .replace(/\\/g, "\\\\")
  .replace(/\r\n|\r|\n/g, "\\n")
  .replace(/[;,]/g, "\\$&");

function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  let folded = "";
  let bytes = 0;
  for (const character of line) {
    const length = encoder.encode(character).length;
    if (bytes + length > 75) {
      folded += "\r\n ";
      bytes = 1;
    }
    folded += character;
    bytes += length;
  }
  return folded;
}

export default function ReleaseReminder({ movie }) {
  const { getStatus } = useWatchlist();
  const { id, title, release_date: releaseDate } = movie;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(releaseDate || "") ||
      releaseDate <= formatDate(new Date()) ||
      getStatus(id, "movie") !== "toWatch") return null;

  const downloadReminder = () => {
    const name = title || "Movie release";
    const timestamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//MovieMate//Release Reminders//EN",
      "BEGIN:VEVENT",
      `UID:movie-${id}@moviemate`,
      `DTSTAMP:${timestamp}`,
      `DTSTART;VALUE=DATE:${releaseDate.replace(/-/g, "")}`,
      `SUMMARY:${escapeCalendarText(name)} release`,
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:-PT15H",
      `DESCRIPTION:${escapeCalendarText(name)} releases tomorrow`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ];
    const blob = new Blob([lines.map(foldCalendarLine).join("\r\n")], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `moviemate-release-${id}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };

  return (
    <button
      type="button"
      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-200 hover:text-white hover:underline"
      onClick={downloadReminder}
    >
      <CalendarPlus aria-hidden="true" className="h-4 w-4" />
      Add release to calendar
    </button>
  );
}
