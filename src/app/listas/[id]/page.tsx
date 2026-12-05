"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { DishSection } from "@/components/features/home/DishSection";
import { ListEditorModal } from "@/components/features/lists/ListEditorModal";
import { ALL_DISHES } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useToast } from "@/context/ToastContext";

function UserListContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { myLists, deleteList } = useLetterFood();
  const { showToast } = useToast();
  const [editorOpen, setEditorOpen] = useState(false);
  const list = myLists.find((l) => l.id === id);

  if (!list) {
    return (
      <div className="app-container py-20 text-center">
        <h1 className="text-2xl font-semibold mb-4">Lista não encontrada</h1>
        <Link
          href="/listas"
          className="px-5 py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-medium"
        >
          Voltar às listas
        </Link>
      </div>
    );
  }

  const dishes = list.dishIds
    .map((dishId) => ALL_DISHES.find((d) => d.id === dishId))
    .filter((d) => d !== undefined);

  const handleDelete = () => {
    if (!window.confirm(`Apagar a lista “${list.title}”?`)) return;
    deleteList(list.id);
    showToast("Lista apagada.");
    router.push("/listas");
  };

  return (
    <>
      <div className="app-container">
        <Link
          href="/listas"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Listas
        </Link>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mt-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6B4A]">
              A minha lista
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold mt-1">{list.title}</h1>
            {list.description && <p className="text-zinc-400 mt-2">{list.description}</p>}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditorOpen(true)}
              className="px-4 py-2 rounded-full bg-white/10 text-white text-sm font-semibold flex items-center gap-1.5 hover:bg-white/20 cursor-pointer"
            >
              <Pencil className="w-4 h-4" /> Editar
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2 rounded-full bg-white/10 text-red-300 text-sm font-semibold flex items-center gap-1.5 hover:bg-red-500/20 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> Apagar
            </button>
          </div>
        </div>
      </div>
      <DishSection
        title={`${dishes.length} ${dishes.length === 1 ? "prato" : "pratos"}`}
        moreHref={null}
        dishes={dishes}
        emptyMessage="Esta lista ainda está vazia. Carrega em “Editar” para adicionar pratos."
      />
      <ListEditorModal open={editorOpen} list={list} onClose={() => setEditorOpen(false)} />
    </>
  );
}

export default function UserListPage() {
  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <Suspense fallback={<div className="flex-1" />}>
          <RequireAuth>
            <main className="flex-1 py-8 pb-16">
              <UserListContent />
            </main>
          </RequireAuth>
        </Suspense>
        <Footer />
      </div>
    </MotionProvider>
  );
}
