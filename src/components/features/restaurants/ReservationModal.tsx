"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, CheckCircle2, Calendar, Clock, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLetterFood, type ReservationItem } from "@/context/LetterFoodContext";
import type { RestaurantItem } from "@/data/catalogData";
import { isValidPortugueseNif } from "@/lib/validation";
import { useToast } from "@/context/ToastContext";
import { DatePicker, toIsoDate } from "@/components/ui/DatePicker";
import { Select } from "@/components/ui/Select";

/** Table slots every 30 minutes, lunch and dinner. */
const TIME_SLOTS = [
  ...["12:00", "12:30", "13:00", "13:30", "14:00", "14:30"],
  ...["19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30"],
].map((t) => ({ value: t, label: t }));

export { isValidPortugueseNif };

const reservationSchema = z.object({
  name: z.string().trim().min(2, "Indica o teu nome completo."),
  phone: z
    .string()
    .trim()
    .regex(/^(\+351\s?)?[239]\d{8}$/, "Telefone português inválido (ex: 912345678)."),
  guests: z
    .number({ message: "Indica o número de pessoas." })
    .int()
    .min(1, "Mínimo 1 pessoa.")
    .max(20, "Máximo 20 pessoas."),
  date: z
    .string()
    .min(1, "Seleciona uma data.")
    .refine((val) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return new Date(`${val}T00:00:00`) >= today;
    }, "A data não pode ser no passado."),
  time: z.string().min(1, "Seleciona uma hora."),
  nif: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || isValidPortugueseNif(val), "NIF português inválido."),
  notes: z.string().trim().max(300, "Máximo 300 caracteres.").optional(),
});

type ReservationFormValues = z.infer<typeof reservationSchema>;

interface ReservationModalProps {
  restaurant: RestaurantItem | null;
  onClose: () => void;
}

export function ReservationModal({ restaurant, onClose }: ReservationModalProps) {
  const { addReservation, profileName } = useLetterFood();
  const [confirmed, setConfirmed] = useState<ReservationItem | null>(null);
  const { showToast } = useToast();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      name: profileName,
      guests: 2,
      time: "20:00",
    },
  });

  const handleClose = () => {
    setConfirmed(null);
    reset();
    onClose();
  };

  const onSubmit = (data: ReservationFormValues) => {
    if (!restaurant) return;
    const item: ReservationItem = {
      id: `res-${restaurant.id}-${data.date}-${data.time}`,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      name: data.name,
      phone: data.phone,
      guests: data.guests,
      date: data.date,
      time: data.time,
      nif: data.nif || undefined,
      notes: data.notes || undefined,
    };
    addReservation(item);
    showToast(`Reserva em ${restaurant.name} confirmada.`);
    setConfirmed(item);
  };

  return (
    <AnimatePresence>
      {restaurant && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#1D1D1D] border border-white/15 rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FF6B4A]">
                  Reserva de Mesa
                </span>
                <h2 className="text-xl font-bold text-white mt-0.5">{restaurant.name}</h2>
                <p className="text-xs text-zinc-400">{restaurant.city}</p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Fechar reserva"
                className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {confirmed ? (
              <div className="py-6 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#00E054] mx-auto" />
                <h3 className="text-xl font-bold text-white">Reserva Confirmada!</h3>
                <div className="bg-black/40 border border-white/10 rounded-xl p-4 text-left text-sm space-y-2 text-zinc-200">
                  <p>
                    <strong>Restaurante:</strong> {confirmed.restaurantName}
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#FF6B4A]" /> {confirmed.date}
                    <Clock className="w-4 h-4 text-[#FF6B4A] ml-2" /> {confirmed.time}
                  </p>
                  <p className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#FF6B4A]" /> {confirmed.guests}{" "}
                    {confirmed.guests === 1 ? "pessoa" : "pessoas"}
                  </p>
                  {confirmed.nif && (
                    <p>
                      <strong>NIF para fatura:</strong> {confirmed.nif}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold cursor-pointer"
                >
                  Concluir
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Nome *</label>
                  <input
                    type="text"
                    {...register("name")}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B4A]"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Telefone (PT) *
                    </label>
                    <input
                      type="tel"
                      placeholder="912345678"
                      {...register("phone")}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B4A]"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-400 mt-1">{errors.phone.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Nº de Pessoas *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      {...register("guests", { valueAsNumber: true })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B4A]"
                    />
                    {errors.guests && (
                      <p className="text-xs text-red-400 mt-1">{errors.guests.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-medium text-zinc-300 mb-1">Data *</span>
                    <Controller
                      control={control}
                      name="date"
                      render={({ field }) => (
                        <DatePicker
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          min={toIsoDate(new Date())}
                          label="Data da reserva"
                          className="w-full bg-black/40"
                          shortcuts={[
                            { label: "Hoje", offset: 0 },
                            { label: "Amanhã", offset: 1 },
                            { label: "Daqui a uma semana", offset: 7 },
                          ]}
                        />
                      )}
                    />
                    {errors.date && (
                      <p className="text-xs text-red-400 mt-1">{errors.date.message}</p>
                    )}
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-zinc-300 mb-1">Hora *</span>
                    <Controller
                      control={control}
                      name="time"
                      render={({ field }) => (
                        <Select
                          label="Hora da reserva"
                          value={field.value}
                          onChange={field.onChange}
                          options={TIME_SLOTS}
                        />
                      )}
                    />
                    {errors.time && (
                      <p className="text-xs text-red-400 mt-1">{errors.time.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    NIF (opcional, para fatura)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: 123456789"
                    {...register("nif")}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B4A]"
                  />
                  {errors.nif && <p className="text-xs text-red-400 mt-1">{errors.nif.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Pedidos especiais (opcional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Alergias, mesa junto à janela, cadeira de bebé..."
                    {...register("notes")}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B4A]"
                  />
                  {errors.notes && (
                    <p className="text-xs text-red-400 mt-1">{errors.notes.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Confirmar Reserva
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
