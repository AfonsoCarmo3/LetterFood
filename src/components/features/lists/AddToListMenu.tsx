"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ListPlus, Plus } from "lucide-react";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useToast } from "@/context/ToastContext";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { useListCreation } from "@/hooks/useListCreation";
import { ListEditorModal } from "./ListEditorModal";

/** "Adicionar a lista" dropdown for a dish: toggle it in the user's lists or create one. */
export function AddToListMenu({ dishId, dishName }: { dishId: string; dishName: string }) {
  const { myLists, toggleDishInList } = useLetterFood();
  const { showToast } = useToast();
  const { requireAuth } = useAuthGuard();
  const { canCreateList } = useListCreation();
  const [open, setOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => requireAuth("Inicia sessão para usar listas.") && setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 bg-[#242328] text-white border border-white/15 hover:border-white/30 cursor-pointer"
      >
        <ListPlus className="w-4 h-4" /> Adicionar a lista
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-0 top-full mt-2 w-64 rounded-2xl bg-[#1D1D1D] border border-white/15 shadow-2xl p-2 z-40"
        >
          {myLists.length === 0 && (
            <p className="px-3 py-2 text-xs text-zinc-400">Ainda não tens listas.</p>
          )}
          {myLists.map((list) => {
            const inList = list.dishIds.includes(dishId);
            return (
              <button
                key={list.id}
                type="button"
                role="menuitemcheckbox"
                aria-checked={inList}
                onClick={() => {
                  toggleDishInList(list.id, dishId);
                  showToast(
                    inList
                      ? `Removido de “${list.title}”.`
                      : `${dishName} adicionado a “${list.title}”.`,
                  );
                }}
                className="flex items-center justify-between gap-2 w-full px-3 py-2 rounded-lg text-sm text-zinc-200 hover:bg-white/10 cursor-pointer"
              >
                <span className="truncate">{list.title}</span>
                {inList && <Check className="w-4 h-4 text-[#00E054] flex-shrink-0" />}
              </button>
            );
          })}
          <div className="border-t border-white/10 mt-1 pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                if (canCreateList()) setEditorOpen(true);
              }}
              className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-[#FF6B4A] hover:bg-white/10 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Nova lista com este prato
            </button>
          </div>
        </div>
      )}
      <ListEditorModal
        open={editorOpen}
        initialDishIds={[dishId]}
        onClose={() => setEditorOpen(false)}
      />
    </div>
  );
}
