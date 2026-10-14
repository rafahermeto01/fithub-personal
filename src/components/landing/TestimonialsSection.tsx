import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote, User } from "lucide-react";

export function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Strictly placeholders as requested - no invented names or fake quotes!
  const testimonials = [
    {
      id: 1,
      name: "[Nome do personal]",
      location: "[Cidade / Estado - Especialidade]",
      quote: "[Depoimento real: Espaço reservado para relato sobre retenção de alunos, tempo economizado nas fichas e percepção de valor com o app FitHub.]",
      metric: "[Métrica real: Ex: +20 alunos ativos]",
    },
    {
      id: 2,
      name: "[Nome do personal]",
      location: "[Cidade / Estado - Especialidade]",
      quote: "[Depoimento real: Espaço reservado para relato sobre a facilidade dos vídeos nos exercícios e fim das dúvidas no WhatsApp durante o treino.]",
      metric: "[Métrica real: Ex: 100% dos alunos no app]",
    },
    {
      id: 3,
      name: "[Nome do personal]",
      location: "[Cidade / Estado - Especialidade]",
      quote: "[Depoimento real: Espaço reservado para relato sobre o controle de frequência e alerta antecipado de alunos que estavam prestes a desistir.]",
      metric: "[Métrica real: Ex: 0 cancelamentos no trimestre]",
    },
  ];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section id="depoimentos" className="py-20 md:py-28 relative bg-[#141414]/60 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A1A] border border-white/10 text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">
            Opinião de quem usa
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight mb-4">
            Aprovado por Personal Trainers
          </h2>
          <p className="text-zinc-400 text-base sm:text-lg">
            Veja como o FitHub está transformando o atendimento de treinadores em todo o Brasil.
          </p>
        </div>

        {/* Carousel Container */}
        <div className="max-w-3xl mx-auto relative px-2 sm:px-12">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="rounded-2xl bg-[#1A1A1A] border border-white/10 p-6 sm:p-10 relative shadow-2xl flex flex-col justify-between min-h-[280px]"
            >
              <Quote className="absolute top-6 right-6 w-10 h-10 text-white/5 pointer-events-none" />

              <div>
                {/* Star rating */}
                <div className="flex items-center gap-1 text-[#AAFF00] mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#AAFF00]" />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-base sm:text-lg lg:text-xl text-zinc-200 font-medium leading-relaxed italic mb-8">
                  "{testimonials[currentIndex].quote}"
                </p>
              </div>

              {/* Author Info */}
              <div className="flex items-center justify-between pt-6 border-t border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#242424] border border-white/10 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-[#AAFF00]" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-white">
                      {testimonials[currentIndex].name}
                    </h4>
                    <p className="text-xs text-zinc-400">
                      {testimonials[currentIndex].location}
                    </p>
                  </div>
                </div>

                <div className="hidden sm:block text-right">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-[#AAFF00]/10 text-[#AAFF00] border border-[#AAFF00]/20">
                    {testimonials[currentIndex].metric}
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between mt-8">
            <button
              type="button"
              onClick={handlePrev}
              className="w-10 h-10 rounded-full bg-[#1A1A1A] border border-white/10 hover:border-[#AAFF00] text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#AAFF00] focus-visible:outline-none"
              aria-label="Depoimento anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Indicator dots */}
            <div className="flex items-center gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentIndex(i)}
                  className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                    currentIndex === i ? "w-6 bg-[#AAFF00]" : "w-2 bg-white/20 hover:bg-white/40"
                  }`}
                  aria-label={`Ir para depoimento ${i + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="w-10 h-10 rounded-full bg-[#1A1A1A] border border-white/10 hover:border-[#AAFF00] text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#AAFF00] focus-visible:outline-none"
              aria-label="Próximo depoimento"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

        </div>

      </div>
    </section>
  );
}
