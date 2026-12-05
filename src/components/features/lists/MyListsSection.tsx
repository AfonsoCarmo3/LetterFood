"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Crown, Layers, Plus } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { ALL_DISHES } from "@/data/catalogData";
import { getCategoryImage, FALLBACK_CATEGORY_IMAGE } from "@/data/categoryImages";
import { useLetterFood, FREE_LIST_LIMIT } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";
import { useListCreation } from "@/hooks/useListCreation";
import { ListEditorModal } from "./ListEditorModal";

/** The signed-in user's own lists, with "Nova lista" (free plan limited). */
export function MyListsSection() {
  const isClient = useIsClient();
  const { user, myLists, selectedPlan } = useLetterFood();
  const { canCreateList, atFreeLimit } = useListCreation();
  const [editorOpen, setEditorOpen] = useState(false);

  if (!isClient) return null;

  return (
    <section className="w-full py-5 lg:py-8" aria-labelledby="my-lists-title">
      <div className="app-container">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-white/15 mb-6">
            <div>
              <h2
                id="my-lists-title"
                className="text-xl sm:text-2xl lg:text-[28px] font-medium text-white"
              >
                As minhas listas
              </h2>
              {user && selectedPlan !== "pro" && (
                <p className="text-xs text-zinc-400 mt-1">
                  {myLists.length}/{FREE_LIST_LIMIT} listas no plano Gratuito ·{" "}
                  <Link href="/planos" className="text-[#FFB800] hover:underline">
                    <Crown className="inline w-3 h-3 -mt-0.5" /> ilimitadas com o Pro
                  </Link>
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => canCreateList() && setEditorOpen(true)}
              aria-disabled={atFreeLimit}
              className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 cursor-pointer ${
                atFreeLimit
                  ? "bg-white/10 text-zinc-400"
                  : "bg-[#FF6B4A] text-white hover:opacity-90"
              }`}
            >
              <Plus className="w-4 h-4" /> Nova lista
            </button>
          </div>
        </Reveal>

        {!user ? (
          <p className="text-sm text-zinc-400">
            <Link href="/entrar?next=/listas" className="text-white underline underline-offset-4">
              Inicia sessão
            </Link>{" "}
            para criar as tuas próprias listas de pratos.
          </p>
        ) : myLists.length === 0 ? (
          <p className="text-sm text-zinc-400">
            Ainda não criaste listas. Carrega em “Nova lista” para começar.
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {myLists.map((list) => {
              const covers = list.dishIds
                .map((id) => ALL_DISHES.find((d) => d.id === id))
                .filter((d) => d !== undefined)
                .slice(0, 3)
                .map((d) => getCategoryImage(d.category));
              return (
                <li key={list.id}>
                  <Link
                    href={`/listas/${list.id}`}
                    className="group block rounded-[20px] bg-[#242328] border border-white/10 hover:border-white/25 p-5 transition-colors"
                  >
                    <div className="flex h-28 mb-4 rounded-xl overflow-hidden bg-black/30">
                      {(covers.length ? covers : [FALLBACK_CATEGORY_IMAGE]).map((src, i) => (
                        <div key={`${src}-${i}`} className="relative flex-1">
                          <Image src={src} alt="" fill sizes="120px" className="object-cover" />
                        </div>
                      ))}
                    </div>
                    <h3 className="font-semibold text-white group-hover:text-[#FF6B4A] line-clamp-1">
                      {list.title}
                    </h3>
                    {list.description && (
                      <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">
                        {list.description}
                      </p>
                    )}
                    <p className="flex items-center gap-1 text-xs text-zinc-400 mt-2">
                      <Layers className="w-3.5 h-3.5" /> {list.dishIds.length}{" "}
                      {list.dishIds.length === 1 ? "prato" : "pratos"}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <ListEditorModal open={editorOpen} onClose={() => setEditorOpen(false)} />
    </section>
  );
}
