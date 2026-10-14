import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, CheckCircle2, AlertTriangle, TrendingUp, ShieldCheck, Clock } from "lucide-react";
import { buildAuthUrl, trackConversionEvent } from "./utils";

export function HeroSection() {
  const handlePrimaryClick = () => {
    trackConversionEvent("CtaClick", { location: "hero_primary", plan: "free" });
  };

  const handlePricingScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const elem = document.getElementById("precos");
    if (elem) {
      elem.scrollIntoView({ behavior: "smooth" });
    }
    trackConversionEvent("CtaClick", { location: "hero_secondary", action: "scroll_pricing" });
  };

  return (
    <section id="top" className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] md:w-[700px] md:h-[700px] bg-[#AAFF00]/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-[#AAFF00]/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Copy & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            {/* Launch Offer Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A1A1A] border border-[#AAFF00]/30 shadow-[0_0_15px_rgba(170,255,0,0.15)] mb-6 text-xs sm:text-sm font-semibold text-zinc-200">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#AAFF00] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#AAFF00]"></span>
              </span>
              <Sparkles className="w-3.5 h-3.5 text-[#AAFF00]" />
              <span>Oferta de lançamento: Pro por R$40</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight font-display text-white leading-[1.1] mb-6">
              Seus alunos, treinos e resultados em{" "}
              <span className="text-[#AAFF00] relative inline-block">
                um só app.
                <span className="absolute left-0 bottom-1 w-full h-[3px] bg-[#AAFF00]/30 rounded-full" />
              </span>
            </h1>

            {/* Subheadline */}
            <p className="text-base sm:text-lg lg:text-xl text-zinc-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed mb-8">
              Monte fichas com vídeo, acompanhe a frequência e veja quem está sumindo antes de perder o aluno. Comece grátis.
            </p>

            {/* 2 CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-6">
              <Link
                to={buildAuthUrl("free")}
                onClick={handlePrimaryClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 text-base font-bold text-black bg-[#AAFF00] hover:bg-[#b5ff1f] rounded-xl transition-all duration-200 hover:shadow-[0_0_25px_rgba(170,255,0,0.45)] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#AAFF00] focus-visible:outline-none"
              >
                <span>Começar grátis</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#precos"
                onClick={handlePricingScroll}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 text-base font-semibold text-white bg-[#1A1A1A] hover:bg-[#242424] border border-white/10 hover:border-white/20 rounded-xl transition-all duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none"
              >
                Ver planos
              </a>
            </div>

            {/* Microcopy */}
            <div className="flex items-center justify-center lg:justify-start gap-4 text-xs sm:text-sm text-zinc-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#AAFF00]" />
                <span>Sem cartão de crédito</span>
              </div>
              <span className="text-zinc-600 font-bold">·</span>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#AAFF00]" />
                <span>Pronto em 2 minutos</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Phone Mockup with floating animated cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            className="lg:col-span-5 relative flex justify-center items-center mt-6 lg:mt-0"
          >
            {/* Phone Container */}
            <div className="relative w-full max-w-[320px] sm:max-w-[340px] aspect-[9/18.5] rounded-[42px] p-2 bg-[#1A1A1A] border-2 border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
              <div className="w-full h-full rounded-[34px] overflow-hidden bg-[#0A0A0A] relative border border-white/5">
                <img
                  src="/landing/workout-screen.svg"
                  alt="Tela de treino do FitHub"
                  className="w-full h-full object-cover object-top"
                  loading="eager"
                  width={340}
                  height={700}
                />
              </div>

              {/* Floating Card 1: Treino A concluído (Top Left) */}
              <motion.div
                initial={{ opacity: 0, x: -20, y: -10 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.35,
                }}
                className="absolute -top-3 -left-4 sm:-left-10 z-20 bg-[#1A1A1A]/95 backdrop-blur-md border border-[#AAFF00]/40 rounded-xl p-3 shadow-[0_10px_30px_rgba(0,0,0,0.6)] flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-[#AAFF00]/15 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-[#AAFF00]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Treino A concluído</div>
                  <div className="text-[11px] text-zinc-400">Rodrigo Silva · há 10 min</div>
                </div>
              </motion.div>

              {/* Floating Card 2: João não treina há 3 dias (Right Center) */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.55,
                }}
                className="absolute top-1/2 -right-4 sm:-right-12 -translate-y-1/2 z-20 bg-[#1A1A1A]/95 backdrop-blur-md border border-amber-500/40 rounded-xl p-3 shadow-[0_10px_30px_rgba(0,0,0,0.6)] flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-amber-500/15 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">João não treina há 3 dias</div>
                  <div className="text-[11px] text-amber-300/80">Alerta de desistência</div>
                </div>
              </motion.div>

              {/* Floating Card 3: +12% de carga (Bottom Left) */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.75,
                }}
                className="absolute -bottom-4 -left-4 sm:-left-8 z-20 bg-[#1A1A1A]/95 backdrop-blur-md border border-[#AAFF00]/40 rounded-xl p-3 shadow-[0_10px_30px_rgba(0,0,0,0.6)] flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-[#AAFF00]/15 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5 text-[#AAFF00]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#AAFF00]">+12% de carga</div>
                  <div className="text-[11px] text-zinc-300">Progresso no Supino Reto</div>
                </div>
              </motion.div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
