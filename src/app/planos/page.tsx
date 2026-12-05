"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Crown, ShieldCheck, Sparkles } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Reveal } from "@/components/motion/Reveal";
import { CheckoutModal } from "@/components/features/plans/CheckoutModal";
import { useLetterFood, type PlanTier } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";
import { PRO_PRICES, formatEuro, type BillingCycle } from "@/services/checkout";

interface PlanOption {
  id: PlanTier;
  name: string;
  description: string;
  recommended?: boolean;
  benefits: string[];
}

const PLANS: PlanOption[] = [
  {
    id: "free",
    name: "Gratuito",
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

const FAQ = [
  {
    q: "Recebo fatura?",
    a: "Sim. Cada pagamento gera uma fatura-recibo com o teu NIF, emitida automaticamente.",
  },
  {
    q: "Posso cancelar quando quiser?",
    a: "Sim. Voltas ao plano Gratuito a qualquer momento e manténs as tuas reviews e listas.",
  },
  {
    q: "Que métodos de pagamento aceitam?",
    a: "MB WAY, referência Multibanco e cartão de crédito/débito.",
  },
];

export default function PlanosPage() {
  const router = useRouter();
  const isClient = useIsClient();
  const { user, selectedPlan, subscription, setSelectedPlan } = useLetterFood();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Plan state comes from localStorage; assume "free" until hydrated.
  const currentPlan: PlanTier = isClient ? selectedPlan : "free";

  const handleChoose = (planId: PlanTier) => {
    setNotice(null);
    if (planId === "free") {
      if (currentPlan === "pro") {
        setSelectedPlan("free");
        setNotice("Voltaste ao plano Gratuito. A tua subscrição Pro foi cancelada.");
      }
      return;
    }
    if (!user) {
      router.push("/entrar?next=/planos");
      return;
    }
    setCheckoutOpen(true);
  };

  const proPrice = PRO_PRICES[billingCycle];

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <main className="flex-1 py-10 lg:py-16">
          <div className="app-container">
            <Reveal>
              <div className="text-center max-w-2xl mx-auto mb-10">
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

            {/* Billing cycle toggle */}
            <div className="flex justify-center mb-10">
              <div
                role="radiogroup"
                aria-label="Periodicidade"
                className="inline-flex p-1 rounded-full bg-black/40 border border-white/10"
              >
                {(
                  [
                    ["monthly", "Mensal"],
                    ["yearly", "Anual · 2 meses grátis"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={billingCycle === value}
                    onClick={() => setBillingCycle(value)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                      billingCycle === value
                        ? "bg-[#FF6B4A] text-white"
                        : "text-zinc-300 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {notice && (
              <div
                role="status"
                className="max-w-3xl mx-auto mb-8 p-4 rounded-2xl bg-white/5 border border-white/15 text-center text-sm text-zinc-200"
              >
                {notice}
              </div>
            )}

            {currentPlan === "pro" && subscription && (
              <div className="max-w-4xl mx-auto mb-8 p-4 rounded-2xl bg-[#00E054]/10 border border-[#00E054]/40 text-sm text-[#00E054] flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Crown className="w-4 h-4" /> LetterFood Pro ativo
                </span>
                <span>Encomenda {subscription.orderId}</span>
                {subscription.moloniDocumentId && (
                  <span>Fatura Nº {subscription.moloniDocumentId}</span>
                )}
                <span>Desde {new Date(subscription.purchasedAt).toLocaleDateString("pt-PT")}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
              {PLANS.map((plan) => {
                const isActive = currentPlan === plan.id;
                const isPro = plan.id === "pro";
                const buttonLabel = isActive
                  ? "Plano atual"
                  : isPro
                    ? `Comprar ${plan.name}`
                    : "Voltar ao Gratuito";
                return (
                  <div
                    key={plan.id}
                    className={`relative rounded-3xl p-7 lg:p-9 flex flex-col justify-between border transition-all shadow-xl bg-[#242328] ${
                      plan.recommended ? "border-[#FF6B4A]/60" : "border-white/10"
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
                        <span className="text-4xl font-extrabold text-white">
                          {isPro ? formatEuro(proPrice) : formatEuro(0)}
                        </span>
                        <span className="text-sm text-zinc-400">
                          {isPro && billingCycle === "yearly" ? "/ano" : "/mês"}
                        </span>
                      </div>
                      {isPro && billingCycle === "yearly" && (
                        <p className="text-xs text-[#00E054] mt-2">
                          Equivale a {formatEuro(proPrice / 12)}/mês
                        </p>
                      )}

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
                      onClick={() => handleChoose(plan.id)}
                      disabled={isActive}
                      className={`w-full py-3 rounded-full text-sm font-semibold transition-all ${
                        isActive
                          ? "bg-[#00E054] text-black cursor-default"
                          : plan.recommended
                            ? "bg-[#FF6B4A] text-white hover:opacity-90 cursor-pointer"
                            : "bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                      }`}
                    >
                      {buttonLabel}
                    </button>
                    {isPro && !isActive && isClient && !user && (
                      <p className="text-xs text-zinc-400 text-center mt-2">
                        Vais precisar de iniciar sessão para concluir a compra.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="flex items-center justify-center gap-2 text-xs text-zinc-500 mt-8">
              <ShieldCheck className="w-4 h-4" />
              Pagamento seguro · Fatura-recibo emitida automaticamente
            </p>

            <section className="max-w-3xl mx-auto mt-14" aria-labelledby="faq-title">
              <h2 id="faq-title" className="text-xl font-semibold text-white mb-4">
                Perguntas frequentes
              </h2>
              <div className="space-y-3">
                {FAQ.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-2xl bg-[#242328] border border-white/10 px-5 py-4"
                  >
                    <summary className="cursor-pointer text-sm font-medium text-white list-none flex justify-between">
                      {item.q}
                      <span className="text-zinc-400 group-open:rotate-45 transition-transform">
                        +
                      </span>
                    </summary>
                    <p className="text-sm text-zinc-400 mt-2">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>
        </main>
        <CheckoutModal
          open={checkoutOpen}
          billingCycle={billingCycle}
          onClose={() => setCheckoutOpen(false)}
        />
        <Footer />
      </div>
    </MotionProvider>
  );
}
