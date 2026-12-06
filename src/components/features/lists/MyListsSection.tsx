"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Crown, Pencil, Plus } from "lucide-react";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { ALL_DISHES } from "@/data/catalogData";
import { useLetterFood, FREE_LIST_LIMIT, type UserList } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";
import { useListCreation } from "@/hooks/useListCreation";
import { useProfileIdentity } from "@/hooks/useProfileIdentity";
import { ListEditorModal } from "./ListEditorModal";
import { ListCard } from "./ListCard";
import { ListPreviewModal } from "./ListPreviewModal";
import type { DishItem } from "@/types/homepage";

/** Dishes of one of the user's lists, best rated first (same order as community lists). */
function dishesOf(list: UserList): DishItem[] {
  return list.dishIds
    .map((id) => ALL_DISHES.find((d) => d.id === id))
    .filter((d): d is DishItem => d !== undefined)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
}

/** The signed-in user's own lists, with "Nova lista" (free plan limited). */
export function MyListsSection() {
  const isClient = useIsClient();
  const { user, myLists, selectedPlan } = useLetterFood();
  const { name, initials } = useProfileIdentity();
  const { canCreateList, atFreeLimit } = useListCreation();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<UserList | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const preview = myLists.find((l) => l.id === previewId) ?? null;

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
              onClick={() => {
                if (!canCreateList()) return;
                setEditing(null);
                setEditorOpen(true);
              }}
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
          <div className="rounded-[22px] border border-dashed border-white/15 p-8 text-center">
            <p className="text-sm text-zinc-300">
              <Link
                href="/entrar?next=/listas"
                className="text-[#FF6B4A] font-semibold hover:underline"
              >
                Inicia sessão
              </Link>{" "}
              para criar as tuas próprias listas de pratos.
            </p>
          </div>
        ) : myLists.length === 0 ? (
          <button
            type="button"
            onClick={() => canCreateList() && setEditorOpen(true)}
            className="w-full rounded-[22px] border border-dashed border-white/15 hover:border-[#FF6B4A]/60 p-8 text-center text-sm text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            Ainda não criaste listas. Carrega aqui para começar a tua primeira.
          </button>
        ) : (
          <StaggerGrid
            key={myLists.map((l) => l.id).join()}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7"
          >
            {myLists.map((list) => (
              <StaggerItem key={list.id} className="h-full">
                <ListCard
                  title={list.title}
                  subtitle={list.description}
                  authorName={name}
                  authorInitials={initials}
                  dishes={dishesOf(list)}
                  badge="A minha"
                  onOpen={() => setPreviewId(list.id)}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>

      {preview && (
        <ListPreviewModal
          open
          onClose={() => setPreviewId(null)}
          eyebrow="A minha lista"
          title={preview.title}
          description={preview.description}
          authorName={name}
          authorInitials={initials}
          dishes={dishesOf(preview)}
          emptyMessage="Esta lista ainda está vazia. Carrega em “Editar” para adicionar pratos."
          actions={
            <>
              <button
                type="button"
                onClick={() => {
                  setEditing(preview);
                  setPreviewId(null);
                  setEditorOpen(true);
                }}
                className="px-4 py-2 rounded-full bg-white/10 text-white text-sm font-semibold flex items-center gap-1.5 hover:bg-white/20 cursor-pointer"
              >
                <Pencil className="w-4 h-4" /> Editar
              </button>
              <Link
                href={`/listas/${preview.id}`}
                className="px-4 py-2 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold flex items-center gap-1.5 hover:opacity-90"
              >
                Abrir lista <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          }
        />
      )}
      <ListEditorModal
        open={editorOpen}
        list={editing}
        onClose={() => {
          setEditorOpen(false);
          setEditing(null);
        }}
      />
    </section>
  );
}
