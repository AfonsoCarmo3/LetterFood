"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];
const WEEKDAYS = ["S", "T", "Q", "Q", "S", "S", "D"];
const WEEKDAY_NAMES = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];

/** "YYYY-MM-DD" in local time. */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function fromIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** "sáb., 6 de dezembro de 2026" style, short. */
export function formatLongDate(value: string): string {
  const date = fromIsoDate(value);
  if (!date) return "Escolher data";
  const weekday = WEEKDAY_NAMES[(date.getDay() + 6) % 7];
  return `${weekday}, ${date.getDate()} de ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  /** Accessible name of the field. */
  label: string;
  min?: string;
  max?: string;
  /** Quick picks shown at the bottom ("Hoje", "Ontem", …) as day offsets from today. */
  shortcuts?: { label: string; offset: number }[];
  className?: string;
  id?: string;
}

const PANEL_WIDTH = 304;

/**
 * Calendar in the LetterFood style (replaces the browser's native date picker).
 * The panel is portalled to <body> so modals with scrolling bodies never clip it.
 */
export function DatePicker({
  value,
  onChange,
  label,
  min,
  max,
  shortcuts = [],
  className = "",
  id,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = fromIsoDate(value);
  const [view, setView] = useState(() => {
    const base = selected ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [focusDay, setFocusDay] = useState<string>(value);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const today = toIsoDate(new Date());
  const isDisabled = (iso: string) => (min ? iso < min : false) || (max ? iso > max : false);

  const place = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const panelHeight = 370;
    const below = rect.bottom + 8;
    const top =
      below + panelHeight > window.innerHeight && rect.top - panelHeight - 8 > 0
        ? rect.top - panelHeight - 8
        : below;
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - PANEL_WIDTH - 8);
    setPosition({ top, left });
  };

  useLayoutEffect(() => {
    if (open) place();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!panelRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    const onMove = () => place();
    document.addEventListener("mousedown", onPointer);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open]);

  // Keep keyboard focus on the highlighted day while the panel is open.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`)?.focus();
  }, [open, focusDay, view]);

  const openPanel = () => {
    const base = selected ?? new Date();
    setView(new Date(base.getFullYear(), base.getMonth(), 1));
    setFocusDay(value || today);
    setOpen(true);
  };

  const choose = (iso: string) => {
    if (isDisabled(iso)) return;
    onChange(iso);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const moveFocus = (days: number) => {
    const current = fromIsoDate(focusDay) ?? new Date();
    const next = addDays(current, days);
    const iso = toIsoDate(next);
    setFocusDay(iso);
    if (next.getMonth() !== view.getMonth() || next.getFullYear() !== view.getFullYear()) {
      setView(new Date(next.getFullYear(), next.getMonth(), 1));
    }
  };

  const onGridKeyDown = (e: React.KeyboardEvent) => {
    const moves: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    if (e.key in moves) {
      e.preventDefault();
      moveFocus(moves[e.key]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  // 6×7 grid starting on Monday.
  const firstWeekday = (view.getDay() + 6) % 7;
  const gridStart = addDays(view, -firstWeekday);
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const prevMonth = new Date(view.getFullYear(), view.getMonth() - 1, 1);
  const nextMonth = new Date(view.getFullYear(), view.getMonth() + 1, 1);
  const canGoPrev = !min || toIsoDate(new Date(view.getFullYear(), view.getMonth(), 0)) >= min;
  const canGoNext = !max || toIsoDate(nextMonth) <= max;

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={`${label}: ${formatLongDate(value)}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openPanel())}
        className={`flex items-center gap-2.5 rounded-xl border bg-black/30 px-3.5 py-2 text-sm text-white transition-colors cursor-pointer ${
          open ? "border-[#FF6B4A]/70" : "border-white/10 hover:border-white/30"
        } ${className}`}
      >
        <CalendarDays className="w-4 h-4 text-[#FF6B4A] shrink-0" />
        <span className="truncate first-letter:uppercase">{formatLongDate(value)}</span>
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && position && (
              <motion.div
                ref={panelRef}
                role="dialog"
                aria-label={label}
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.16 }}
                style={{ top: position.top, left: position.left, width: PANEL_WIDTH }}
                className="fixed z-[300] rounded-2xl bg-[#1D1D21] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.6)] p-3.5"
              >
                <div className="flex items-center justify-between mb-2">
                  <button
                    type="button"
                    aria-label="Mês anterior"
                    disabled={!canGoPrev}
                    onClick={() => setView(prevMonth)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-300 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <p className="text-sm font-semibold text-white capitalize" aria-live="polite">
                    {MONTHS[view.getMonth()]} {view.getFullYear()}
                  </p>
                  <button
                    type="button"
                    aria-label="Mês seguinte"
                    disabled={!canGoNext}
                    onClick={() => setView(nextMonth)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-300 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-7 mb-1" aria-hidden="true">
                  {WEEKDAYS.map((d, i) => (
                    <span
                      key={i}
                      className="h-7 flex items-center justify-center text-[11px] font-semibold text-zinc-500"
                    >
                      {d}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-y-0.5" role="grid" onKeyDown={onGridKeyDown}>
                  {days.map((day) => {
                    const iso = toIsoDate(day);
                    const inMonth = day.getMonth() === view.getMonth();
                    const isSelected = iso === value;
                    const isToday = iso === today;
                    const disabled = isDisabled(iso);
                    return (
                      <button
                        key={iso}
                        type="button"
                        data-day={iso}
                        tabIndex={iso === focusDay ? 0 : -1}
                        disabled={disabled}
                        aria-pressed={isSelected}
                        aria-label={formatLongDate(iso)}
                        onClick={() => choose(iso)}
                        className={`relative h-9 w-full rounded-full text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] ${
                          isSelected
                            ? "bg-[#FF6B4A] text-white font-bold shadow-[0_4px_14px_rgba(255,107,74,0.4)]"
                            : disabled
                              ? "text-zinc-700 cursor-not-allowed"
                              : inMonth
                                ? "text-zinc-200 hover:bg-white/10 cursor-pointer"
                                : "text-zinc-600 hover:bg-white/5 cursor-pointer"
                        }`}
                      >
                        {day.getDate()}
                        {isToday && !isSelected && (
                          <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#FF6B4A]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {shortcuts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-white/10">
                    {shortcuts.map((s) => {
                      const iso = toIsoDate(addDays(new Date(), s.offset));
                      return (
                        <button
                          key={s.label}
                          type="button"
                          disabled={isDisabled(iso)}
                          onClick={() => choose(iso)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-30 ${
                            iso === value
                              ? "bg-[#FF6B4A]/15 border-[#FF6B4A]/50 text-[#FF6B4A]"
                              : "border-white/10 text-zinc-300 hover:border-white/30 hover:text-white"
                          }`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
