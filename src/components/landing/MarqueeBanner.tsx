import { Video, Timer, Calendar, Sparkles, DollarSign, Users } from "lucide-react";

export function MarqueeBanner() {
  const items = [
    { label: "Fichas com vídeo", icon: Video },
    { label: "Cronômetro", icon: Timer },
    { label: "Frequência", icon: Calendar },
    { label: "Anamnese com IA", icon: Sparkles },
    { label: "Financeiro", icon: DollarSign },
    { label: "Comunidade", icon: Users },
  ];

  return (
    <section className="relative py-4 bg-[#141414] border-y border-white/10 overflow-hidden select-none">
      {/* Edge gradient masks for smooth fade */}
      <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-r from-[#141414] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-l from-[#141414] to-transparent z-10 pointer-events-none" />

      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {[0, 1, 2, 3].map((loopIndex) => (
          <div key={loopIndex} className="flex items-center shrink-0">
            {items.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="flex items-center">
                  <div className="flex items-center gap-2.5 px-6 sm:px-8 py-1.5 text-zinc-300 font-display text-sm sm:text-base font-semibold tracking-wide">
                    <span className="w-6 h-6 rounded-md bg-[#AAFF00]/10 flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5 text-[#AAFF00]" />
                    </span>
                    <span className="whitespace-nowrap">{item.label}</span>
                  </div>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#AAFF00]/40 shrink-0" />
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes marqueeScroll {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marqueeScroll 24s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-marquee {
            animation: none;
            overflow-x: auto;
          }
        }
      `}</style>
    </section>
  );
}
