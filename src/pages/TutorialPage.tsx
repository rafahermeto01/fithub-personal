import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, BookOpen, Rocket, LayoutDashboard, Users, Dumbbell, ClipboardList, DollarSign, Calendar, Trophy, Settings, Activity, CreditCard } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

interface Tutorial {
  id: string;
  icon: any;
  title: string;
  steps: {
    title: string;
    description: string;
  }[];
}

const trainerTutorials: Tutorial[] = [
  {
    id: "trainer-1",
    icon: Rocket,
    title: "Primeiros Passos",
    steps: [
      { title: "Bem-vindo ao FitHub!", description: "O FitHub é sua plataforma completa para gerenciar alunos, prescrever treinos com vídeos de execução, controlar pagamentos e acompanhar a frequência de treino. Vamos te mostrar como usar cada funcionalidade. 🚀" },
      { title: "Seu código de convite", description: "Na aba Alunos, você encontra seu código de convite exclusivo. Compartilhe esse código com seus alunos para que eles se cadastrem automaticamente vinculados a você. Você pode gerar novos códigos a qualquer momento." }
    ]
  },
  {
    id: "trainer-2",
    icon: LayoutDashboard,
    title: "Dashboard — Visão Geral",
    steps: [
      { title: "O que é o Dashboard?", description: "É sua tela inicial. Mostra um resumo rápido: quantos alunos ativos você tem, quantos treinaram hoje, check-ins pendentes e seu código de convite. 📊" },
      { title: "Cards informativos", description: "Os cards na parte superior mostram: Alunos Ativos (total de alunos vinculados a você), Treinaram Hoje (quantos completaram treino hoje), Check-ins Hoje e seu Código de Convite para compartilhar." }
    ]
  },
  {
    id: "trainer-3",
    icon: Users,
    title: "Gerenciamento de Alunos",
    steps: [
      { title: "Lista de alunos", description: "Na aba Alunos você vê todos os seus alunos cadastrados. Use a barra de busca para encontrar rapidamente e os filtros (Todos, Ativos, Inativos) para organizar. 👥" },
      { title: "Perfil do aluno", description: "Clique em um aluno para abrir o perfil completo. Lá você encontra 4 abas: Treinos (prescrever e gerenciar rotinas), Progresso (histórico de sessões), Avaliações (anamnese e avaliação física) e Pagamentos (planos e cobranças)." },
      { title: "Botões de WhatsApp", description: "Se o aluno tem WhatsApp cadastrado, aparecem botões coloridos ao lado do nome: Verde (mensagem geral), Amarelo (lembrete para quem não treina há 5+ dias) e Vermelho (cobrança de pagamento pendente). Os botões abrem o WhatsApp com a mensagem pronta! 📱" },
      { title: "Código de convite", description: "Compartilhe seu código de convite para seus alunos se cadastrarem. Cada aluno que usar seu código será automaticamente vinculado ao seu perfil." }
    ]
  },
  {
    id: "trainer-4",
    icon: Dumbbell,
    title: "Prescrição de Treinos",
    steps: [
      { title: "Criando uma rotina", description: "No perfil do aluno, aba Treinos, clique em 'Nova Rotina'. Dê um nome (ex: 'Rotina de Hipertrofia') e uma descrição opcional. 💪" },
      { title: "Adicionando treinos", description: "Dentro da rotina, adicione treinos (ex: 'Treino A - Peito/Tríceps', 'Treino B - Costas/Bíceps'). Cada treino representa um dia de academia." },
      { title: "Adicionando exercícios", description: "Dentro de cada treino, adicione exercícios da biblioteca (970+ exercícios com vídeo). Defina séries, repetições, carga e tempo de descanso para cada exercício." },
      { title: "Vídeos de execução", description: "Cada exercício tem vídeo demonstrativo profissional. Seu aluno verá o vídeo na tela de treino, garantindo execução correta. 🎥" }
    ]
  },
  {
    id: "trainer-5",
    icon: ClipboardList,
    title: "Anamnese",
    steps: [
      { title: "O que é anamnese?", description: "A anamnese é um questionário de saúde que você envia para seu aluno preencher. Contém perguntas sobre objetivos, lesões, restrições, experiência e observações. 📋" },
      { title: "Criando template", description: "Na aba Anamnese, clique em 'Criar Template Padrão'. Você pode editar as perguntas, adicionar novas ou remover as que não precisar." },
      { title: "Enviando para o aluno", description: "Clique em 'Enviar' no template e selecione o aluno. Ele receberá o formulário na aba Check-in do app dele." },
      { title: "Visualizando respostas", description: "Na aba 'Respostas', veja todas as anamneses preenchidas. Clique para expandir e ver cada resposta detalhada." }
    ]
  },
  {
    id: "trainer-6",
    icon: DollarSign,
    title: "Controle Financeiro",
    steps: [
      { title: "Visão geral", description: "A aba Financeiro mostra: Receita do Mês (pagamentos confirmados), Inadimplência, Previsão do Mês e total de Cobranças. O gráfico mostra a evolução da receita nos últimos 6 meses. 💰" },
      { title: "Criando planos", description: "Na sub-aba Planos, crie seus planos de atendimento (ex: 'Mensal - R$200', 'Trimestral - R$500'). Defina nome, valor e periodicidade." },
      { title: "Atribuindo plano ao aluno", description: "No perfil do aluno, aba Pagamentos, selecione um plano e clique em 'Atribuir'. Uma cobrança será criada automaticamente." },
      { title: "Gerenciando cobranças", description: "Na sub-aba Cobranças, veja todas as cobranças. Marque como 'Pago' quando receber o pagamento ou como 'Atrasado' quando vencer." }
    ]
  },
  {
    id: "trainer-7",
    icon: Calendar,
    title: "Calendário e Frequência",
    steps: [
      { title: "Acompanhe seus alunos", description: "O Calendário mostra a frequência de treino dos seus alunos em formato visual. Identifique rapidamente quem está treinando regularmente e quem está sumindo. 📅" }
    ]
  },
  {
    id: "trainer-8",
    icon: Trophy,
    title: "Comunidade e Desafios",
    steps: [
      { title: "O que são desafios?", description: "A aba Comunidade funciona como o GymRats: seus alunos criam ou participam de desafios, postam treinos com fotos e competem no ranking. 🏆" },
      { title: "Criando um desafio", description: "Crie desafios para motivar seus alunos (ex: '30 dias de treino'). Os alunos competem entre si e a frequência na academia aumenta!" }
    ]
  },
  {
    id: "trainer-9",
    icon: Settings,
    title: "Configurações",
    steps: [
      { title: "Perfil", description: "Em Configurações, edite seu nome, foto de perfil e informações pessoais. ⚙️" },
      { title: "Instalação do App", description: "Na aba 'Baixar APP', siga as instruções para instalar o FitHub como aplicativo na tela inicial do seu celular. 📲" }
    ]
  }
];

const studentTutorials: Tutorial[] = [
  {
    id: "student-1",
    icon: Rocket,
    title: "Primeiros Passos",
    steps: [
      { title: "Bem-vindo ao FitHub!", description: "O FitHub é seu app de treino personalizado. Aqui você recebe seus treinos do personal com vídeos de execução, cronômetro, calendário de frequência e muito mais. 🚀" },
      { title: "Como funciona?", description: "Seu personal trainer criou seus treinos. Basta abrir o app, ir em 'Meus Treinos', selecionar o treino do dia e começar!" }
    ]
  },
  {
    id: "student-2",
    icon: LayoutDashboard,
    title: "Dashboard — Sua Tela Inicial",
    steps: [
      { title: "Visão geral", description: "O Dashboard mostra um resumo do seu progresso: treinos realizados, sequência atual de dias treinados e acesso rápido às principais funcionalidades. 📊" }
    ]
  },
  {
    id: "student-3",
    icon: Activity,
    title: "Meus Treinos",
    steps: [
      { title: "Visualizando seus treinos", description: "Na aba Treinos, você vê a rotina que seu personal prescreveu. Cada treino (A, B, C...) tem os exercícios com séries, repetições, carga e descanso definidos. 💪" },
      { title: "Iniciando um treino", description: "Clique no treino do dia para abrir. Você verá cada exercício com vídeo de demonstração. Clique em 'Iniciar Treino' para começar." },
      { title: "Cronômetro e descanso", description: "Durante o treino, o cronômetro geral conta o tempo total. Entre cada série, o timer de descanso conta automaticamente o tempo definido pelo personal. ⏱️" },
      { title: "Vídeos de exercício", description: "Cada exercício tem um vídeo profissional mostrando a execução correta. Assista antes de fazer o exercício se tiver dúvidas. 🎥" },
      { title: "Registrando séries", description: "Marque cada série como concluída conforme for fazendo. Você pode registrar a carga e repetições reais que fez." },
      { title: "Finalizando o treino", description: "Ao terminar, clique em 'Finalizar'. Você pode avaliar a dificuldade e deixar um feedback para seu personal." }
    ]
  },
  {
    id: "student-4",
    icon: CreditCard,
    title: "Meu Plano",
    steps: [
      { title: "Visualizando seu plano", description: "Na aba Meu Plano, veja o plano que seu personal atribuiu a você, com valor e periodicidade. 💳" },
      { title: "Histórico de pagamentos", description: "Veja todo o histórico de pagamentos: valores, datas de vencimento e status (Pago, Pendente ou Atrasado). 💰" }
    ]
  },
  {
    id: "student-5",
    icon: Calendar,
    title: "Calendário de Frequência",
    steps: [
      { title: "Acompanhe sua frequência", description: "O Calendário mostra todos os dias que você treinou em formato visual (heatmap). Quanto mais verde, mais você treinou naquele período. 📅" },
      { title: "Mantenha a consistência", description: "Use o calendário para manter sua sequência de treinos. Seu personal também acompanha sua frequência por aqui!" }
    ]
  },
  {
    id: "student-6",
    icon: Trophy,
    title: "Comunidade e Desafios",
    steps: [
      { title: "Participando de desafios", description: "Na aba Comunidade, veja os desafios disponíveis. Participe, poste seus treinos e compita com outros alunos no ranking! 🏆" },
      { title: "Postando treinos", description: "Após cada treino, poste na comunidade com uma foto. Isso conta pontos no ranking do desafio. 📸" }
    ]
  },
  {
    id: "student-7",
    icon: ClipboardList,
    title: "Check-in (Anamnese)",
    steps: [
      { title: "O que é?", description: "Na aba Check-in, seu personal pode enviar questionários de saúde para você preencher. Responda com atenção — isso ajuda ele a montar treinos adequados para você. 📋" },
      { title: "Preenchendo", description: "Abra o questionário pendente, responda cada pergunta e clique em 'Enviar'. Seu personal receberá as respostas automaticamente." }
    ]
  },
  {
    id: "student-8",
    icon: Settings,
    title: "Configurações",
    steps: [
      { title: "Perfil", description: "Em Configurações, edite seu nome, foto e informações pessoais. ⚙️" },
      { title: "Instalação do App", description: "Na aba 'Baixar APP', siga as instruções para instalar o FitHub como aplicativo na tela inicial do seu celular. Assim fica mais fácil acessar! 📲" }
    ]
  }
];

export default function TutorialPage() {
  const { profile } = useAuth();
  const isTrainer = profile?.role === "trainer";
  const tutorials = isTrainer ? trainerTutorials : studentTutorials;
  const [openTutorialId, setOpenTutorialId] = useState<string | null>(null);

  const toggleTutorial = (id: string) => {
    setOpenTutorialId(openTutorialId === id ? null : id);
  };

  return (
    <AppLayout>
      <div className="w-full max-w-3xl mx-auto px-4 py-6">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-primary/10 rounded-xl">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Tutorial</h1>
          </div>
          <p className="text-muted-foreground">
            Aprenda a usar todas as funcionalidades do FitHub.
          </p>
        </header>

        <div className="space-y-4">
          {tutorials.map((tutorial) => {
            const isOpen = openTutorialId === tutorial.id;
            const Icon = tutorial.icon;

            return (
              <div 
                key={tutorial.id} 
                className="bg-card border border-border rounded-xl overflow-hidden transition-colors hover:border-border/80"
              >
                <button
                  onClick={() => toggleTutorial(tutorial.id)}
                  className="w-full flex items-center justify-between p-5 text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "p-2.5 rounded-lg transition-colors",
                      isOpen ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"
                    )}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-semibold text-foreground text-lg">
                      {tutorial.title}
                    </span>
                  </div>
                  <div className="text-muted-foreground">
                    {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="p-5 pt-0 space-y-3">
                        {tutorial.steps.map((step, index) => (
                          <div 
                            key={index}
                            className="bg-secondary/50 rounded-lg p-4 flex gap-4"
                          >
                            <span className="text-xl font-bold text-primary flex-shrink-0 w-6 text-center">
                              {index + 1}
                            </span>
                            <div>
                              <h4 className="font-bold text-foreground mb-1">
                                {step.title}
                              </h4>
                              <p className="text-muted-foreground text-sm leading-relaxed">
                                {step.description}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
