import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDate } from "../../utils/tmdb";

const monthLabel = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" });
const dayLabel = new Intl.DateTimeFormat(undefined, { dateStyle: "full" });
const shortDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const weekdayLabel = new Intl.DateTimeFormat(undefined, { weekday: "short" });
const weekdays = Array.from({ length: 7 }, (_, index) =>
  weekdayLabel.format(new Date(2024, 0, index + 1))
);
const dayOffsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

const parseDate = (date) => new Date(`${date}T00:00:00`);
const monthStart = (date) => new Date(date.getFullYear(), date.getMonth(), 1);

export default function ReleaseDatePicker({ value, min, onChange }) {
  const id = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const activeDayRef = useRef(null);
  const focusDay = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeDate, setActiveDate] = useState(value || min);
  const month = monthStart(parseDate(activeDate));
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const offset = (month.getDay() + 6) % 7;
  const canGoBack = formatDate(month) > min;

  useEffect(() => {
    if (isOpen && focusDay.current) {
      activeDayRef.current?.focus();
      focusDay.current = false;
    }
  }, [isOpen, activeDate]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", onOutsideClick);
    return () => document.removeEventListener("pointerdown", onOutsideClick);
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const toggle = () => {
    if (isOpen) {
      close();
      return;
    }
    focusDay.current = true;
    setActiveDate(value && value >= min ? value : min);
    setIsOpen(true);
  };

  const pick = (date) => {
    onChange(date);
    close();
  };

  const moveFocus = (date) => {
    const nextDate = formatDate(date);
    const next = nextDate < min ? min : nextDate;
    if (next !== activeDate) {
      focusDay.current = true;
      setActiveDate(next);
    }
  };

  const changeMonth = (amount, moveDayFocus = false) => {
    const nextMonth = new Date(year, monthIndex + amount, 1);
    if (moveDayFocus) {
      const lastDay = new Date(year, monthIndex + amount + 1, 0).getDate();
      nextMonth.setDate(Math.min(parseDate(activeDate).getDate(), lastDay));
      moveFocus(nextMonth);
    } else {
      const next = formatDate(nextMonth);
      setActiveDate(next < min ? min : next);
    }
  };

  const onDayKey = (event) => {
    if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      changeMonth((event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1), true);
    } else if (dayOffsets[event.key]) {
      event.preventDefault();
      const next = parseDate(activeDate);
      next.setDate(next.getDate() + dayOffsets[event.key]);
      moveFocus(next);
    }
  };

  return (
    <div
      ref={rootRef}
      className="relative grid w-full justify-items-start gap-1 md:w-auto"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(event) => {
        if (isOpen && event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}
    >
      <span id={`${id}-label`} className="text-sm font-medium text-slate-700">
        Release date
      </span>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? id : undefined}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={toggle}
        className="secondary-action min-w-44 justify-start bg-white"
      >
        <CalendarDays aria-hidden="true" className="h-4 w-4 text-blue-700" />
        <span id={`${id}-value`} className={value ? "text-slate-900" : "text-slate-600"}>
          {value ? shortDate.format(parseDate(value)) : "Any date"}
        </span>
        <ChevronDown aria-hidden="true" className="ml-auto h-4 w-4" />
      </button>

      {isOpen && (
        <div
          id={id}
          role="dialog"
          aria-labelledby={`${id}-label`}
          className="surface absolute left-0 top-full z-20 mt-2 w-[min(18.5rem,calc(100vw-2.5rem))] p-3 shadow-xl"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous month"
              aria-disabled={!canGoBack}
              className="secondary-action min-h-9 w-9 px-0 py-0 aria-disabled:cursor-default aria-disabled:opacity-45"
              onClick={() => { if (canGoBack) changeMonth(-1); }}
            >
              <ChevronLeft aria-hidden="true" className="h-4 w-4" />
            </button>
            <p className="display-type text-xl text-[var(--ink)]" aria-live="polite">
              {monthLabel.format(month)}
            </p>
            <button
              type="button"
              aria-label="Next month"
              className="secondary-action min-h-9 w-9 px-0 py-0"
              onClick={() => changeMonth(1)}
            >
              <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center">
            {weekdays.map((day, index) => (
              <span key={index} className="py-1 text-xs font-medium text-slate-600">{day}</span>
            ))}
            {Array.from({ length: offset }, (_, index) => <span key={`blank-${index}`} />)}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const date = new Date(year, monthIndex, index + 1);
              const key = formatDate(date);
              const selected = key === value;
              return (
                <button
                  key={key}
                  ref={key === activeDate ? activeDayRef : undefined}
                  type="button"
                  tabIndex={key === activeDate ? 0 : -1}
                  aria-label={dayLabel.format(date)}
                  aria-pressed={selected}
                  disabled={key < min}
                  onKeyDown={onDayKey}
                  onClick={() => pick(key)}
                  className={`grid min-h-9 place-items-center rounded-md text-sm font-medium outline-blue-700 transition-colors disabled:text-slate-400 ${selected
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "text-slate-800 enabled:hover:bg-blue-50 enabled:hover:text-blue-700"}`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
          {value && (
            <div className="mt-2 flex justify-end border-t border-[var(--border-color)] pt-2">
              <button type="button" onClick={() => pick("")} className="px-2 py-1 text-sm font-semibold text-blue-700 hover:underline">
                Clear date
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
