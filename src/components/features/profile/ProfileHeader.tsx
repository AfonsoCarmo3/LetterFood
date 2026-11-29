"use client";

import { PROFILE_STATS, PROFILE_USER } from "@/data/profileData";

interface ProfileHeaderProps {
  name?: string;
  initials?: string;
  stats?: typeof PROFILE_STATS;
}

export function ProfileHeader({
  name = PROFILE_USER.name,
  initials = PROFILE_USER.initials,
  stats = PROFILE_STATS,
}: ProfileHeaderProps) {
  return (
    <section className="w-full py-8 lg:py-14 border-b border-white/10">
      <div className="app-container">
        <div className="flex flex-col lg:flex-row items-center lg:items-center justify-between gap-8 lg:gap-12">
          {/* Left Block: Avatar, Name and Edit Button */}
          <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-10 text-center sm:text-left">
            {/* Big Avatar Circle (241x241px in Figma) */}
            <div
              className="w-36 h-36 sm:w-48 sm:h-48 lg:w-[220px] lg:h-[220px] rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-700 border-4 border-white/20 flex items-center justify-center flex-shrink-0 shadow-2xl"
              aria-label={`Avatar de ${name}`}
            >
              <span className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-wider select-none">
                {initials}
              </span>
            </div>

            {/* Name & Edit Profile Button */}
            <div className="flex flex-col items-center sm:items-start gap-4">
              <h1 className="text-4xl sm:text-5xl lg:text-[64px] lg:leading-[80px] font-medium text-white tracking-tight">
                {name}
              </h1>

              {/* Inert Edit Profile Button */}
              <button
                type="button"
                className="w-[180px] sm:w-[200px] lg:w-[220px] h-[48px] lg:h-[56px] bg-[#D9D9D9] text-black font-medium text-base sm:text-lg lg:text-[22px] rounded-[20px] flex items-center justify-center shadow-md transition-opacity hover:opacity-90 cursor-default select-none"
              >
                Editar Perfil
              </button>
            </div>
          </div>

          {/* Right Block: Stats Columns */}
          <div className="flex items-center gap-6 sm:gap-8 lg:gap-10 pt-2 lg:pt-0">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center text-center min-w-[70px] sm:min-w-[85px] lg:min-w-[100px]"
              >
                <span className="text-2xl sm:text-3xl lg:text-[40px] lg:leading-[50px] font-medium text-white">
                  {stat.value}
                </span>
                <span className="text-xs sm:text-sm lg:text-[20px] lg:leading-[28px] font-medium text-white/90 mt-1 whitespace-nowrap">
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
