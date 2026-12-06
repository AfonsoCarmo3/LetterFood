"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2, LogIn, UserPlus } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Reveal } from "@/components/motion/Reveal";
import { useLetterFood } from "@/context/LetterFoodContext";
import { authService, DEMO_ACCOUNTS } from "@/services/auth";
import { useToast } from "@/context/ToastContext";

type Mode = "login" | "register";

const loginSchema = z.object({
  email: z.string().trim().email("Indica um email válido."),
  password: z.string().min(1, "Indica a palavra-passe."),
});

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Indica o teu nome."),
    email: z.string().trim().email("Indica um email válido."),
    password: z.string().min(8, "A palavra-passe precisa de pelo menos 8 caracteres."),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((v) => v, "Tens de aceitar os termos para criar conta."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "As palavras-passe não coincidem.",
  });

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

const inputClass =
  "w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF6B4A]";

/** Only allow internal redirects ("/planos"), never external URLs. */
function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/perfil";
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-red-400 mt-1">{message}</p> : null;
}

function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`${inputClass} pr-11`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Esconder palavra-passe" : "Mostrar palavra-passe"}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

function LoginForm({ onDone }: { onDone: () => void }) {
  const { signIn } = useLetterFood();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async ({ email, password }: LoginValues) => {
    setServerError(null);
    try {
      signIn(await authService.signIn(email, password));
      onDone();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Não foi possível iniciar sessão.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <label htmlFor="login-email" className="block text-xs font-medium text-zinc-300 mb-1">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="nome@email.pt"
          {...register("email")}
          className={inputClass}
        />
        <FieldError message={errors.email?.message} />
      </div>

      <div>
        <label htmlFor="login-password" className="block text-xs font-medium text-zinc-300 mb-1">
          Palavra-passe
        </label>
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          {...register("password")}
        />
        <FieldError message={errors.password?.message} />
      </div>

      {serverError && (
        <p role="alert" className="text-sm text-red-400 bg-red-500/10 rounded-xl px-3 py-2">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <LogIn className="w-4 h-4" />
        )}
        Iniciar sessão
      </button>

      <div className="rounded-xl border border-white/10 bg-black/20 p-3">
        <p className="text-xs text-zinc-400 mb-2 text-center">Contas de demonstração</p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setValue("email", account.email);
                setValue("password", account.password);
              }}
              className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-200 cursor-pointer"
            >
              {account.plan === "pro" ? "Conta Pro" : "Conta Gratuita"}
              <span className="block text-[10px] text-zinc-500 truncate">{account.email}</span>
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}

function RegisterForm({ onDone }: { onDone: () => void }) {
  const { signIn } = useLetterFood();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { acceptTerms: false },
  });

  const onSubmit = async ({ name, email, password }: RegisterValues) => {
    setServerError(null);
    try {
      signIn(await authService.signUp(name, email, password));
      onDone();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Não foi possível criar a conta.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <label htmlFor="register-name" className="block text-xs font-medium text-zinc-300 mb-1">
          Nome
        </label>
        <input
          id="register-name"
          type="text"
          autoComplete="name"
          {...register("name")}
          className={inputClass}
        />
        <FieldError message={errors.name?.message} />
      </div>

      <div>
        <label htmlFor="register-email" className="block text-xs font-medium text-zinc-300 mb-1">
          Email
        </label>
        <input
          id="register-email"
          type="email"
          autoComplete="email"
          placeholder="nome@email.pt"
          {...register("email")}
          className={inputClass}
        />
        <FieldError message={errors.email?.message} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="register-password"
            className="block text-xs font-medium text-zinc-300 mb-1"
          >
            Palavra-passe
          </label>
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            {...register("password")}
          />
          <FieldError message={errors.password?.message} />
        </div>
        <div>
          <label
            htmlFor="register-confirm"
            className="block text-xs font-medium text-zinc-300 mb-1"
          >
            Confirmar
          </label>
          <PasswordInput
            id="register-confirm"
            autoComplete="new-password"
            {...register("confirmPassword")}
          />
          <FieldError message={errors.confirmPassword?.message} />
        </div>
      </div>

      <div>
        <label className="flex items-start gap-2 text-xs text-zinc-300 cursor-pointer">
          <input type="checkbox" {...register("acceptTerms")} className="mt-0.5 accent-[#FF6B4A]" />
          Aceito os termos de utilização e a política de privacidade do LetterFood.
        </label>
        <FieldError message={errors.acceptTerms?.message} />
      </div>

      {serverError && (
        <p role="alert" className="text-sm text-red-400 bg-red-500/10 rounded-xl px-3 py-2">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <UserPlus className="w-4 h-4" />
        )}
        Criar conta
      </button>
    </form>
  );
}

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const [mode, setMode] = useState<Mode>(
    searchParams.get("modo") === "registo" ? "register" : "login",
  );

  const { showToast } = useToast();
  const handleDone = () => {
    showToast(mode === "login" ? "Sessão iniciada." : "Conta criada. Bem-vindo!");
    router.push(next);
  };

  return (
    <main className="flex-1 flex items-center justify-center py-12 px-4">
      <Reveal className="w-full max-w-md">
        <div className="bg-[#242328] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold text-white text-center">
            {mode === "login" ? "Bem-vindo de volta" : "Junta-te ao LetterFood"}
          </h1>
          <p className="text-sm text-zinc-400 text-center mt-1.5 mb-6">
            {mode === "login"
              ? "Inicia sessão para guardar pratos, escrever reviews e subscrever o Pro."
              : "Cria a tua conta e começa a registar o que comes."}
          </p>

          <div
            role="tablist"
            aria-label="Tipo de acesso"
            className="grid grid-cols-2 gap-1 p-1 mb-6 rounded-full bg-black/40 border border-white/10"
          >
            {(
              [
                ["login", "Iniciar sessão"],
                ["register", "Criar conta"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                onClick={() => setMode(value)}
                className={`py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  mode === value ? "bg-[#FF6B4A] text-white" : "text-zinc-300 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === "login" ? (
            <LoginForm onDone={handleDone} />
          ) : (
            <RegisterForm onDone={handleDone} />
          )}

          <p className="text-xs text-zinc-500 text-center mt-6">
            <Link href="/" className="hover:text-white underline underline-offset-4">
              Continuar sem sessão
            </Link>
          </p>
        </div>
      </Reveal>
    </main>
  );
}

export default function SignInPage() {
  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <Suspense fallback={<div className="flex-1" />}>
          <SignInContent />
        </Suspense>
        <Footer />
      </div>
    </MotionProvider>
  );
}
