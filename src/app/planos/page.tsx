"use client";

import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Reveal } from "@/components/motion/Reveal";
import { useLetterFood, type PlanTier } from "@/context/LetterFoodContext";

interface PlanOption {
  id: PlanTier;
  name: string;
  price: string;
  period: string;
  description: string;
  recommended?: boolean;
  benefits: string[];
}

const PLANS: PlanOption[] = [
  {
    id: "free",
    name: "Gratuito",
    price: "0 €",
    period: "/mês",
    description: "Ideal para começar a registar os teus pratos favoritos.",
    benefits: [
      "Registo ilimitado de pratos provados e watchlist",
      "Publicação de reviews e classificações",
      "Criação de até 3 listas personalizadas",
      "Seguir amigos e restaurantes parceiros",
    ],
  },
  {
    id: "pro",
    name: "LetterFood Pro",
    price: "4,99 €",
    period: "/mês",
    description: "Para verdadeiros entusiastas da gastronomia portuguesa.",
    recommended: true,
    benefits: [
      "Tudo o que está incluído no plano Gratuito",
      "Listas ilimitadas e filtros avançados por região",
      "Estatísticas anuais detalhadas do teu perfil",
      "Prioridade nas reservas em restaurantes parceiros",
      "Badge exclusivo Pro no teu perfil e reviews",
    ],
  },
];

export default function PlanosPage() {
  const { selectedPlan, setSelectedPlan } = useLetterFood();
  const [confirmedPlan, setConfirmedPlan] = useState<PlanTier | null>(null);

  const handleSelectPlan = (planId: PlanTier) => {
    setSelectedPlan(planId);
    setConfirmedPlan(planId);
  };

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <main className="flex-1 py-10 lg:py-16">
          <div className="app-container">
            <Reveal>
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FF6B4A]/15 text-[#FF6B4A] border border-[#FF6B4A]/30 mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  Subscrições LetterFood
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
                  Escolhe o teu plano
                </h1>
                <p className="text-sm sm:text-base text-zinc-400 mt-3">
                  Explora a comunidade gratuitamente ou desbloqueia funcionalidades exclusivas com o
                  LetterFood Pro.
                </p>
              </div>
            </Reveal>

            {confirmedPlan && (
              <div className="max-w-3xl mx-auto mb-8 p-4 rounded-2xl bg-[#00E054]/10 border border-[#00E054]/40 text-center text-sm text-[#00E054] font-medium">
                Plano <strong>{confirmedPlan === "pro" ? "LetterFood Pro" : "Gratuito"}</strong>{" "}
                selecionado com sucesso! (Simulação local sem pagamento real.)
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
              {PLANS.map((plan) => {
                const isActive = selectedPlan === plan.id;
                return (
                  <div
                    key={plan.id}
                    className={`relative rounded-3xl p-7 lg:p-9 flex flex-col justify-between border transition-all shadow-xl ${
                      plan.recommended
                        ? "bg-[#242328] border-[#FF6B4A]/60"
                        : "bg-[#242328] border-white/10"
                    }`}
                  >
                    {plan.recommended && (
                      <span className="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full bg-[#FF6B4A] text-white text-xs font-bold uppercase tracking-wider shadow-md">
                        Recomendado
                      </span>
                    )}

                    <div>
                      <h2 className="text-2xl font-bold text-white">{plan.name}</h2>
                      <p className="text-sm text-zinc-400 mt-1.5">{plan.description}</p>

                      <div className="flex items-baseline gap-1 mt-6 pb-6 border-b border-white/10">
                        <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                        <span className="text-sm text-zinc-400">{plan.period}</span>
                      </div>

                      <ul className="space-y-3.5 my-6">
                        {plan.benefits.map((benefit) => (
                          <li
                            key={benefit}
                            className="flex items-start gap-2.5 text-sm text-zinc-200"
                          >
                            <Check className="w-4 h-4 text-[#00E054] flex-shrink-0 mt-0.5" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectPlan(plan.id)}
                      className={`w-full py-3 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#00E054] text-black"
                          : plan.recommended
                            ? "bg-[#FF6B4A] text-white hover:opacity-90"
                            : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      {isActive ? "Plano Atual" : `Escolher ${plan.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </MotionProvider>
  );
}
