import { Activity, Calendar, MessageSquare, TrendingUp, Dumbbell } from "lucide-react";
import DashboardCard from "@/components/DashboardCard";
import { useAuth } from "@/contexts/AuthContext";
import PageTransition from "@/components/PageTransition";

export default function StudentDashboard() {
  const { profile } = useAuth();

  return (
    <PageTransition>
      <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
            Olá, {profile?.full_name || "Atleta"} 💪
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Acompanhe seus treinos e evolução.</p>
        </div>

        {/* Today's Workout */}
        <DashboardCard
          title="Treino de Hoje"
          subtitle="Nenhum treino programado"
          icon={<Activity className="w-4 h-4 text-primary" />}
          accent
          className="mb-4"
        >
          <div className="flex items-center justify-center py-6">
            <div className="text-center">
              <Dumbbell className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Seu personal irá criar seu treino em breve.</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Volte aqui para ver seus treinos do dia.</p>
            </div>
          </div>
        </DashboardCard>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <DashboardCard
            title="Sessões esta semana"
            value="0"
            icon={<Calendar className="w-4 h-4 text-muted-foreground" />}
          />
          <DashboardCard
            title="Sequência"
            value="0 dias"
            icon={<TrendingUp className="w-4 h-4 text-muted-foreground" />}
          />
        </div>

        {/* Trainer Note */}
        <DashboardCard title="Nota do Treinador" icon={<MessageSquare className="w-4 h-4 text-muted-foreground" />}>
          <div className="flex items-center justify-center py-6">
            <div className="text-center">
              <MessageSquare className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Sem mensagens no momento.</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Seu treinador pode enviar notas e feedback aqui.</p>
            </div>
          </div>
        </DashboardCard>
      </div>
    </PageTransition>
  );
}
