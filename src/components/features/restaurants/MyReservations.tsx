"use client";

import Link from "next/link";
import { Calendar, Clock, Users, X } from "lucide-react";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";
import { useToast } from "@/context/ToastContext";

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("pt-PT", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/** Upcoming reservations made in the app, with the option to cancel. */
export function MyReservations() {
  const isClient = useIsClient();
  const { reservations, cancelReservation } = useLetterFood();
  const { showToast } = useToast();
  if (!isClient) return null;

  const sorted = [...reservations].sort((a, b) =>
    `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`),
  );

  return (
    <section id="reservas" className="scroll-mt-28 mb-10" aria-labelledby="reservas-title">
      <h2 id="reservas-title" className="text-xl font-semibold text-white mb-4">
        As minhas reservas
      </h2>
      {sorted.length === 0 ? (
        <p className="text-sm text-zinc-400 bg-[#242328] border border-white/10 rounded-2xl p-5">
          Ainda não tens reservas. Escolhe um restaurante abaixo e carrega em “Reservar”.
        </p>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sorted.map((r) => (
            <li
              key={r.id}
              className="flex items-start justify-between gap-3 bg-[#242328] border border-white/10 rounded-2xl p-4"
            >
              <div className="min-w-0">
                <Link
                  href={`/restaurantes/${r.restaurantId}`}
                  className="font-semibold text-white hover:text-[#FF6B4A] truncate block"
                >
                  {r.restaurantName}
                </Link>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 mt-1.5">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {formatDate(r.date)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {r.time}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {r.guests}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  cancelReservation(r.id);
                  showToast(`Reserva em ${r.restaurantName} cancelada.`);
                }}
                aria-label={`Cancelar reserva em ${r.restaurantName}`}
                className="p-1.5 rounded-full text-zinc-400 hover:text-red-300 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
