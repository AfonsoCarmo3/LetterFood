"use client";

import { useState } from "react";
import { Check, Crown, Pencil } from "lucide-react";
import { PROFILE_STATS } from "@/data/profileData";
import { getInitials } from "@/lib/validation";
import { useToast } from "@/context/ToastContext";
import { useLetterFood } from "@/context/LetterFoodContext";

interface ProfileHeaderProps {
  name?: string;
  initials?: string;
  stats?: typeof PROFILE_STATS;
}

export function ProfileHeader({
  name,
  initials: initialsOverride,
  stats = PROFILE_STATS,
}: ProfileHeaderProps) {
  const { profileName, setProfileName, watchedIds, followingRestaurantIds, selectedPlan } =
    useLetterFood();
  const displayName = name ?? profileName;
  const initials = initialsOverride ?? getInitials(displayName);
  const [isEditing, setIsEditing] = useState(false);
  const { showToast } = useToast();
  const [draftName, setDraftName] = useState(displayName);

  const dynamicStats = stats.map((stat) => {
    if (stat.label === "Comidas") {
      return { ...stat, value: 138 + watchedIds.length };
    }
    if (stat.label === "A seguir") {
      return { ...stat, value: 6 + followingRestaurantIds.length };
    }
    return stat;
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileName(draftName);
    setIsEditing(false);
    showToast("Nome do perfil atualizado.");
  };

  return (
    <section className="w-full py-8 lg:py-14 border-b border-white/10">
      <div className="app-container">
        <div className="flex flex-col lg:flex-row items-center lg:items-center justify-between gap-8 lg:gap-12">
          {/* Left Block: Avatar, Name and Edit Button */}
          <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-10 text-center sm:text-left">
            {/* Big Avatar Circle */}
            <div
              className="w-36 h-36 sm:w-48 sm:h-48 lg:w-[220px] lg:h-[220px] rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-700 border-4 border-white/20 flex items-center justify-center flex-shrink-0 shadow-2xl"
              aria-label={`Avatar de ${displayName}`}
            >
              <span className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-wider select-none">
                {initials}
              </span>
            </div>

            {/* Name & Edit Profile Button */}
            <div className="flex flex-col items-center sm:items-start gap-4">
              {isEditing ? (
                <form onSubmit={handleSave} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    aria-label="Nome do perfil"
                    autoFocus
                    className="bg-black/50 border border-white/30 rounded-xl px-4 py-2 text-2xl sm:text-3xl font-medium text-white focus:outline-none focus:border-[#FF6B4A]"
                  />
                  <button
                    type="submit"
                    aria-label="Guardar nome"
                    className="w-11 h-11 rounded-xl bg-[#00E054] text-black flex items-center justify-center hover:opacity-90 cursor-pointer"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-3">
                  <h1 className="text-4xl sm:text-5xl lg:text-[64px] lg:leading-[80px] font-medium text-white tracking-tight">
                    {displayName}
                  </h1>
                  {selectedPlan === "pro" && (
                    <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFB800]/15 border border-[#FFB800]/40 text-[#FFB800] text-xs font-bold uppercase tracking-wider">
                      <Crown className="w-3.5 h-3.5" /> Pro
                    </span>
                  )}
                </div>
              )}

              {/* Interactive Edit Profile Button */}
              <button
                type="button"
                onClick={() => {
                  setDraftName(displayName);
                  setIsEditing((prev) => !prev);
                }}
                className="w-[150px] sm:w-[165px] lg:w-[180px] h-[40px] lg:h-[44px] bg-[#D9D9D9] text-black font-medium text-sm sm:text-base lg:text-[17px] rounded-[16px] flex items-center justify-center gap-2 shadow-md transition-opacity hover:opacity-90 cursor-pointer select-none"
              >
                <Pencil className="w-4 h-4" />
                {isEditing ? "Cancelar" : "Editar Perfil"}
              </button>
            </div>
          </div>

          {/* Right Block: Stats Columns */}
          <div className="flex items-center gap-6 sm:gap-8 lg:gap-10 pt-2 lg:pt-0">
            {dynamicStats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center text-center min-w-[70px] sm:min-w-[85px] lg:min-w-[100px]"
              >
                <span className="text-xl sm:text-2xl lg:text-[32px] lg:leading-[40px] font-medium text-white">
                  {stat.value}
                </span>
                <span className="text-xs sm:text-sm lg:text-[18px] lg:leading-[24px] font-medium text-white/90 mt-1 whitespace-nowrap">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
