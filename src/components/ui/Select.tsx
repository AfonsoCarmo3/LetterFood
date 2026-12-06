"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  /** Optional muted text on the right (e.g. a count). */
  hint?: string;
}

interface SelectProps<T extends string> {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  /** Accessible name of the control. */
  label: string;
  icon?: ReactNode;
  className?: string;
}

/**
 * Dropdown in the LetterFood style (replaces the browser's native select):
 * dark rounded panel, orange highlight, check mark, keyboard navigation.
 */
export function Select<T extends string>({
  value,
  options,
  onChange,
  label,
  icon,
  className = "",
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const openList = () => {
    setActive(
      Math.max(
        0,
        options.findIndex((o) => o.value === value),
      ),
    );
    setOpen(true);
  };

  const choose = (option: SelectOption<T>) => {
    onChange(option.value);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(options[active]);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`w-full flex items-center gap-2 bg-black/40 border rounded-xl px-3.5 py-2.5 text-sm text-white cursor-pointer transition-colors ${
          open ? "border-[#FF6B4A]/70" : "border-white/10 hover:border-white/25"
        }`}
      >
        {icon && <span className="text-zinc-400 shrink-0">{icon}</span>}
        <span className="flex-1 text-left truncate">{selected?.label}</span>
        <ChevronDown
          className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${open ? "rotate-180 text-[#FF6B4A]" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute z-50 left-0 right-0 sm:right-auto sm:min-w-full mt-2 max-h-72 overflow-y-auto rounded-2xl bg-[#1D1D21] border border-white/15 shadow-2xl p-1.5"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <li
                  key={option.value}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActive(index)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(option)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm cursor-pointer whitespace-nowrap ${
                    index === active ? "bg-white/10 text-white" : "text-zinc-300"
                  } ${isSelected ? "font-semibold text-[#FF6B4A]" : ""}`}
                >
                  <span className="flex-1">{option.label}</span>
                  {option.hint && <span className="text-xs text-zinc-500">{option.hint}</span>}
                  <Check
                    className={`w-4 h-4 text-[#FF6B4A] ${isSelected ? "opacity-100" : "opacity-0"}`}
                  />
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
