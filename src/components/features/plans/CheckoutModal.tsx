"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  CreditCard,
  FileText,
  Loader2,
  Lock,
  Smartphone,
  X,
  XCircle,
  Landmark,
} from "lucide-react";
import { useLetterFood } from "@/context/LetterFoodContext";
import { isValidPortugueseNif, PT_POSTAL_CODE_REGEX } from "@/lib/validation";
import {
  CHECKOUT_STEPS,
  PRO_PRICES,
  checkoutService,
  formatEuro,
  isCheckoutMocked,
  splitVat,
  type BillingCycle,
  type CheckoutResult,
  type CheckoutStepId,
  type CheckoutStepStatus,
  type PaymentMethod,
} from "@/services/checkout";

const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Indica o nome para a fatura."),
  email: z.string().trim().email("Email inválido."),
  vat: z.string().trim().refine(isValidPortugueseNif, "NIF português inválido."),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^(\+351\s?)?[239]\d{8}$/.test(v), "Telefone português inválido."),
  address: z.string().trim().min(3, "Indica a morada."),
  zipCode: z.string().trim().regex(PT_POSTAL_CODE_REGEX, "Formato 0000-000."),
  city: z.string().trim().min(2, "Indica a localidade."),
  paymentMethod: z.enum(["multibanco", "mbway", "card"]),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; icon: typeof CreditCard }[] = [
  { value: "mbway", label: "MB WAY", icon: Smartphone },
  { value: "multibanco", label: "Multibanco", icon: Landmark },
  { value: "card", label: "Cartão", icon: CreditCard },
];

const inputClass =
  "w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF6B4A]";

const initialSteps = (): Record<CheckoutStepId, CheckoutStepStatus> =>
  Object.fromEntries(CHECKOUT_STEPS.map((s) => [s.id, "pending"])) as Record<
    CheckoutStepId,
    CheckoutStepStatus
  >;

function StepIcon({ status }: { status: CheckoutStepStatus }) {
  if (status === "running") return <Loader2 className="w-4 h-4 text-[#FF6B4A] animate-spin" />;
  if (status === "done") return <CheckCircle2 className="w-4 h-4 text-[#00E054]" />;
  if (status === "error") return <XCircle className="w-4 h-4 text-red-400" />;
  return <Circle className="w-4 h-4 text-zinc-600" />;
}

function Field({
  label,
  error,
  children,
  className = "",
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs font-medium text-zinc-300 mb-1">{label}</span>
      {children}
      {error && <span className="block text-xs text-red-400 mt-1">{error}</span>}
    </label>
  );
}

interface CheckoutModalProps {
  open: boolean;
  billingCycle: BillingCycle;
  onClose: () => void;
}

export function CheckoutModal({ open, billingCycle, onClose }: CheckoutModalProps) {
  const { user, completeSubscription } = useLetterFood();
  const [steps, setSteps] = useState(initialSteps);
  const [phase, setPhase] = useState<"form" | "processing" | "done" | "error">("form");
  const [result, setResult] = useState<CheckoutResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const price = PRO_PRICES[billingCycle];
  const { net, vat } = splitVat(price);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { name: user?.name ?? "", email: user?.email ?? "", paymentMethod: "mbway" },
  });
  const paymentMethod = useWatch({ control, name: "paymentMethod" });

  const handleClose = () => {
    if (phase === "processing") return; // don't interrupt an ongoing purchase
    setPhase("form");
    setSteps(initialSteps());
    setResult(null);
    setErrorMessage(null);
    onClose();
  };

  const onSubmit = async ({ paymentMethod: method, ...customer }: CheckoutFormValues) => {
    setPhase("processing");
    setSteps(initialSteps());
    setErrorMessage(null);
    try {
      const purchase = await checkoutService.purchaseSubscription(
        { plan: "pro", billingCycle, paymentMethod: method, customer },
        (step, status) => setSteps((prev) => ({ ...prev, [step]: status })),
      );
      completeSubscription({
        orderId: purchase.orderId,
        plan: "pro",
        purchasedAt: new Date().toISOString(),
        sapBusinessPartnerId: purchase.sapBusinessPartnerId,
        moloniDocumentId: purchase.moloniDocumentId,
        invoicePdfUrl: purchase.invoicePdfUrl,
      });
      setResult(purchase);
      setPhase("done");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Não foi possível concluir a compra.");
      setPhase("error");
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#1D1D1D] border border-white/15 rounded-2xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FF6B4A]">
                  Checkout seguro
                </span>
                <h2 id="checkout-title" className="text-xl font-bold text-white mt-0.5">
                  LetterFood Pro · {billingCycle === "yearly" ? "Anual" : "Mensal"}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={phase === "processing"}
                aria-label="Fechar checkout"
                className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer disabled:opacity-40"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {phase === "form" ? (
              <form onSubmit={handleSubmit(onSubmit)} className="pt-5 space-y-5" noValidate>
                <fieldset className="space-y-4">
                  <legend className="text-sm font-semibold text-white mb-1">
                    Dados de faturação
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Nome *" error={errors.name?.message}>
                      <input {...register("name")} autoComplete="name" className={inputClass} />
                    </Field>
                    <Field label="Email *" error={errors.email?.message}>
                      <input
                        type="email"
                        {...register("email")}
                        autoComplete="email"
                        className={inputClass}
                      />
                    </Field>
                    <Field label="NIF *" error={errors.vat?.message}>
                      <input
                        {...register("vat")}
                        inputMode="numeric"
                        placeholder="123456789"
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Telefone (opcional)" error={errors.phone?.message}>
                      <input
                        type="tel"
                        {...register("phone")}
                        placeholder="912345678"
                        className={inputClass}
                      />
                    </Field>
                    <Field
                      label="Morada *"
                      error={errors.address?.message}
                      className="sm:col-span-2"
                    >
                      <input
                        {...register("address")}
                        autoComplete="street-address"
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Código postal *" error={errors.zipCode?.message}>
                      <input
                        {...register("zipCode")}
                        autoComplete="postal-code"
                        placeholder="4700-001"
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Localidade *" error={errors.city?.message}>
                      <input
                        {...register("city")}
                        autoComplete="address-level2"
                        className={inputClass}
                      />
                    </Field>
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-sm font-semibold text-white mb-2">
                    Método de pagamento
                  </legend>
                  <div className="grid grid-cols-3 gap-2">
                    {PAYMENT_OPTIONS.map(({ value, label, icon: Icon }) => (
                      <label
                        key={value}
                        className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                          paymentMethod === value
                            ? "border-[#FF6B4A] bg-[#FF6B4A]/10 text-white"
                            : "border-white/10 bg-black/30 text-zinc-300 hover:border-white/30"
                        }`}
                      >
                        <input
                          type="radio"
                          value={value}
                          {...register("paymentMethod")}
                          className="sr-only"
                        />
                        <Icon className="w-5 h-5" />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="rounded-xl bg-black/40 border border-white/10 p-4 text-sm space-y-1.5">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span>{formatEuro(net)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>IVA (23%)</span>
                    <span>{formatEuro(vat)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-white pt-1.5 border-t border-white/10">
                    <span>Total</span>
                    <span>{formatEuro(price)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  Pagar {formatEuro(price)}
                </button>
                <p className="text-[11px] text-zinc-500 text-center">
                  É emitida uma fatura-recibo com o teu NIF.
                  {isCheckoutMocked && " Modo de simulação: não é feito nenhum pagamento real."}
                </p>
              </form>
            ) : (
              <div className="pt-5 space-y-5">
                <ol className="space-y-2.5" aria-label="Progresso da compra">
                  {CHECKOUT_STEPS.map((step) => (
                    <li key={step.id} className="flex items-center gap-3 text-sm text-zinc-200">
                      <StepIcon status={steps[step.id]} />
                      {step.label}
                    </li>
                  ))}
                </ol>

                {phase === "done" && result && (
                  <div className="text-center space-y-4 pt-2">
                    <CheckCircle2 className="w-12 h-12 text-[#00E054] mx-auto" />
                    <h3 className="text-xl font-bold text-white">Bem-vindo ao LetterFood Pro!</h3>
                    <dl className="bg-black/40 border border-white/10 rounded-xl p-4 text-left text-sm grid grid-cols-2 gap-y-2 text-zinc-300">
                      <dt>Encomenda</dt>
                      <dd className="text-white font-medium text-right">{result.orderId}</dd>
                      <dt>Cliente SAP</dt>
                      <dd className="text-white font-medium text-right">
                        {result.sapBusinessPartnerId}
                      </dd>
                      <dt>Fatura Moloni</dt>
                      <dd className="text-white font-medium text-right">
                        Nº {result.moloniDocumentId}
                      </dd>
                      <dt>Total pago</dt>
                      <dd className="text-white font-medium text-right">
                        {formatEuro(result.amount)}
                      </dd>
                    </dl>
                    <div className="flex flex-wrap justify-center gap-2">
                      {result.invoicePdfUrl && !isCheckoutMocked && (
                        <a
                          href={result.invoicePdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-5 py-2.5 rounded-full bg-white/10 text-white text-sm font-semibold flex items-center gap-2 hover:bg-white/20"
                        >
                          <FileText className="w-4 h-4" /> Ver fatura (PDF)
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={handleClose}
                        className="px-6 py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold cursor-pointer"
                      >
                        Concluir
                      </button>
                    </div>
                  </div>
                )}

                {phase === "error" && (
                  <div className="text-center space-y-3 pt-2">
                    <p role="alert" className="text-sm text-red-400">
                      {errorMessage}
                    </p>
                    <button
                      type="button"
                      onClick={() => setPhase("form")}
                      className="px-6 py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold cursor-pointer"
                    >
                      Tentar novamente
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
