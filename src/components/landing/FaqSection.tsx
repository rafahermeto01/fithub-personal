import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

export function FaqSection() {
  const faqItems = [
    {
      q: "Preciso pagar para testar?",
      a: "Não! Você pode começar no plano Grátis sem cadastrar nenhum cartão de crédito. Você terá acesso a todas as funcionalidades essenciais (fichas com vídeo, cronômetro, anamnese com IA, frequência e financeiro) com 1 aluno ativo para sempre.",
    },
    {
      q: "O que acontece depois dos 3 meses?",
      a: "O valor promocional do plano Pro é de R$ 40/mês garantido pelos seus primeiros 3 meses. Após esse período de lançamento, o plano se renova no valor padrão de R$ 69,90/mês. Você pode cancelar a qualquer momento sem nenhuma multa.",
    },
    {
      q: "Posso mudar de plano depois?",
      a: "Sim. Você pode fazer o upgrade do Grátis para o Pro ou migrar entre planos a qualquer momento direto pelo painel de configurações da sua conta.",
    },
    {
      q: "Meus alunos pagam alguma coisa?",
      a: "Não. Seus alunos não pagam absolutamente nada para acessar o app do aluno. O acesso deles está 100% incluído na sua assinatura de personal trainer.",
    },
    {
      q: "Funciona no iPhone e Android?",
      a: "Sim! O FitHub foi desenvolvido como PWA (Progressive Web App) moderno e responsivo. Funciona perfeitamente em qualquer smartphone (iOS e Android) e também no computador pelo navegador, sem ocupar espaço pesado de armazenamento.",
    },
    {
      q: "Atende aluno online / consultoria a distância?",
      a: "Com certeza. O FitHub é ideal tanto para personal trainers presenciais quanto para consultorias online em todo o Brasil e no exterior. Você envia o link de acesso e o aluno treina com seus vídeos de qualquer lugar.",
    },
    {
      q: "Posso cancelar quando quiser?",
      a: "Sim. Não exigimos tempo de permanência mínima nem contratos longos. Você cancela a renovação automática da sua assinatura com um clique quando quiser.",
    },
  ];

  return (
    <section id="faq" className="py-20 md:py-28 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A1A] border border-white/10 text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">
            <HelpCircle className="w-3.5 h-3.5 text-[#AAFF00]" />
            <span>Dúvidas Frequentes</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight mb-4">
            Perguntas e Respostas
          </h2>
          <p className="text-zinc-400 text-base sm:text-lg">
            Tudo o que você precisa saber antes de criar sua conta no FitHub.
          </p>
        </div>

        {/* Accordion Component */}
        <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-xl">
          <Accordion type="single" collapsible className="w-full space-y-3">
            {faqItems.map((item, idx) => (
              <AccordionItem
                key={idx}
                value={`item-${idx}`}
                className="border border-white/5 rounded-xl px-4 bg-[#141414] hover:border-[#AAFF00]/30 transition-colors duration-200"
              >
                <AccordionTrigger className="text-left font-display font-bold text-sm sm:text-base text-zinc-100 hover:text-[#AAFF00] py-4 transition-colors">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-xs sm:text-sm text-zinc-400 leading-relaxed pb-4 pt-1">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

      </div>
    </section>
  );
}
