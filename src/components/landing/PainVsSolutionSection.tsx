import { motion } from "framer-motion";
import { XCircle, CheckCircle2, FileX, Smartphone, HelpCircle, Video, EyeOff, CalendarCheck, Clock, CreditCard } from "lucide-react";

export function PainVsSolutionSection() {
  const comparisons = [
    {
      painTitle: "Treino em PDF ou no WhatsApp",
      painDesc: "O aluno perde a ficha na conversa, não acha o arquivo e pede de novo no meio do treino.",
      painIcon: FileX,
      solutionTitle: "App próprio com ficha organizada",
      solutionDesc: "Treinos A, B e C sempre na palma da mão, salvos e fáceis de abrir em qualquer aparelho.",
      solutionIcon: Smartphone,
    },
    {
      painTitle: "Aluno sem saber executar o movimento",
      painDesc: "Você recebe áudio perguntando qual é a máquina ou o aluno faz errado e corre risco de lesão.",
      painIcon: HelpCircle,
      solutionTitle: "Vídeo de execução em cada exercício",
      solutionDesc: "O aluno clica e assiste à demonstração em alta definição na hora da execução.",
      solutionIcon: Video,
    },
    {
      painTitle: "Você não sabe quem faltou na semana",
      painDesc: "Descobre que o aluno sumiu apenas quando ele cancela ou pede para trancar o plano.",
      painIcon: EyeOff,
      solutionTitle: "Calendário automático de frequência",
      solutionDesc: "Você vê em tempo real quem treinou e recebe alerta se o aluno passar mais de 3 dias sem ir.",
      solutionIcon: CalendarCheck,
    },
    {
      painTitle: "Cobrança na memória e atrasos",
      painDesc: "Anotações no caderno, constrangimento para cobrar e mensalidades que acabam esquecidas.",
      painIcon: Clock,
      solutionTitle: "Controle financeiro simples",
      solutionDesc: "Datas de vencimento organizadas, status de pagamento e relatórios sem dor de cabeça.",
      solutionIcon: CreditCard,
    },
  ];

  return (
    <section id="dor-solucao" className="py-20 md:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A1A] border border-white/10 text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">
            Comparativo real
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight mb-4">
            A rotina antiga consome seu tempo.{" "}
            <span className="text-[#AAFF00]">O FitHub resolve.</span>
          </h2>
          <p className="text-zinc-400 text-base sm:text-lg">
            Compare o dia a dia de quem ainda usa PDF e planilhas com quem profissionalizou o atendimento.
          </p>
        </div>

        {/* 2-Column Comparison Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          
          {/* Column 1: Sem o FitHub (Old way) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl p-6 sm:p-8 bg-[#141414] border border-red-500/20 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3 pb-6 border-b border-white/10 mb-6">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
                  <XCircle className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold font-display text-zinc-200">Sem o FitHub</h3>
                  <p className="text-xs text-zinc-500">A rotina improvisada que desvaloriza seu trabalho</p>
                </div>
              </div>

              <div className="space-y-6">
                {comparisons.map((item, idx) => {
                  const Icon = item.painIcon;
                  return (
                    <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-[#1A1A1A]/50 border border-white/5">
                      <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-red-400" />
                      </div>
                      <div>
                        <h4 className="text-sm sm:text-base font-semibold text-zinc-300 mb-1">
                          {item.painTitle}
                        </h4>
                        <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
                          {item.painDesc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/5 text-xs text-zinc-500 text-center">
              Resultado: Mais tempo perdido no WhatsApp e risco de evasão de alunos.
            </div>
          </motion.div>

          {/* Column 2: Com o FitHub (New way - Neon highlighted) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl p-6 sm:p-8 bg-[#1A1A1A] border-2 border-[#AAFF00] shadow-[0_0_40px_rgba(170,255,0,0.15)] flex flex-col justify-between relative overflow-hidden"
          >
            {/* Subtle glow orb */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#AAFF00]/10 rounded-full blur-3xl pointer-events-none" />

            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#AAFF00]/20 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-[#AAFF00]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold font-display text-white">Com o FitHub</h3>
                    <p className="text-xs text-[#AAFF00]">Atendimento profissional de alto padrão</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-black bg-[#AAFF00] px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Recomendado
                </span>
              </div>

              <div className="space-y-6">
                {comparisons.map((item, idx) => {
                  const Icon = item.solutionIcon;
                  return (
                    <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-[#222222] border border-[#AAFF00]/20 hover:border-[#AAFF00]/40 transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-[#AAFF00]/20 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-[#AAFF00]" />
                      </div>
                      <div>
                        <h4 className="text-sm sm:text-base font-bold text-white mb-1">
                          {item.solutionTitle}
                        </h4>
                        <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                          {item.solutionDesc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/10 text-xs text-[#AAFF00] font-semibold text-center flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#AAFF00]" />
              <span>Resultado: Alunos retidos por mais tempo e seu serviço valorizado.</span>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
