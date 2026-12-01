"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/* ----------------------------- date helpers ----------------------------- */

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const daysBetween = (a: Date, b: Date) =>
  Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86400000);

const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

const fromKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const sameDay = (a: Date, b: Date) => toKey(a) === toKey(b);

const weekdayFmt = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const monthShortFmt = new Intl.DateTimeFormat("en-US", { month: "short" });
const monthYearFmt = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});
const fullFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/* ----------------------------- icons ----------------------------- */

type IconProps = { className?: string };

const Svg = ({
  className = "h-4 w-4",
  children,
}: IconProps & { children: React.ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

const ChevronLeft = (p: IconProps) => (
  <Svg {...p}>
    <path d="M15 18l-6-6 6-6" />
  </Svg>
);
const ChevronRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 18l6-6-6-6" />
  </Svg>
);
const ChevronDown = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 9l6 6 6-6" />
  </Svg>
);
const CalendarIcon = (p: IconProps) => (
  <Svg {...p} className={p.className ?? "h-[18px] w-[18px]"}>
    <rect x="3" y="4.5" width="18" height="16" rx="3" />
    <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
  </Svg>
);

/* =====================================================================
   Calendar panel (day / month / year views)
   ===================================================================== */

type View = "days" | "months" | "years";

interface CalendarPanelProps {
  selected: Date;
  today: Date;
  min: Date;
  max: Date | null;
  onPick: (d: Date) => void;
  onClose: () => void;
}

function CalendarPanel({
  selected,
  today,
  min,
  max,
  onPick,
  onClose,
}: CalendarPanelProps) {
  const [view, setView] = useState<View>("days");
  const [cursor, setCursor] = useState(
    new Date(selected.getFullYear(), selected.getMonth(), 1)
  );

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const pageStart = year - (year % 12);
  const minYear = min.getFullYear();
  const maxYear = max ? max.getFullYear() : Infinity;

  /* ---- prev / next logic per view ---- */
  const prevDisabled =
    view === "days"
      ? new Date(year, month, 0) < min
      : view === "months"
      ? year - 1 < minYear
      : pageStart - 1 < minYear;

  const nextDisabled =
    view === "days"
      ? max !== null && new Date(year, month + 1, 1) > max
      : view === "months"
      ? year + 1 > maxYear
      : pageStart + 12 > maxYear;

  const step = (dir: -1 | 1) => {
    if (view === "days") setCursor(new Date(year, month + dir, 1));
    else if (view === "months") setCursor(new Date(year + dir, month, 1));
    else setCursor(new Date(year + dir * 12, month, 1));
  };

  const title =
    view === "days"
      ? monthYearFmt.format(cursor)
      : view === "months"
      ? String(year)
      : `${pageStart} – ${pageStart + 11}`;

  const onTitle = () => {
    if (view === "days") setView("months");
    else if (view === "months") setView("years");
  };

  /* ---- day grid ---- */
  const leading = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cell =
    "grid place-items-center rounded-xl text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600";

  return (
    <div
      role="dialog"
      aria-label="Choose a date"
      className="w-[19.5rem] max-w-[calc(100vw-2rem)] rounded-3xl border border-green-100 bg-white p-4 shadow-2xl shadow-green-900/15"
    >
      {/* header */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={prevDisabled}
          aria-label="Previous"
          className="grid h-9 w-9 place-items-center rounded-full text-green-900 transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 disabled:text-green-900/25 disabled:hover:bg-transparent"
        >
          <ChevronLeft />
        </button>

        <button
          type="button"
          onClick={onTitle}
          disabled={view === "years"}
          className="flex items-center gap-1 rounded-full px-3 py-1.5 text-[15px] font-semibold text-green-950 transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 disabled:cursor-default disabled:hover:bg-transparent"
        >
          {title}
          {view !== "years" && (
            <ChevronDown className="h-3.5 w-3.5 text-green-700" />
          )}
        </button>

        <button
          type="button"
          onClick={() => step(1)}
          disabled={nextDisabled}
          aria-label="Next"
          className="grid h-9 w-9 place-items-center rounded-full text-green-900 transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 disabled:text-green-900/25 disabled:hover:bg-transparent"
        >
          <ChevronRight />
        </button>
      </div>

      {/* DAYS */}
      {view === "days" && (
        <>
          <div className="mb-1 grid grid-cols-7 text-center text-xs font-medium text-green-800/55">
            {WEEKDAYS.map((w) => (
              <span key={w} className="py-1.5">
                {w}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-1">
            {Array.from({ length: leading }).map((_, i) => (
              <span key={`b${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const d = new Date(year, month, i + 1);
              const disabled = d < min || (max !== null && d > max);
              const isSel = sameDay(d, selected);
              const isToday = sameDay(d, today);
              return (
                <button
                  key={i}
                  type="button"
                  disabled={disabled}
                  aria-label={fullFmt.format(d)}
                  aria-pressed={isSel}
                  onClick={() => onPick(d)}
                  className={`${cell} mx-auto h-10 w-10 ${
                    isSel
                      ? "bg-green-700 text-white shadow-md shadow-green-700/30"
                      : disabled
                      ? "cursor-not-allowed text-green-900/20 line-through"
                      : isToday
                      ? "bg-green-50 text-green-800 ring-1 ring-inset ring-green-300 hover:bg-green-100"
                      : "text-green-950 hover:bg-green-50"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* MONTHS */}
      {view === "months" && (
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 12 }, (_, i) => {
            const disabled =
              new Date(year, i + 1, 0) < min ||
              (max !== null && new Date(year, i, 1) > max);
            const isSel =
              selected.getFullYear() === year && selected.getMonth() === i;
            return (
              <button
                key={i}
                type="button"
                disabled={disabled}
                onClick={() => {
                  setCursor(new Date(year, i, 1));
                  setView("days");
                }}
                className={`${cell} h-12 ${
                  isSel
                    ? "bg-green-700 text-white"
                    : disabled
                    ? "cursor-not-allowed text-green-900/20"
                    : "bg-green-50/60 text-green-950 hover:bg-green-100"
                }`}
              >
                {monthShortFmt.format(new Date(2000, i, 1))}
              </button>
            );
          })}
        </div>
      )}

      {/* YEARS */}
      {view === "years" && (
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 12 }, (_, i) => {
            const y = pageStart + i;
            const disabled = y < minYear || y > maxYear;
            const isSel = selected.getFullYear() === y;
            return (
              <button
                key={y}
                type="button"
                disabled={disabled}
                onClick={() => {
                  setCursor(new Date(y, month, 1));
                  setView("months");
                }}
                className={`${cell} h-12 tabular-nums ${
                  isSel
                    ? "bg-green-700 text-white"
                    : disabled
                    ? "cursor-not-allowed text-green-900/20"
                    : y === today.getFullYear()
                    ? "bg-green-50 text-green-800 ring-1 ring-inset ring-green-300 hover:bg-green-100"
                    : "bg-green-50/60 text-green-950 hover:bg-green-100"
                }`}
              >
                {y}
              </button>
            );
          })}
        </div>
      )}

      {/* footer */}
      <div className="mt-4 flex items-center justify-between border-t border-green-100 pt-3">
        <button
          type="button"
          disabled={today < min || (max !== null && today > max)}
          onClick={() => onPick(today)}
          className="rounded-full px-3 py-1.5 text-sm font-semibold text-green-800 transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 disabled:opacity-40"
        >
          Today
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full px-3 py-1.5 text-sm font-medium text-green-900/60 transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
        >
          Close
        </button>
      </div>
    </div>
  );
}

/* =====================================================================
   DateStrip (horizontal scroller + calendar popup)
   ===================================================================== */

export interface DateStripProps {
  /** Selected date (controlled). */
  value?: Date;
  /** Called when the user picks a date. */
  onChange?: (date: Date) => void;
  /** First selectable date. Default: today. */
  minDate?: Date;
  /** Last selectable date. Default: no limit. */
  maxDate?: Date;
  /** How many days are loaded at a time in the strip. Default 90. */
  days?: number;
  className?: string;
}

const GAP = 8; // matches Tailwind gap-2

export default function DateStrip({
  value,
  onChange,
  minDate,
  maxDate,
  days = 90,
  className = "",
}: DateStripProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const first = useMemo(() => startOfDay(minDate ?? today), [minDate, today]);
  const last = useMemo(() => (maxDate ? startOfDay(maxDate) : null), [maxDate]);

  const [internal, setInternal] = useState<Date>(value ?? first);
  const selected = value ?? internal;
  const selectedKey = toKey(selected);

  /* ---- the strip loads a moving window of days ---- */
  const [windowStart, setWindowStart] = useState<Date>(() => {
    const s = addDays(selected, -14);
    return s < first ? first : s;
  });
  const [count, setCount] = useState(days);
  const [jumpTick, setJumpTick] = useState(0);

  const length = last
    ? Math.min(count, daysBetween(windowStart, last) + 1)
    : count;

  const list = useMemo(
    () => Array.from({ length }, (_, i) => addDays(windowStart, i)),
    [windowStart, length]
  );

  const reachedEnd = last !== null && daysBetween(windowStart, last) + 1 <= count;

  const scrollerRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const pendingShift = useRef(0);

  const [visibleMonth, setVisibleMonth] = useState<Date>(selected);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [open, setOpen] = useState(false);

  /* ---- if the selected date falls outside the loaded window, jump there ---- */
  useEffect(() => {
    const off = daysBetween(windowStart, selected);
    if (off < 0 || off >= length) {
      const s = addDays(selected, -14);
      setWindowStart(s < first ? first : s);
      setCount(days);
      setJumpTick((t) => t + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey]);

  /* ---- keep header, arrows and lazy loading in sync with scroll ---- */
  const sync = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const canLoadEarlier = windowStart > first;
    setAtStart(el.scrollLeft <= 2 && !canLoadEarlier);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 && reachedEnd);

    // load later days
    if (!reachedEnd && el.scrollWidth - (el.scrollLeft + el.clientWidth) < 400) {
      setCount((c) => c + 60);
    }

    // load earlier days (keep the view steady while prepending)
    if (el.scrollLeft < 200 && canLoadEarlier && pendingShift.current === 0) {
      const n = Math.min(60, daysBetween(first, windowStart));
      pendingShift.current = n;
      setWindowStart((s) => addDays(s, -n));
      setCount((c) => c + n);
    }

    // visible month label
    const children = el.children;
    for (let i = 0; i < children.length; i++) {
      const c = children[i] as HTMLElement;
      if (c.offsetLeft + c.offsetWidth > el.scrollLeft + 8) {
        const key = c.dataset.key;
        if (key) {
          const d = fromKey(key);
          setVisibleMonth((prev) =>
            prev.getMonth() === d.getMonth() &&
            prev.getFullYear() === d.getFullYear()
              ? prev
              : d
          );
        }
        break;
      }
    }
  }, [windowStart, first, reachedEnd]);

  useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (el && pendingShift.current > 0) {
      const child = el.children[0] as HTMLElement | undefined;
      if (child) el.scrollLeft += pendingShift.current * (child.offsetWidth + GAP);
      pendingShift.current = 0;
    }
  }, [windowStart]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(sync);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    sync();
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sync]);

  /* ---- center the selected day ---- */
  const didMount = useRef(false);
  const lastJump = useRef(0);
  useEffect(() => {
    const el = scrollerRef.current?.querySelector<HTMLElement>(
      `[data-key="${selectedKey}"]`
    );
    const jumped = lastJump.current !== jumpTick;
    lastJump.current = jumpTick;
    el?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: didMount.current && !jumped ? "smooth" : "auto",
    });
    didMount.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey, jumpTick]);

  /* ---- close popup on outside click / Escape ---- */
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /* ---- actions ---- */
  const select = (d: Date) => {
    setInternal(d);
    onChange?.(d);
  };

  const page = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  /* ---- mouse drag-to-scroll (touch scrolls natively) ---- */
  const drag = useRef({ moved: false, x: 0, left: 0 });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    drag.current = { moved: false, x: e.clientX, left: el.scrollLeft };

    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - drag.current.x;
      if (!drag.current.moved && Math.abs(dx) > 5) {
        drag.current.moved = true;
        el.style.scrollSnapType = "none";
        el.style.cursor = "grabbing";
      }
      if (drag.current.moved) el.scrollLeft = drag.current.left - dx;
    };
    const up = () => {
      el.style.scrollSnapType = "";
      el.style.cursor = "";
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setTimeout(() => (drag.current.moved = false), 0);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const isTodaySelected = sameDay(selected, today);
  const todayOutOfRange = today < first || (last !== null && today > last);

  /* ----------------------------- render ----------------------------- */

  return (
    <div
      ref={rootRef}
      className={`w-full rounded-3xl border border-green-100 bg-white p-4 shadow-sm shadow-green-900/5 sm:p-5 ${className}`}
    >
      {/* header */}
      <div className="relative mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="group -ml-2 min-w-0 rounded-2xl px-2 py-1 text-left transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
        >
          <span className="flex items-center gap-1.5 text-lg font-semibold tracking-tight text-green-950">
            <span className="truncate">{monthYearFmt.format(visibleMonth)}</span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-green-700 transition-transform ${
                open ? "rotate-180" : ""
              }`}
            />
          </span>
          <span
            className="block truncate text-sm text-green-800/60"
            aria-live="polite"
          >
            {fullFmt.format(selected)}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Open calendar"
            className={`grid h-9 w-9 place-items-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 ${
              open
                ? "border-green-700 bg-green-700 text-white"
                : "border-green-100 text-green-900 hover:bg-green-50"
            }`}
          >
            <CalendarIcon />
          </button>

          <button
            type="button"
            onClick={() => select(today)}
            disabled={isTodaySelected || todayOutOfRange}
            className="rounded-full bg-green-50 px-3.5 py-1.5 text-sm font-medium text-green-800 transition hover:bg-green-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-green-50"
          >
            Today
          </button>

          <div className="flex overflow-hidden rounded-full border border-green-100">
            <button
              type="button"
              onClick={() => page(-1)}
              disabled={atStart}
              aria-label="Show earlier dates"
              className="grid h-9 w-9 place-items-center text-green-900 transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-600 disabled:text-green-900/25 disabled:hover:bg-transparent"
            >
              <ChevronLeft />
            </button>
            <span className="w-px bg-green-100" />
            <button
              type="button"
              onClick={() => page(1)}
              disabled={atEnd}
              aria-label="Show later dates"
              className="grid h-9 w-9 place-items-center text-green-900 transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-600 disabled:text-green-900/25 disabled:hover:bg-transparent"
            >
              <ChevronRight />
            </button>
          </div>
        </div>

        {/* calendar popup */}
        {open && (
          <div className="absolute left-0 top-full z-30 mt-2">
            <CalendarPanel
              selected={selected}
              today={today}
              min={first}
              max={last}
              onPick={(d) => {
                select(d);
                setOpen(false);
              }}
              onClose={() => setOpen(false)}
            />
          </div>
        )}
      </div>

      {/* strip */}
      <div className="relative">
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-white to-transparent transition-opacity ${
            atStart ? "opacity-0" : "opacity-100"
          }`}
        />
        <div
          className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-white to-transparent transition-opacity ${
            atEnd ? "opacity-0" : "opacity-100"
          }`}
        />

        <div
          ref={scrollerRef}
          onPointerDown={onPointerDown}
          onClickCapture={onClickCapture}
          className="flex cursor-grab snap-x snap-proximity gap-2 overflow-x-auto px-1 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {list.map((d) => {
            const key = toKey(d);
            const isSelected = key === selectedKey;
            const isToday = sameDay(d, today);
            const isFirstOfMonth = d.getDate() === 1;

            return (
              <button
                key={key}
                data-key={key}
                type="button"
                onClick={() => select(d)}
                aria-pressed={isSelected}
                aria-current={isToday ? "date" : undefined}
                aria-label={fullFmt.format(d)}
                className={`group relative flex h-[84px] w-16 shrink-0 snap-start select-none flex-col items-center justify-center rounded-2xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
                  isSelected
                    ? "border-green-700 bg-green-700 text-white shadow-lg shadow-green-700/30"
                    : "border-transparent bg-green-50/60 text-green-950 hover:border-green-300 hover:bg-green-50"
                }`}
              >
                <span
                  className={`text-xs font-medium ${
                    isSelected ? "text-green-100" : "text-green-800/60"
                  }`}
                >
                  {weekdayFmt.format(d)}
                </span>

                <span className="mt-0.5 text-2xl font-semibold tabular-nums leading-none">
                  {d.getDate()}
                </span>

                {isFirstOfMonth ? (
                  <span
                    className={`mt-1 text-[10px] font-medium ${
                      isSelected ? "text-green-100" : "text-green-700"
                    }`}
                  >
                    {d.getMonth() === 0
                      ? `${monthShortFmt.format(d)} ${d.getFullYear()}`
                      : monthShortFmt.format(d)}
                  </span>
                ) : (
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 rounded-full ${
                      isToday
                        ? isSelected
                          ? "bg-white"
                          : "bg-green-600"
                        : "bg-transparent"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}