import type { Metadata } from "next";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PassportContent } from "@/components/features/passport/PassportContent";

export const metadata: Metadata = {
  title: "Passaporte Gastronómico | LetterFood",
  description:
    "Colecciona carimbos das cidades onde provaste pratos, sobe de nível e desbloqueia conquistas.",
};

export default function PassportPage() {
  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <PassportContent />
        <Footer />
      </div>
    </MotionProvider>
  );
}
