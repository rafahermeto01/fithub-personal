import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { buildAuthUrl, trackConversionEvent } from "./utils";

export function FloatingMobileCta() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show when user scrolls beyond hero (around 450px)
      setIsVisible(window.scrollY > 450);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleClick = () => {
    trackConversionEvent("CtaClick", { location: "floating_mobile_bottom", plan: "free" });
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 p-3 sm:p-4 bg-[#0F0F0F]/95 backdrop-blur-lg border-t border-white/10 md:hidden animate-in slide-in-from-bottom duration-300 pb-safe">
      <div className="flex items-center gap-3">
        <div className="hidden min-[360px]:flex flex-col">
          <span className="text-[10px] uppercase font-bold text-[#AAFF00] tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 fill-[#AAFF00]" />
            Sem cartão
          </span>
          <span className="text-xs font-semibold text-white">Plano Grátis</span>
        </div>

        <Link
          to={buildAuthUrl("free")}
          onClick={handleClick}
          className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-bold text-black bg-[#AAFF00] hover:bg-[#b8ff1a] rounded-xl transition-all shadow-[0_0_20px_rgba(170,255,0,0.4)] active:scale-95 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#AAFF00]"
        >
          <span>Começar grátis agora</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
