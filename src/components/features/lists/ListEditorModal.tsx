"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Check, Search } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ALL_DISHES } from "@/data/catalogData";
import { getCategoryImage } from "@/data/categoryImages";
import { useLetterFood, type UserList } from "@/context/LetterFoodContext";
import { useToast } from "@/context/ToastContext";

interface ListEditorModalProps {
  open: boolean;
  /** List being edited; omit to create a new one. */
  list?: UserList | null;
  /** Dishes preselected when creating (e.g. from a dish page). */
  initialDishIds?: string[];
  onClose: () => void;
  onSaved?: (list: UserList) => void;
}

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 200;

/** Inner form; remounted (via key) every time the modal opens so state starts fresh. */
function ListEditorForm({
  list,
  initialDishIds = [],
  onClose,
  onSaved,
}: Omit<ListEditorModalProps, "open">) {
  const { saveList } = useLetterFood();
  const { showToast } = useToast();
  const [title, setTitle] = useState(list?.title ?? "");
  const [description, setDescription] = useState(list?.description ?? "");
  const [dishIds, setDishIds] = useState<string[]>(list?.dishIds ?? initialDishIds);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  const dishes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_DISHES.filter(
      (d) => !q || d.name.toLowerCase().includes(q) || d.restaurant.toLowerCase().includes(q),
    );
  }, [query]);

  const toggleDish = (id: string) =>
    setDishIds((prev) => (prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError("O título precisa de pelo menos 3 caracteres.");
      return;
    }
    const saved: UserList = {
      id: list?.id ?? `list-${Date.now().toString(36)}`,
      title: title.trim(),
      description: description.trim(),
      dishIds,
      createdAt: list?.createdAt ?? new Date().toISOString(),
    };
    saveList(saved);
    showToast(list ? "Lista atualizada." : `Lista “${saved.title}” criada.`);
    onSaved?.(saved);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <label className="block">
        <span className="block text-xs font-medium text-zinc-300 mb-1">Título *</span>
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError(null);
          }}
          maxLength={TITLE_MAX}
          placeholder="Ex: Melhores tascas de Braga"
          className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF6B4A]"
        />
        {error && <span className="block text-xs text-red-400 mt-1">{error}</span>}
      </label>
      <label className="block">
        <span className="block text-xs font-medium text-zinc-300 mb-1">Descrição (opcional)</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={DESCRIPTION_MAX}
          rows={2}
          className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B4A]"
        />
      </label>

      <fieldset>
        <legend className="text-xs font-medium text-zinc-300 mb-2">
          Pratos ({dishIds.length} selecionados)
        </legend>
        <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl px-3 py-2 mb-2">
          <Search className="w-4 h-4 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Procurar prato ou restaurante..."
            aria-label="Procurar pratos para a lista"
            className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
          />
        </div>
        <ul className="max-h-64 overflow-y-auto divide-y divide-white/5 rounded-xl border border-white/10">
          {dishes.map((dish) => {
            const selected = dishIds.includes(dish.id);
            return (
              <li key={dish.id}>
                <label className="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-white/5">
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleDish(dish.id)}
                    className="sr-only"
                  />
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 ${
                      selected ? "bg-[#FF6B4A] border-[#FF6B4A]" : "border-white/30"
                    }`}
                    aria-hidden
                  >
                    {selected && <Check className="w-3.5 h-3.5 text-white" />}
                  </span>
                  <span className="relative w-8 h-11 rounded overflow-hidden flex-shrink-0">
                    <Image
                      src={getCategoryImage(dish.category, dish.id)}
                      alt=""
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-white truncate">{dish.name}</span>
                    <span className="block text-xs text-zinc-400 truncate">
                      {dish.restaurant} · {dish.city}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 rounded-full bg-white/10 text-white text-sm font-semibold hover:bg-white/20 cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
        >
          {list ? "Guardar alterações" : "Criar lista"}
        </button>
      </div>
    </form>
  );
}

export function ListEditorModal({ open, list, onClose, ...rest }: ListEditorModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      eyebrow={list ? "A minha lista" : "Criar"}
      title={list ? "Editar lista" : "Nova lista"}
      description="Junta os teus pratos preferidos e partilha-os com a comunidade."
    >
      <ListEditorForm key={list?.id ?? "new"} list={list} onClose={onClose} {...rest} />
    </Modal>
  );
}
