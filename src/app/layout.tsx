import type { Metadata } from "next";
import { Poppins, Lato } from "next/font/google";
import { LetterFoodProvider } from "@/context/LetterFoodContext";
import { ToastProvider } from "@/context/ToastContext";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LetterFood | A Rede Social de Pratos e Gastronomia",
  description:
    "Descobre, avalia e partilha os melhores pratos com amigos e pela comunidade gastronómica.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt"
      data-scroll-behavior="smooth"
      className={`${poppins.variable} ${lato.variable} h-full antialiased font-sans`}
    >
      <body className="min-h-full flex flex-col bg-[#2F2E33] text-white selection:bg-[#FF6B4A] selection:text-white">
        <LetterFoodProvider>
          <ToastProvider>{children}</ToastProvider>
        </LetterFoodProvider>
      </body>
    </html>
  );
}
