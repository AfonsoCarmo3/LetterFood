"use client";

import { useEffect, useId } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

const SIZES = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
} as const;

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** Small orange label above the title. */
  eyebrow?: ReactNode;
  /** Optional line under the title. */
  description?: ReactNode;
  size?: keyof typeof SIZES;
  /** Optional media/header area rendered edge to edge above the title. */
  cover?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * The one pop-up used across LetterFood: blurred backdrop, spring entrance,
 * Escape / backdrop click to close, scroll lock and a consistent header.
 */
export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  description,
  size = "md",
  cover,
  footer,
  children,
}: ModalProps) {
  const titleId = useId();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.97 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full ${SIZES[size]} max-h-[92vh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl bg-[#1D1D21] border border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.6)]`}
          >
            {cover}
            <div className="flex items-start justify-between gap-4 px-6 sm:px-7 pt-6 pb-4">
              <div className="min-w-0">
                {eyebrow && (
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF6B4A]">
                    {eyebrow}
                  </p>
                )}
                <h2 id={titleId} className="text-xl sm:text-2xl font-bold text-white mt-1">
                  {title}
                </h2>
                {description && <p className="text-sm text-zinc-400 mt-1.5">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                className="shrink-0 p-2 rounded-full bg-white/5 hover:bg-white/15 text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 sm:px-7 pb-6">{children}</div>
            {footer && (
              <div className="px-6 sm:px-7 py-4 border-t border-white/10 bg-black/20">{footer}</div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
