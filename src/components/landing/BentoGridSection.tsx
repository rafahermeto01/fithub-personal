import { motion } from "framer-motion";
import { Video, Calendar, Sparkles, Timer, DollarSign, Users, Play, Check, Flame, ArrowUpRight } from "lucide-react";

export function BentoGridSection() {
  return (
    <section id="funcionalidades" className="py-20 md:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A1A] border border-white/10 text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">
            Recursos do App
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight mb-4">
            Tudo o que você precisa para gerenciar seus alunos{" "}
            <span className="text-[#AAFF00]">em alto nível</span>
          </h2>
          <p className="text-zinc-400 text-base sm:text-lg">
            Ferramentas pensadas na rotina real de um personal trainer de sucesso.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Card 1: Fichas com vídeo (Large card - spans 2 cols on lg) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2 rounded-2xl bg-[#1A1A1A] border border-white/10 hover:border-[#AAFF00]/40 p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group relative overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#AAFF00]/15 flex items-center justify-center">
                  <Video className="w-5 h-5 text-[#AAFF00]" />
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/5 text-zinc-300 border border-white/10">
                  Biblioteca Completa
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-display text-white mb-2">
                Fichas de Treino com Vídeo de Execução
              </h3>
              <p className="text-sm text-zinc-400 max-w-xl leading-relaxed mb-6">
                Organize rotinas A, B, C ou personalizadas. Cada exercício possui vídeo demonstrativo em alta definição, número de séries, repetições, carga e tempo de descanso.
              </p>
            </div>

            {/* Mini Mockup Visual */}
            <div className="rounded-xl bg-[#141414] border border-white/5 p-4 sm:p-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#AAFF00]" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Treino A · Peito & Tríceps</span>
                </div>
                <span className="text-[11px] text-[#AAFF00] font-semibold">4 exercícios</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-[#1E1E1E] border border-white/5 flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-lg bg-black flex items-center justify-center shrink-0 border border-white/10 overflow-hidden">
                    <Play className="w-4 h-4 text-[#AAFF00] fill-[#AAFF00]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Supino Reto</div>
                    <div className="text-[11px] text-zinc-400">4x 10-12 reps · 80kg</div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#1E1E1E] border border-white/5 flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-lg bg-black flex items-center justify-center shrink-0 border border-white/10 overflow-hidden">
                    <Play className="w-4 h-4 text-[#AAFF00] fill-[#AAFF00]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Tríceps Corda</div>
                    <div className="text-[11px] text-zinc-400">3x 12-15 reps · 25kg</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Card 2: Calendário de frequência (Large card - spans 1 col on lg, or vertical) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl bg-[#1A1A1A] border border-white/10 hover:border-[#AAFF00]/40 p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group relative overflow-hidden"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#AAFF00]/15 flex items-center justify-center mb-4">
                <Calendar className="w-5 h-5 text-[#AAFF00]" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-display text-white mb-2">
                Calendário de Frequência
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                Descubra quem está faltando antes de receber a mensagem de cancelamento. Veja os dias treinados e envie mensagens no momento certo.
              </p>
            </div>

            {/* Visual Calendar Component */}
            <div className="rounded-xl bg-[#141414] border border-white/5 p-4">
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-bold text-white">Outubro 2026</span>
                <span className="text-[#AAFF00] font-semibold text-[11px]">88% assiduidade</span>
              </div>
              
              <div className="grid grid-cols-7 gap-1.5 text-center text-[10px]">
                {["D","S","T","Q","Q","S","S"].map((d, i) => (
                  <span key={i} className="text-zinc-500 font-bold mb-1">{d}</span>
                ))}
                {[...Array(14)].map((_, i) => {
                  const isMissed = i === 10;
                  const isTrained = [1, 2, 4, 5, 8, 9, 11, 12].includes(i);
                  return (
                    <div
                      key={i}
                      className={`h-7 rounded flex items-center justify-center font-bold ${
                        isTrained
                          ? "bg-[#AAFF00]/20 text-[#AAFF00] border border-[#AAFF00]/30"
                          : isMissed
                          ? "bg-red-500/20 text-red-400 border border-red-500/30"
                          : "bg-white/5 text-zinc-600"
                      }`}
                    >
                      {i + 1}
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-[11px]">
                <span className="text-zinc-400">João Silva</span>
                <span className="text-red-400 font-bold">Faltou 3 dias</span>
              </div>
            </div>
          </motion.div>

          {/* Card 3: Treino inicial por IA a partir da anamnese (Badge "Novo") */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="rounded-2xl bg-[#1A1A1A] border border-white/10 hover:border-[#AAFF00]/40 p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group relative overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#AAFF00]/15 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-[#AAFF00]" />
                </div>
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#AAFF00] text-black uppercase tracking-wider">
                  Novo
                </span>
              </div>
              <h3 className="text-xl font-bold font-display text-white mb-2">
                Anamnese Digital com IA
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                O aluno responde a anamnese no app. A inteligência artificial analisa objetivos, limitações físicas e rotina, sugerindo a ficha inicial em segundos para você ajustar e aprovar.
              </p>
            </div>

            <div className="rounded-xl bg-[#141414] border border-white/5 p-4 space-y-2">
              <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#AAFF00]" />
                <span>Análise de dores articulares e histórico</span>
              </div>
              <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#AAFF00]" />
                <span>Sugestão de divisão de treino A/B/C</span>
              </div>
              <div className="text-[11px] text-[#AAFF00] font-semibold flex items-center gap-1.5 pt-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Economize 40 minutos em cada novo aluno</span>
              </div>
            </div>
          </motion.div>

          {/* Card 4: Cronômetro e Progresso */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-2xl bg-[#1A1A1A] border border-white/10 hover:border-[#AAFF00]/40 p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group relative overflow-hidden"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#AAFF00]/15 flex items-center justify-center mb-4">
                <Timer className="w-5 h-5 text-[#AAFF00]" />
              </div>
              <h3 className="text-xl font-bold font-display text-white mb-2">
                Cronômetro e Evolução de Carga
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                Cronômetro inteligente integrado para início e fim do treino, contagem regressiva de descanso e gráficos de progressão de carga para manter o aluno motivado.
              </p>
            </div>

            <div className="rounded-xl bg-[#141414] border border-white/5 p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Intervalo ativo</span>
                <div className="text-2xl font-black font-display text-[#AAFF00] tabular-nums">01:15</div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Sobrecarga</span>
                <div className="text-sm font-bold text-white flex items-center gap-1 justify-end">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>+15kg no mês</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Card 5: Financeiro dos Alunos */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="rounded-2xl bg-[#1A1A1A] border border-white/10 hover:border-[#AAFF00]/40 p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group relative overflow-hidden"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#AAFF00]/15 flex items-center justify-center mb-4">
                <DollarSign className="w-5 h-5 text-[#AAFF00]" />
              </div>
              <h3 className="text-xl font-bold font-display text-white mb-2">
                Controle Financeiro de Alunos
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                Mantenha suas mensalidades sob controle. Saiba exatamente quem já pagou, quem está perto do vencimento e o total recebido no mês.
              </p>
            </div>

            <div className="rounded-xl bg-[#141414] border border-white/5 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Total recebido</span>
                <span className="font-bold text-[#AAFF00]">R$ 4.800,00</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="w-[85%] h-full bg-[#AAFF00] rounded-full" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1">
                <span>17 pagantes</span>
                <span className="text-amber-400">3 pendentes</span>
              </div>
            </div>
          </motion.div>

          {/* Card 6: Comunidade dos Alunos (Gera Retenção) - Spans 2 on desktop or 1 on mobile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="md:col-span-2 lg:col-span-3 rounded-2xl bg-[#1A1A1A] border border-white/10 hover:border-[#AAFF00]/40 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group relative overflow-hidden"
          >
            <div className="max-w-xl">
              <div className="w-10 h-10 rounded-xl bg-[#AAFF00]/15 flex items-center justify-center mb-4">
                <Users className="w-5 h-5 text-[#AAFF00]" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-display text-white mb-2">
                Aba Comunidade: Seus Alunos Competindo Entre Si
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Estilo GymRats: os alunos postam fotos dos treinos, comemoram sequências e competem no ranking do seu time. A interação entre eles cria senso de pertencimento e derruba a taxa de cancelamento.
              </p>
            </div>

            <div className="w-full md:w-auto shrink-0 flex items-center gap-3 bg-[#141414] border border-white/5 rounded-xl p-4">
              <div className="flex -space-x-3 overflow-hidden">
                {["L", "R", "C", "M"].map((letter, i) => (
                  <div
                    key={i}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full ring-2 ring-[#1A1A1A] bg-[#2A2A2A] text-xs font-bold text-[#AAFF00]"
                  >
                    {letter}
                  </div>
                ))}
              </div>
              <div>
                <div className="text-xs font-bold text-white">Ranking de Frequência</div>
                <div className="text-[11px] text-[#AAFF00] font-semibold">12 treinos postados hoje</div>
              </div>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
