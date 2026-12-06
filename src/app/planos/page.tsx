"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgePercent,
  BarChart3,
  CalendarCheck,
  Check,
  Crown,
  ListPlus,
  Minus,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
} from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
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
    description: "Para começar a registar e partilhar os teus pratos.",
    benefits: [
      "Registo ilimitado de pratos provados e “Quero provar”",
      "Reviews, classificações e favoritos",
      "Até 3 listas personalizadas",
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
      "Códigos promocionais e vales de desconto em restaurantes parceiros",
      "Gamificação: desafios, conquistas e ranking entre amigos",
      "Listas ilimitadas e estatísticas detalhadas do perfil",
      "Prioridade nas reservas e badge Pro no perfil e reviews",
    ],
  },
];

/** Highlights of the Pro plan (from the business model in the MA1 report). */
const PRO_PERKS = [
  {
    icon: Ticket,
    title: "Vales de desconto",
    text: "Vales mensais nos restaurantes parceiros, aplicados diretamente na reserva.",
  },
  {
    icon: BadgePercent,
    title: "Códigos promocionais",
    text: "Promoções exclusivas para membros Pro, renovadas todos os meses.",
  },
  {
    icon: Trophy,
    title: "Gamificação",
    text: "Desafios como “Rota da Francesinha”, conquistas e ranking entre amigos.",
  },
  {
    icon: BarChart3,
    title: "Estatísticas detalhadas",
    text: "Pratos por categoria e cidade, nota média e gasto estimado no teu perfil.",
  },
  {
    icon: ListPlus,
    title: "Listas ilimitadas",
    text: "Cria quantas listas quiseres e partilha-as com a comunidade.",
  },
  {
    icon: CalendarCheck,
    title: "Reservas prioritárias",
    text: "Prioridade nos pedidos de reserva em restaurantes parceiros.",
  },
];

/** Feature comparison: true / false or a short text per plan. */
const COMPARISON: { feature: string; free: boolean | string; pro: boolean | string }[] = [
  { feature: "Pratos provados, reviews e favoritos", free: true, pro: true },
  { feature: "Listas personalizadas", free: "Até 3", pro: "Ilimitadas" },
  { feature: "Seguir amigos e restaurantes", free: true, pro: true },
  { feature: "Estatísticas do perfil", free: "Resumo", pro: "Detalhadas" },
  { feature: "Códigos promocionais", free: false, pro: true },
  { feature: "Vales de desconto em parceiros", free: false, pro: true },
  { feature: "Desafios e conquistas", free: false, pro: true },
  { feature: "Reservas prioritárias", free: false, pro: true },
  { feature: "Badge Pro no perfil e reviews", free: false, pro: true },
];

const FAQ = [
  {
    q: "Quanto custa o LetterFood Pro?",
    a: "10 € por mês, IVA incluído. No plano anual pagas 100 € por ano, o que equivale a 2 meses grátis.",
  },
  {
    q: "Recebo fatura?",
    a: "Sim. Cada pagamento gera uma fatura-recibo com o teu NIF, emitida automaticamente e enviada por email.",
  },
  {
    q: "Posso cancelar quando quiser?",
    a: "Sim. Voltas ao plano Gratuito a qualquer momento e manténs as tuas reviews e listas (as listas além de 3 ficam só de leitura).",
  },
  {
    q: "Que métodos de pagamento aceitam?",
    a: "MB WAY, referência Multibanco e cartão de crédito/débito.",
  },
  {
    q: "Como uso os vales de desconto?",
    a: "Os vales ficam disponíveis no teu perfil e aplicam-se ao reservar mesa num restaurante parceiro aderente.",
  },
  {
    q: "Que restaurantes aceitam os códigos promocionais?",
    a: "Todos os restaurantes parceiros assinalados na página Restaurantes. A lista cresce todos os meses.",
  },
  {
    q: "Preciso de conta para subscrever?",
    a: "Sim. A subscrição fica associada à tua conta LetterFood; se ainda não tens, podes criá-la em segundos.",
  },
  {
    q: "Os meus dados de faturação estão seguros?",
    a: "Sim. Os dados são usados apenas para emitir a fatura e criar o teu registo de cliente, de acordo com o RGPD.",
  },
];

function ComparisonCell({ value }: { value: boolean | string }) {
  if (value === true)
    return <Check className="w-5 h-5 text-[#00E054] mx-auto" aria-label="Incluído" />;
  if (value === false)
    return <Minus className="w-5 h-5 text-zinc-600 mx-auto" aria-label="Não incluído" />;
  return <span className="text-sm text-zinc-200">{value}</span>;
}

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
      if (!user) {
        router.push("/entrar?next=/planos");
        return;
      }
      if (currentPlan === "pro") {
        setSelectedPlan("free");
        setNotice("Voltaste ao plano Gratuito. A tua subscrição Pro foi cancelada.");
      }
      return;
    }
    if (!user) {
      // Buying requires an account: sign in first, then come back here.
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
                const isVisitor = isClient && !user;
                const isPro = plan.id === "pro";
                const isActive = !isVisitor && currentPlan === plan.id;
                const buttonLabel = isVisitor
                  ? isPro
                    ? "Iniciar sessão para comprar"
                    : "Criar conta grátis"
                  : isActive
                    ? "Plano atual"
                    : isPro
                      ? `Comprar ${plan.name}`
                      : "Voltar ao Gratuito";
                return (
                  <div
                    key={plan.id}
                    className={`relative rounded-3xl p-7 lg:p-9 flex flex-col justify-between border transition-all shadow-xl ${
                      plan.recommended
                        ? "border-[#FF6B4A]/60 bg-gradient-to-b from-[#3a2a28] via-[#242328] to-[#242328] shadow-[0_20px_60px_rgba(255,107,74,0.15)]"
                        : "border-white/10 bg-[#242328]"
                    }`}
                  >
                    {plan.recommended && (
                      <span className="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full bg-[#FF6B4A] text-white text-xs font-bold uppercase tracking-wider shadow-md">
                        Recomendado
                      </span>
                    )}

                    <div>
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        {isPro && <Crown className="w-6 h-6 text-[#FFB800]" />}
                        {plan.name}
                      </h2>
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

            <section className="max-w-5xl mx-auto mt-16" aria-labelledby="perks-title">
              <Reveal>
                <h2 id="perks-title" className="text-2xl font-semibold text-white text-center">
                  O que ganhas com o Pro
                </h2>
                <p className="text-sm text-zinc-400 text-center mt-1 mb-8">
                  Benefícios pensados com os restaurantes parceiros.
                </p>
              </Reveal>
              <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {PRO_PERKS.map((perk) => (
                  <StaggerItem key={perk.title}>
                    <div className="h-full rounded-2xl bg-[#242328] border border-white/10 hover:border-[#FFB800]/40 p-5 transition-colors">
                      <span className="w-10 h-10 rounded-xl bg-[#FFB800]/10 text-[#FFB800] flex items-center justify-center mb-3">
                        <perk.icon className="w-5 h-5" />
                      </span>
                      <h3 className="font-semibold text-white">{perk.title}</h3>
                      <p className="text-sm text-zinc-400 mt-1">{perk.text}</p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </section>

            <section className="max-w-4xl mx-auto mt-16" aria-labelledby="compare-title">
              <h2 id="compare-title" className="text-2xl font-semibold text-white text-center mb-6">
                Comparar planos
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#242328]">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10 text-sm">
                      <th className="px-5 py-4 font-medium text-zinc-400">Funcionalidade</th>
                      <th className="px-5 py-4 font-semibold text-white text-center w-36">
                        Gratuito
                      </th>
                      <th className="px-5 py-4 font-semibold text-[#FFB800] text-center w-36">
                        <span className="inline-flex items-center gap-1">
                          <Crown className="w-4 h-4" /> Pro
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON.map((row) => (
                      <tr key={row.feature} className="border-b border-white/5 last:border-0">
                        <td className="px-5 py-3 text-sm text-zinc-200">{row.feature}</td>
                        <td className="px-5 py-3 text-center">
                          <ComparisonCell value={row.free} />
                        </td>
                        <td className="px-5 py-3 text-center bg-[#FFB800]/[0.04]">
                          <ComparisonCell value={row.pro} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="max-w-3xl mx-auto mt-16" aria-labelledby="faq-title">
              <h2 id="faq-title" className="text-xl font-semibold text-white mb-4">
                Perguntas frequentes
              </h2>
              <div className="space-y-3">
                {FAQ.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-2xl bg-[#242328] border border-white/10 open:border-[#FF6B4A]/40 px-5 py-4 transition-colors"
                  >
                    <summary className="cursor-pointer text-sm font-medium text-white list-none flex justify-between gap-4">
                      {item.q}
                      <span className="text-[#FF6B4A] text-lg leading-none group-open:rotate-45 transition-transform">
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
