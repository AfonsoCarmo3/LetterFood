"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Award, Compass, MapPin, Stamp } from "lucide-react";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";
import { signInHref } from "@/hooks/useAuthGuard";
import { BackButton } from "@/components/ui/BackButton";
import { getDishImage } from "@/data/dishImages";
import {
  LEVELS,
  REGION_ORDER,
  buildAchievements,
  buildStamps,
  levelFor,
  nextStampSuggestion,
  type CityStamp,
} from "@/lib/passport";
import { PassportStamp, REGION_COLORS } from "./PassportStamp";

const seenKey = (email: string) => `letterfood_passport_seen_${email}`;

function readSeen(email: string): string[] | null {
  try {
    const raw = window.localStorage.getItem(seenKey(email));
    return raw ? (JSON.parse(raw) as string[]) : null;
  } catch {
    return null;
  }
}

/** Stamps earned since the last visit animate in; the first visit animates them all. */
function useNewStamps(email: string, unlockedCities: string[]): Set<string> {
  const [seenAtOpen] = useState(() => readSeen(email) ?? []);
  const unlockedKey = unlockedCities.join("|");
  useEffect(() => {
    try {
      window.localStorage.setItem(seenKey(email), JSON.stringify(unlockedKey.split("|")));
    } catch {
      // Ignore storage errors
    }
  }, [email, unlockedKey]);
  return new Set(unlockedCities.filter((c) => !seenAtOpen.includes(c)));
}

function Stamps({ stamps, email }: { stamps: CityStamp[]; email: string }) {
  const unlocked = stamps.filter((s) => s.unlocked).map((s) => s.city);
  const fresh = useNewStamps(email, unlocked);
  let freshIndex = 0;

  return (
    <div className="space-y-10">
      {REGION_ORDER.map((region) => {
        const inRegion = stamps.filter((s) => s.region === region);
        if (inRegion.length === 0) return null;
        const done = inRegion.filter((s) => s.unlocked).length;
        return (
          <div key={region}>
            <div className="flex items-center gap-3 mb-5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: REGION_COLORS[region] }}
              />
              <h3 className="text-lg font-semibold text-white">{region}</h3>
              <span className="text-xs text-zinc-500 tabular-nums">
                {done}/{inRegion.length}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8">
              {inRegion.map((stamp) => {
                const isNew = fresh.has(stamp.city);
                return (
                  <PassportStamp
                    key={stamp.city}
                    stamp={stamp}
                    isNew={isNew}
                    index={isNew ? freshIndex++ : 0}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function VisitorPreview() {
  const demo = buildStamps(["dish-amigos-1", "dish-pt-1", "dish-tentugal", "dish-espetada"]);
  return (
    <div className="rounded-3xl border border-white/10 bg-[#242328] p-8 text-center">
      <div className="flex justify-center gap-4 mb-6 flex-wrap">
        {demo
          .filter((s) => s.unlocked)
          .map((s, i) => (
            <PassportStamp key={s.city} stamp={s} isNew index={i} />
          ))}
      </div>
      <p className="text-zinc-300 max-w-lg mx-auto">
        Cada cidade onde provas um prato vale um carimbo. Junta carimbos de Norte a Sul, sobe de
        nível e desbloqueia conquistas.
      </p>
      <Link
        href={signInHref("/passaporte")}
        className="inline-flex mt-6 px-6 py-3 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold"
      >
        Iniciar sessão e começar o passaporte
      </Link>
    </div>
  );
}

export function PassportContent() {
  const isClient = useIsClient();
  const { user, watchedIds, customReviews } = useLetterFood();

  if (!isClient) return <div className="flex-1" />;

  const signedIn = !!user;
  const stamps = buildStamps(signedIn ? watchedIds : []);
  const unlockedCount = stamps.filter((s) => s.unlocked).length;
  const { current, next, progress } = levelFor(unlockedCount);
  const reviewCount = Object.values(customReviews).flat().length;
  const achievements = buildAchievements(signedIn ? watchedIds : [], stamps, reviewCount);
  const suggestion = nextStampSuggestion(stamps);

  return (
    <main className="flex-1 pb-16">
      {/* Cover */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,107,74,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(185,140,255,0.12),transparent_50%)]" />
        <div className="relative app-container pt-5">
          <BackButton />
        </div>
        <div className="relative app-container pt-4 pb-10 lg:pb-14 grid grid-cols-1 lg:grid-cols-[minmax(0,420px)_1fr] gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, rotate: -4, y: 20 }}
            animate={{ opacity: 1, rotate: -2, y: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 16 }}
            className="relative aspect-[3/4] max-w-[340px] w-full mx-auto rounded-[22px] bg-gradient-to-br from-[#7A1E2C] via-[#5A1420] to-[#2E0A10] border border-[#C9A45C]/40 shadow-[0_30px_70px_rgba(0,0,0,0.55)] p-7 flex flex-col items-center justify-between text-center"
          >
            <span className="absolute inset-3 rounded-[16px] border border-[#C9A45C]/30 pointer-events-none" />
            <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#E9CF8E]">
              República do Apetite
            </p>
            <div className="flex flex-col items-center">
              <span className="w-24 h-24 rounded-full border-2 border-[#E9CF8E]/70 flex items-center justify-center text-5xl">
                {current.emoji}
              </span>
              <h1 className="mt-5 text-2xl font-black uppercase tracking-[0.12em] text-[#F3DFA9] leading-tight">
                Passaporte
                <br />
                Gastronómico
              </h1>
            </div>
            <div className="w-full">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#E9CF8E]/70">Titular</p>
              <p className="text-sm font-semibold text-[#F3DFA9] truncate">
                {signedIn ? user.name : "O teu nome aqui"}
              </p>
            </div>
          </motion.div>

          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] px-3 py-1 rounded-full bg-[#FF6B4A]/15 text-[#FF6B4A] border border-[#FF6B4A]/30">
              <Stamp className="w-3.5 h-3.5" /> Novo
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
              {signedIn ? `${current.emoji} ${current.name}` : "Colecciona Portugal, prato a prato"}
            </h2>
            <p className="text-zinc-400 mt-2 max-w-xl">
              {signedIn
                ? `Tens ${unlockedCount} de ${stamps.length} carimbos. Cada cidade onde provas um prato carimba o teu passaporte.`
                : `${stamps.length} cidades à tua espera, do Minho ao Algarve.`}
            </p>

            {signedIn && (
              <div className="mt-6 max-w-xl">
                <div className="flex justify-between text-xs text-zinc-400 mb-1.5">
                  <span>{current.name}</span>
                  <span>
                    {next
                      ? `${next.min - unlockedCount} ${next.min - unlockedCount === 1 ? "carimbo" : "carimbos"} para ${next.emoji} ${next.name}`
                      : "Nível máximo!"}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.round(progress * 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#FF6B4A] to-[#FFB800]"
                  />
                </div>
                <ol className="flex justify-between mt-3" aria-label="Níveis do passaporte">
                  {LEVELS.map((l) => (
                    <li
                      key={l.name}
                      className={`text-center text-[10px] ${unlockedCount >= l.min ? "text-white" : "text-zinc-600"}`}
                      title={`${l.name} · ${l.min} carimbos`}
                    >
                      <span className="block text-lg">{l.emoji}</span>
                      {l.min}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Region progress */}
            <ul className="mt-7 grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl">
              {REGION_ORDER.map((region) => {
                const all = stamps.filter((s) => s.region === region);
                const done = all.filter((s) => s.unlocked).length;
                return (
                  <li
                    key={region}
                    className="rounded-xl bg-black/25 border border-white/10 px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{region}</span>
                      <span className="text-zinc-400 tabular-nums">
                        {done}/{all.length}
                      </span>
                    </div>
                    <div className="h-1.5 mt-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-[width] duration-700"
                        style={{
                          width: `${all.length ? (done / all.length) * 100 : 0}%`,
                          backgroundColor: REGION_COLORS[region],
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <div className="app-container">
        {!signedIn ? (
          <section className="py-10">
            <VisitorPreview />
          </section>
        ) : (
          <>
            {suggestion && (
              <section className="pt-10" aria-labelledby="next-stamp">
                <Link
                  href={`/pratos/${suggestion.suggestion.id}`}
                  className="group flex flex-col sm:flex-row items-stretch rounded-3xl overflow-hidden border border-white/10 bg-[#242328] hover:border-white/25 transition-colors"
                >
                  <div className="relative w-full sm:w-56 h-40 sm:h-auto shrink-0">
                    <Image
                      src={getDishImage(suggestion.suggestion)}
                      alt={suggestion.suggestion.name}
                      fill
                      sizes="224px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-center">
                    <p
                      id="next-stamp"
                      className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#00E054] flex items-center gap-1.5"
                    >
                      <Compass className="w-3.5 h-3.5" /> Próximo carimbo sugerido
                    </p>
                    <p className="text-xl font-bold text-white mt-2">
                      {suggestion.suggestion.name}
                    </p>
                    <p className="text-sm text-zinc-400 mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" /> {suggestion.suggestion.restaurant} ·{" "}
                      {suggestion.city} ({suggestion.region})
                    </p>
                  </div>
                  <span className="hidden sm:flex items-center px-6 text-zinc-500 group-hover:text-white transition-colors">
                    <ArrowRight className="w-5 h-5" />
                  </span>
                </Link>
              </section>
            )}

            <section className="py-10 border-b border-white/10" aria-labelledby="stamps-title">
              <h2 id="stamps-title" className="text-2xl font-semibold text-white mb-8">
                Os teus carimbos
              </h2>
              <Stamps stamps={stamps} email={user.email} />
            </section>
          </>
        )}

        <section className="py-10" aria-labelledby="achievements-title">
          <h2
            id="achievements-title"
            className="text-2xl font-semibold text-white mb-6 flex items-center gap-2"
          >
            <Award className="w-6 h-6 text-[#FFB800]" /> Conquistas
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {achievements.map((a, i) => (
              <motion.li
                key={a.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                className={`rounded-2xl border p-5 ${
                  a.done
                    ? "border-[#FFB800]/50 bg-gradient-to-br from-[#FFB800]/15 to-transparent shadow-[0_0_30px_rgba(255,184,0,0.12)]"
                    : "border-white/10 bg-[#242328]"
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className={`text-3xl ${a.done ? "" : "grayscale opacity-50"}`}>
                    {a.emoji}
                  </span>
                  {a.done && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFB800]">
                      Desbloqueada
                    </span>
                  )}
                </div>
                <p className="mt-3 font-semibold text-white">{a.title}</p>
                <p className="text-xs text-zinc-400 mt-1">{a.description}</p>
                <div
                  className="h-1.5 mt-4 rounded-full bg-white/10 overflow-hidden"
                  role="progressbar"
                  aria-label={a.title}
                  aria-valuemin={0}
                  aria-valuemax={a.goal}
                  aria-valuenow={a.progress}
                >
                  <div
                    className={`h-full rounded-full ${a.done ? "bg-[#FFB800]" : "bg-[#FF6B4A]"}`}
                    style={{ width: `${(a.progress / a.goal) * 100}%` }}
                  />
                </div>
                <p className="text-[11px] text-zinc-500 mt-1.5 tabular-nums">
                  {a.progress}/{a.goal}
                </p>
              </motion.li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
