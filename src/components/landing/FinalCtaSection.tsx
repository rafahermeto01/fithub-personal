import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { buildAuthUrl, trackConversionEvent } from "./utils";

export function FinalCtaSection() {
  const handleCtaClick = () => {
    trackConversionEvent("CtaClick", { location: "final_cta_banner", plan: "free" });
  };

  return (
    <section className="py-16 md:py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Big Neon Green Banner Block */}
        <div className="rounded-3xl bg-[#AAFF00] p-8 sm:p-12 md:p-16 text-center relative overflow-hidden shadow-[0_0_60px_rgba(170,255,0,0.35)]">
          {/* Subtle geometric circles */}
          <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full border-4 border-black/10 pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full border-4 border-black/10 pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto">
            {/* Small eyebrow chip */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/10 text-black text-xs font-bold uppercase tracking-wider mb-6">
              <Zap className="w-3.5 h-3.5 fill-black" />
              <span>Modernize seu atendimento hoje</span>
            </div>

            {/* Headline */}
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black font-display text-[#0F0F0F] tracking-tight leading-tight mb-4">
              Pare de mandar treino por PDF.
            </h2>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg lg:text-xl text-black/80 font-medium max-w-xl mx-auto mb-8 leading-relaxed">
              Dê aos seus alunos um aplicativo completo com vídeos, cronômetro e frequência. Comece grátis agora mesmo.
            </p>

            {/* CTA Button (Black on Neon Green) */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to={buildAuthUrl("free")}
                onClick={handleCtaClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 text-base sm:text-lg font-bold text-white bg-[#0F0F0F] hover:bg-black rounded-xl transition-all duration-200 shadow-xl hover:scale-[1.02] active:scale-[0.99] cursor-pointer focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
              >
                <span>Criar minha conta grátis</span>
                <ArrowRight className="w-5 h-5 text-[#AAFF00]" />
              </Link>
            </div>

            {/* Trust assurance */}
            <div className="mt-6 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-black/70">
              <ShieldCheck className="w-4 h-4 text-black" />
              <span>Sem cartão de crédito · Pronto em 2 minutos · Cancele quando quiser</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
