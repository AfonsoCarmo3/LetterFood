"use client";

import Link from "next/link";
import { Crown, Lock } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { ALL_DISHES } from "@/data/catalogData";
import { PROFILE_REVIEWS } from "@/data/profileData";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";
import { formatEuro } from "@/services/checkout/pricing";

const CATEGORY_LABELS: Record<string, string> = {
  francesinha: "Francesinha",
  sushi: "Sushi",
  pizza: "Pizza",
  tradicional: "Tradicional",
  sobremesa: "Sobremesa",
  hamburguer: "Hambúrguer",
};

interface BarDatum {
  label: string;
  value: number;
}

/** Counts items per key, sorted from most to least frequent. */
function countBy<T>(items: T[], key: (item: T) => string): BarDatum[] {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1);
  return [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
}

/** Single-series horizontal bar chart: one hue, value labels in text color, native tooltip. */
function BarList({ title, data, unit }: { title: string; data: BarDatum[]; unit: string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <figure className="bg-[#242328] border border-white/10 rounded-2xl p-5">
      <figcaption className="text-sm font-semibold text-white mb-4">{title}</figcaption>
      {data.length === 0 ? (
        <p className="text-sm text-zinc-400">Sem dados ainda.</p>
      ) : (
        <ul className="space-y-3" aria-label={title}>
          {data.map((d) => (
            <li
              key={d.label}
              className="grid grid-cols-[96px_1fr_28px] items-center gap-3 text-sm"
              title={`${d.label}: ${d.value} ${unit}`}
            >
              <span className="text-zinc-300 truncate">{d.label}</span>
              <span className="h-3 rounded-r bg-white/5 overflow-hidden">
                <span
                  className="block h-full rounded-r bg-[#FF6B4A]"
                  style={{ width: `${(d.value / max) * 100}%` }}
                />
              </span>
              <span className="text-zinc-200 text-right tabular-nums">{d.value}</span>
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}

function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="bg-[#242328] border border-white/10 rounded-2xl p-5">
      <p className="text-xs text-zinc-400">{label}</p>
      <p className="text-3xl font-semibold text-white mt-1 tabular-nums">{value}</p>
      {hint && <p className="text-xs text-zinc-500 mt-1">{hint}</p>}
    </div>
  );
}

/** Profile statistics: summary for everyone, detailed charts for Pro (plan benefit). */
export function ProfileStatsSection() {
  const isClient = useIsClient();
  const { watchedIds, customReviews, selectedPlan } = useLetterFood();
  if (!isClient) return null;

  const tried = ALL_DISHES.filter((d) => watchedIds.includes(d.id));
  const ratings = [...Object.values(customReviews).flat(), ...PROFILE_REVIEWS].map((r) => r.rating);
  const averageRating = ratings.length
    ? (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1)
    : "–";
  const spent = tried.reduce((sum, d) => sum + (d.price ?? 0), 0);
  const isPro = selectedPlan === "pro";

  return (
    <section className="w-full py-5 lg:py-7" aria-labelledby="stats-title">
      <div className="app-container">
        <Reveal>
          <div className="flex items-end justify-between pb-3 border-b border-white/15 mb-5">
            <h2
              id="stats-title"
              className="text-xl sm:text-2xl lg:text-[28px] font-medium text-white"
            >
              Estatísticas
            </h2>
            {isPro && (
              <span className="flex items-center gap-1 text-xs font-semibold text-[#FFB800]">
                <Crown className="w-3.5 h-3.5" /> Pro
              </span>
            )}
          </div>
        </Reveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <StatTile label="Pratos provados" value={String(tried.length)} />
          <StatTile label="Reviews escritas" value={String(ratings.length)} />
          <StatTile label="Nota média dada" value={averageRating} hint="em 5 estrelas" />
          <StatTile
            label="Gasto estimado"
            value={isPro ? formatEuro(spent) : "•••"}
            hint="pelo preço médio dos pratos"
          />
        </div>

        <div className="relative">
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${
              isPro ? "" : "blur-sm pointer-events-none select-none"
            }`}
            aria-hidden={!isPro}
          >
            <BarList
              title="Pratos provados por categoria"
              unit="pratos"
              data={countBy(tried, (d) => CATEGORY_LABELS[d.category] ?? d.category)}
            />
            <BarList
              title="Pratos provados por cidade"
              unit="pratos"
              data={countBy(tried, (d) => d.city)}
            />
          </div>
          {!isPro && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center gap-3">
              <Lock className="w-6 h-6 text-zinc-300" />
              <p className="text-sm text-zinc-200 max-w-xs">
                As estatísticas detalhadas são exclusivas do LetterFood Pro.
              </p>
              <Link
                href="/planos"
                className="px-5 py-2 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold"
              >
                Desbloquear com o Pro
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
