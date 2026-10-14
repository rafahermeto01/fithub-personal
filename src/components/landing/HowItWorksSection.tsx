import { motion } from "framer-motion";
import { UserPlus, Send, Dumbbell, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { buildAuthUrl, trackConversionEvent } from "./utils";

export function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      title: "Crie sua conta",
      desc: "Cadastre-se em menos de 2 minutos. Sem necessidade de cadastrar cartão de crédito no plano Grátis.",
      icon: UserPlus,
    },
    {
      number: "02",
      title: "Convide seus alunos",
      desc: "Gere o link ou passe o código de acesso diretamente pelo WhatsApp para o aluno baixar o app.",
      icon: Send,
    },
    {
      number: "03",
      title: "Monte os treinos e acompanhe",
      desc: "Distribua treinos com vídeos explicativos, acompanhe frequência e evolução de carga em tempo real.",
      icon: Dumbbell,
    },
  ];

  return (
    <section id="como-funciona" className="py-20 md:py-28 relative bg-[#141414]/60 border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A1A] border border-white/10 text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">
            Simples e Rápido
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight mb-4">
            Como funciona na prática?
          </h2>
          <p className="text-zinc-400 text-base sm:text-lg">
            Em apenas 3 passos você transforma a gestão dos seus alunos e profissionaliza o seu atendimento.
          </p>
        </div>

        {/* 3 Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          
          {/* Connector Line for Desktop */}
          <div className="hidden md:block absolute top-1/2 left-[15%] right-[15%] h-[2px] bg-gradient-to-r from-transparent via-[#AAFF00]/30 to-transparent -translate-y-12 z-0" />

          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className="relative z-10 bg-[#1A1A1A] border border-white/10 hover:border-[#AAFF00]/40 rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-3xl font-black font-display text-[#AAFF00]/40 group-hover:text-[#AAFF00] transition-colors">
                      {step.number}
                    </span>
                    <div className="w-12 h-12 rounded-xl bg-[#222222] border border-white/5 flex items-center justify-center group-hover:border-[#AAFF00]/40 transition-colors">
                      <Icon className="w-5 h-5 text-[#AAFF00]" />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold font-display text-white mb-3">
                    {step.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                    {step.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center text-xs font-semibold text-zinc-500 group-hover:text-[#AAFF00] transition-colors">
                  <span>Passo {idx + 1} de 3</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom CTA within How it Works */}
        <div className="mt-12 text-center">
          <Link
            to={buildAuthUrl("free")}
            onClick={() => trackConversionEvent("CtaClick", { location: "how_it_works", plan: "free" })}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-black bg-[#AAFF00] hover:bg-[#b8ff1a] rounded-xl transition-all duration-200 hover:shadow-[0_0_20px_rgba(170,255,0,0.35)] cursor-pointer"
          >
            <span>Começar agora em 2 minutos</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
}
