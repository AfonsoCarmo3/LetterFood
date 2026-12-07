"use client";

import Link from "next/link";
import { ArrowRight, Stamp } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { PassportStamp } from "@/components/features/passport/PassportStamp";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";
import { buildStamps, levelFor } from "@/lib/passport";

const PREVIEW_IDS = ["dish-amigos-1", "dish-tentugal", "dish-espetada", "dish-cataplana"];

/** Home band inviting people to the Passaporte Gastronómico. */
export function PassportTeaser() {
  const isClient = useIsClient();
  const { user, watchedIds } = useLetterFood();
  const signedIn = isClient && !!user;
  const stamps = buildStamps(signedIn ? watchedIds : []);
  const unlocked = stamps.filter((s) => s.unlocked);
  const { current } = levelFor(unlocked.length);
  const preview = (
    signedIn && unlocked.length > 0 ? unlocked : buildStamps(PREVIEW_IDS).filter((s) => s.unlocked)
  ).slice(0, 4);

  return (
    <section className="w-full py-6 lg:py-8" aria-labelledby="passport-teaser">
      <div className="app-container">
        <Reveal>
          <Link
            href="/passaporte"
            className="group relative grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 items-center rounded-[32px] border border-[#C9A45C]/30 bg-gradient-to-br from-[#5A1420]/70 via-[#2E1A1E] to-[#232227] p-6 sm:p-10 overflow-hidden"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] px-3 py-1 rounded-full bg-[#E9CF8E]/15 text-[#E9CF8E] border border-[#E9CF8E]/30">
                <Stamp className="w-3.5 h-3.5" /> Passaporte Gastronómico
              </span>
              <h2 id="passport-teaser" className="text-2xl sm:text-3xl font-bold text-white mt-4">
                {signedIn
                  ? `${current.emoji} ${current.name} · ${unlocked.length}/${stamps.length} carimbos`
                  : "Colecciona Portugal, prato a prato"}
              </h2>
              <p className="text-zinc-300/80 mt-2 max-w-xl">
                Cada cidade onde provas um prato carimba o teu passaporte. Sobe de nível,
                desbloqueia conquistas e descobre o próximo destino.
              </p>
              <span className="inline-flex items-center gap-1.5 mt-5 text-sm font-semibold text-[#F3DFA9] group-hover:gap-2.5 transition-all">
                Abrir passaporte <ArrowRight className="w-4 h-4" />
              </span>
            </div>
            <div className="flex -space-x-3 justify-center flex-wrap" aria-hidden="true">
              {preview.map((stamp) => (
                <div key={stamp.city} className="scale-90">
                  <PassportStamp stamp={{ ...stamp, tasted: stamp.tasted.slice(0, 1) }} compact />
                </div>
              ))}
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
