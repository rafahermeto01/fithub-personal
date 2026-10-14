import { motion } from "framer-motion";
import { Smartphone, CheckCircle, Sparkles, Trophy, Award, HeartHandshake, Star } from "lucide-react";

export function StudentAppSection() {
  const highlights = [
    {
      title: "Visual profissional e exclusivo",
      desc: "Seu aluno não abre um PDF genérico. Ele abre um aplicativo moderno com o nome do personal e foto de perfil.",
      icon: Smartphone,
    },
    {
      title: "Vídeos em cada exercício",
      desc: "Autonomia total na execução com vídeos demonstrativos em alta definição direto na tela do treino.",
      icon: Award,
    },
    {
      title: "Cronômetro e intervalo automático",
      desc: "O aluno não fica no celular olhando redes sociais. O app avisa a hora exata de iniciar a próxima série.",
      icon: Trophy,
    },
    {
      title: "Fidelização e percepção de valor",
      desc: "Alunos percebem um serviço premium e aceitam pagar mensalidades maiores pela experiência completa.",
      icon: HeartHandshake,
    },
  ];

  return (
    <section id="app-aluno" className="py-20 md:py-28 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-0 w-80 h-80 bg-[#AAFF00]/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Copy & Highlights */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A1A] border border-white/10 text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#AAFF00]" />
              <span>Experiência do Aluno</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight leading-tight mb-6">
              Seu aluno recebe um app de verdade.{" "}
              <span className="text-[#AAFF00]">Isso valoriza o seu serviço.</span>
            </h2>

            <p className="text-zinc-300 text-base sm:text-lg leading-relaxed mb-8">
              Quando você entrega um PDF, você parece amador. Quando entrega um aplicativo interativo com cronômetro, vídeos e comunidade, você se posiciona no topo do mercado.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {highlights.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="p-4 rounded-xl bg-[#1A1A1A] border border-white/5 hover:border-white/15 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-[#AAFF00]/10 flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4 text-[#AAFF00]" />
                    </div>
                    <h3 className="text-sm font-bold text-white mb-1">{item.title}</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: Student Phone Mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative w-full max-w-[320px] sm:max-w-[340px] aspect-[9/18.5] rounded-[42px] p-2 bg-[#1A1A1A] border-2 border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
              <div className="w-full h-full rounded-[34px] overflow-hidden bg-[#0A0A0A] relative border border-white/5">
                <img
                  src="/landing/student-app.svg"
                  alt="Experiência do aluno no FitHub"
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                  width={340}
                  height={700}
                />
              </div>

              {/* Floating review card */}
              <div className="absolute -bottom-4 -right-4 sm:-right-8 bg-[#1A1A1A]/95 backdrop-blur-md border border-[#AAFF00]/30 rounded-xl p-3 shadow-xl max-w-[220px]">
                <div className="flex items-center gap-1 text-[#AAFF00] mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#AAFF00]" />
                  ))}
                </div>
                <p className="text-[11px] text-zinc-300 italic">
                  "Melhorou 100% o meu foco. Consigo ver o vídeo da máquina na hora!"
                </p>
                <div className="text-[10px] text-zinc-500 font-semibold mt-1">
                  Rodrigo A. · Aluno
                </div>
              </div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
