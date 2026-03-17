import { Activity, Calendar, MessageSquare, TrendingUp } from "lucide-react";
import DashboardCard from "@/components/DashboardCard";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";

export default function StudentDashboard() {
  const { profile } = useAuth();

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
          Olá, {profile?.full_name || "Atleta"} 💪
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Acompanhe seus treinos e evolução.</p>
      </motion.div>

      {/* Today's Workout */}
      <DashboardCard
        title="Treino de Hoje"
        subtitle="Nenhum treino programado"
        icon={<Activity className="w-4 h-4 text-primary" />}
        accent
        className="mb-4"
      >
        <div className="flex items-center justify-center py-6">
          <p className="text-sm text-muted-foreground">Seu personal irá criar seu treino em breve.</p>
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
          <p className="text-sm text-muted-foreground">Sem mensagens no momento.</p>
        </div>
      </DashboardCard>
    </div>
  );
}
