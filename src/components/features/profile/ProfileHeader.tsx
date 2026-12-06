"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Crown, Pencil, UserCheck, UserPlus } from "lucide-react";
import { motion } from "framer-motion";
import { Modal } from "@/components/ui/Modal";
import { FRIENDS, type FriendProfile } from "@/data/friends";
import { FOLLOWER_IDS } from "@/data/profileData";
import { getInitials } from "@/lib/validation";
import { useToast } from "@/context/ToastContext";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";

interface ProfileHeaderProps {
  name?: string;
  initials?: string;
}

type PeopleModal = "following" | "followers" | null;

function FriendRow({
  friend,
  following,
  onToggle,
}: {
  friend: FriendProfile;
  following: boolean;
  onToggle: () => void;
}) {
  return (
    <li className="flex items-center gap-3 py-3">
      <span
        className={`w-11 h-11 rounded-full bg-gradient-to-br ${friend.color} flex items-center justify-center text-sm font-bold text-white shadow-md shrink-0`}
      >
        {friend.initials}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">{friend.name}</p>
        <p className="text-xs text-zinc-400 truncate">
          {friend.city} · {friend.bio}
        </p>
      </div>
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={onToggle}
        aria-pressed={following}
        aria-label={following ? `Deixar de seguir ${friend.name}` : `Seguir ${friend.name}`}
        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
          following ? "bg-[#00E054] text-black" : "bg-white/10 text-white hover:bg-white/20"
        }`}
      >
        {following ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
        {following ? "A seguir" : "Seguir"}
      </motion.button>
    </li>
  );
}

export function ProfileHeader({ name, initials: initialsOverride }: ProfileHeaderProps) {
  const isClient = useIsClient();
  const router = useRouter();
  const {
    profileName,
    setProfileName,
    watchedIds,
    customReviews,
    followingUserIds,
    toggleFollowUser,
    selectedPlan,
  } = useLetterFood();
  const displayName = name ?? profileName;
  const initials = initialsOverride ?? getInitials(displayName);
  const [isEditing, setIsEditing] = useState(false);
  const [modal, setModal] = useState<PeopleModal>(null);
  const { showToast } = useToast();
  const [draftName, setDraftName] = useState(displayName);

  const year = new Date().getFullYear();
  const reviewsThisYear = Object.values(customReviews)
    .flat()
    .filter((r) => (r.reviewedAt ?? "").startsWith(String(year))).length;

  const stats = [
    { label: "Comidas", value: watchedIds.length, onClick: () => router.push("/perfil/atividade") },
    { label: "Este ano", value: reviewsThisYear, onClick: () => router.push("/perfil/reviews") },
    { label: "A seguir", value: followingUserIds.length, onClick: () => setModal("following") },
    { label: "Seguidores", value: FOLLOWER_IDS.length, onClick: () => setModal("followers") },
  ];

  const toggle = (friend: FriendProfile) => {
    const wasFollowing = followingUserIds.includes(friend.id);
    toggleFollowUser(friend.id);
    showToast(wasFollowing ? `Deixaste de seguir ${friend.name}.` : `Agora segues ${friend.name}.`);
  };

  const modalPeople =
    modal === "following"
      ? FRIENDS.filter((f) => followingUserIds.includes(f.id))
      : FRIENDS.filter((f) => FOLLOWER_IDS.includes(f.id));
  const suggestions = FRIENDS.filter((f) => !followingUserIds.includes(f.id));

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
          <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-10 text-center sm:text-left">
            <div
              className="w-36 h-36 sm:w-48 sm:h-48 lg:w-[220px] lg:h-[220px] rounded-full bg-gradient-to-tr from-[#FF6B4A] via-[#c2410c] to-zinc-800 p-[4px] flex-shrink-0 shadow-2xl"
              aria-label={`Avatar de ${displayName}`}
            >
              <div className="w-full h-full rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-700 flex items-center justify-center">
                <span className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-wider select-none">
                  {initials}
                </span>
              </div>
            </div>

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
                  {isClient && selectedPlan === "pro" && (
                    <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFB800]/15 border border-[#FFB800]/40 text-[#FFB800] text-xs font-bold uppercase tracking-wider">
                      <Crown className="w-3.5 h-3.5" /> Pro
                    </span>
                  )}
                </div>
              )}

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

          {/* Interactive stats */}
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 pt-2 lg:pt-0">
            {stats.map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={stat.onClick}
                className="group flex flex-col items-center text-center min-w-[70px] sm:min-w-[85px] lg:min-w-[100px] px-2 py-2 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer"
              >
                <motion.span
                  key={isClient ? stat.value : "ssr"}
                  initial={{ scale: 1.25, color: "#FF6B4A" }}
                  animate={{ scale: 1, color: "#FFFFFF" }}
                  transition={{ duration: 0.4 }}
                  className="text-xl sm:text-2xl lg:text-[32px] lg:leading-[40px] font-medium tabular-nums"
                >
                  {isClient ? stat.value : "–"}
                </motion.span>
                <span className="text-xs sm:text-sm lg:text-[18px] lg:leading-[24px] font-medium text-white/90 group-hover:text-[#FF6B4A] mt-1 whitespace-nowrap transition-colors">
                  {stat.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        size="sm"
        eyebrow="Comunidade"
        title={modal === "following" ? "A seguir" : "Seguidores"}
        description={
          modal === "following"
            ? `Segues ${modalPeople.length} ${modalPeople.length === 1 ? "pessoa" : "pessoas"}.`
            : `${modalPeople.length} pessoas seguem o teu perfil.`
        }
      >
        {modalPeople.length === 0 ? (
          <p className="py-6 text-sm text-zinc-400 text-center">Ainda não segues ninguém.</p>
        ) : (
          <ul className="divide-y divide-white/5">
            {modalPeople.map((friend) => (
              <FriendRow
                key={friend.id}
                friend={friend}
                following={followingUserIds.includes(friend.id)}
                onToggle={() => toggle(friend)}
              />
            ))}
          </ul>
        )}
        {modal === "following" && suggestions.length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
              Sugestões para ti
            </p>
            <ul className="divide-y divide-white/5">
              {suggestions.map((friend) => (
                <FriendRow
                  key={friend.id}
                  friend={friend}
                  following={false}
                  onToggle={() => toggle(friend)}
                />
              ))}
            </ul>
          </div>
        )}
        <p className="text-xs text-zinc-500 mt-4">
          Vê as reviews dos teus amigos na página de cada prato ou em{" "}
          <Link
            href="/reviews"
            className="text-[#FF6B4A] hover:underline"
            onClick={() => setModal(null)}
          >
            Reviews
          </Link>
          .
        </p>
      </Modal>
    </section>
  );
}
