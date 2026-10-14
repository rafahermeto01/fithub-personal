import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Check, ArrowRight, Sparkles, Shield, Zap } from "lucide-react";
import { buildAuthUrl, trackConversionEvent } from "./utils";

export function PricingSection() {
  const handleFreeCta = () => {
    trackConversionEvent("SelectPlan", { plan: "free", price: 0 });
  };

  const handleProCta = () => {
    trackConversionEvent("SelectPlan", { plan: "pro", price: 40 });
  };

  const freeFeatures = [
    "1 aluno ativo completo",
    "Fichas de treino com vídeos em 4K",
    "Cronômetro de treino e descanso",
    "Calendário de frequência e assiduidade",
    "Anamnese digital com treino inicial por IA",
    "Controle financeiro do aluno",
    "Acesso completo ao app do aluno",
  ];

  const proFeatures = [
    "Até 20 alunos ativos",
    "Tudo o que está incluído no plano Grátis",
    "Anamneses digitais com IA ilimitadas",
    "Alertas inteligentes de evasão e sumiço",
    "Aba Comunidade com ranking estilo GymRats",
    "Relatórios completos de evolução e carga",
    "Suporte prioritário direto via WhatsApp",
  ];

  return (
    <section id="precos" className="py-20 md:py-28 relative">
      {/* Background radial glow behind pricing */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#AAFF00]/10 rounded-full blur-[150px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A1A] border border-white/10 text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">
            Planos e Valores
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight mb-4">
            Comece grátis. Evolua quando quiser.
          </h2>
          <p className="text-zinc-400 text-base sm:text-lg">
            Sem pegadinhas, sem contratos de longo prazo e sem cartão de crédito para testar.
          </p>
        </div>

        {/* Pricing Cards Grid (On mobile: Pro card rendered first or displayed with strong priority) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
          
          {/* Card 1: Plano Pro (Ordered first on mobile via CSS order-first md:order-last or visually highlighted) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="order-1 md:order-2 rounded-2xl bg-[#1A1A1A] border-2 border-[#AAFF00] p-6 sm:p-8 flex flex-col justify-between relative shadow-[0_0_40px_rgba(170,255,0,0.18)]"
          >
            {/* Badges Header */}
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#AAFF00] text-black text-xs font-extrabold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5 fill-black" />
                Oferta de lançamento
              </span>
              <span className="text-xs text-[#AAFF00] font-bold">
                Mais escolhido
              </span>
            </div>

            <div>
              <div className="mb-4">
                <h3 className="text-2xl font-bold font-display text-white">Plano Pro</h3>
                <p className="text-xs text-zinc-400 mt-1">Para o personal que quer escalar sua carteira de alunos</p>
              </div>

              {/* Price display */}
              <div className="mb-4 pb-6 border-b border-white/10">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-sm sm:text-base text-zinc-500 line-through">De R$ 69,90</span>
                  <span className="text-4xl sm:text-5xl font-black font-display text-white tracking-tight">
                    R$ 40
                  </span>
                  <span className="text-sm text-zinc-400">/mês</span>
                </div>
                <div className="text-xs text-[#AAFF00] font-semibold">
                  Garantido nos 3 primeiros meses (depois R$ 69,90/mês)
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-zinc-300 bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
                  <Zap className="w-3.5 h-3.5 text-[#AAFF00]" />
                  <span>Menos de R$2 por aluno por mês</span>
                </div>
              </div>

              {/* Capacity Chip */}
              <div className="mb-6 p-2.5 rounded-lg bg-[#AAFF00]/10 border border-[#AAFF00]/20 text-xs font-bold text-[#AAFF00] text-center">
                Até 20 alunos ativos inclusos
              </div>

              {/* Features list */}
              <div className="space-y-3 mb-8">
                {proFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-200">
                    <Check className="w-4 h-4 text-[#AAFF00] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Pro */}
            <div>
              <Link
                to={buildAuthUrl("pro")}
                onClick={handleProCta}
                className="w-full flex items-center justify-center gap-2 py-4 px-6 text-sm sm:text-base font-bold text-black bg-[#AAFF00] hover:bg-[#b8ff1a] rounded-xl transition-all duration-200 hover:shadow-[0_0_30px_rgba(170,255,0,0.4)] active:scale-[0.99] cursor-pointer focus-visible:ring-2 focus-visible:ring-[#AAFF00] focus-visible:outline-none"
              >
                <span>Quero o Pro por R$40</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <p className="text-[11px] text-zinc-500 text-center mt-3">
                Cancele quando quiser, sem fidelidade nem taxa.
              </p>
            </div>
          </motion.div>

          {/* Card 2: Plano Grátis */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="order-2 md:order-1 rounded-2xl bg-[#141414] border border-white/10 hover:border-white/20 p-6 sm:p-8 flex flex-col justify-between relative transition-all duration-200"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/5 text-zinc-400 border border-white/10">
                  Para Começar
                </span>
                <span className="text-xs text-zinc-500">Sem validade</span>
              </div>

              <div className="mb-4">
                <h3 className="text-2xl font-bold font-display text-white">Plano Grátis</h3>
                <p className="text-xs text-zinc-400 mt-1">Conheça o sistema com seu primeiro aluno na prática</p>
              </div>

              {/* Price display */}
              <div className="mb-4 pb-6 border-b border-white/10">
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl sm:text-5xl font-black font-display text-white tracking-tight">
                    R$ 0
                  </span>
                  <span className="text-sm text-zinc-400">/para sempre</span>
                </div>
                <div className="text-xs text-zinc-400">
                  Todas as funcionalidades principais liberadas
                </div>
              </div>

              {/* Capacity Chip */}
              <div className="mb-6 p-2.5 rounded-lg bg-white/5 border border-white/5 text-xs font-semibold text-zinc-300 text-center">
                1 aluno ativo incluso
              </div>

              {/* Features list */}
              <div className="space-y-3 mb-8">
                {freeFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300">
                    <Check className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Free */}
            <div>
              <Link
                to={buildAuthUrl("free")}
                onClick={handleFreeCta}
                className="w-full flex items-center justify-center gap-2 py-4 px-6 text-sm sm:text-base font-semibold text-white bg-[#222222] hover:bg-[#2c2c2c] border border-white/10 hover:border-white/25 rounded-xl transition-all duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none"
              >
                <span>Começar grátis</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <p className="text-[11px] text-zinc-500 text-center mt-3">
                Sem cartão de crédito necessário.
              </p>
            </div>
          </motion.div>

        </div>

        {/* Footer info below pricing */}
        <div className="mt-12 text-center max-w-xl mx-auto">
          <p className="text-sm text-zinc-400 flex items-center justify-center gap-2">
            <Shield className="w-4 h-4 text-[#AAFF00]" />
            <span>Comece no Grátis e faça upgrade quando quiser.</span>
          </p>
        </div>

      </div>
    </section>
  );
}
