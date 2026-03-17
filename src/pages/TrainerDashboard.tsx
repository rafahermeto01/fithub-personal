import { Users, Activity, Ticket, TrendingUp } from "lucide-react";
import DashboardCard from "@/components/DashboardCard";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";

export default function TrainerDashboard() {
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
          Olá, {profile?.full_name || "Treinador"} 👋
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Gerencie seus alunos e treinos.</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <DashboardCard
          title="Alunos Ativos"
          value="0"
          icon={<Users className="w-4 h-4 text-primary" />}
          accent
        />
        <DashboardCard
          title="Treinos Criados"
          value="0"
          icon={<Activity className="w-4 h-4 text-muted-foreground" />}
        />
        <DashboardCard
          title="Check-ins Hoje"
          value="0"
          icon={<TrendingUp className="w-4 h-4 text-muted-foreground" />}
        />
        <DashboardCard
          title="Código de Convite"
          value={profile?.invite_code || "—"}
          icon={<Ticket className="w-4 h-4 text-primary" />}
          accent
        />
      </div>

      {/* Pending Section */}
      <DashboardCard title="Check-ins Pendentes" className="mb-4">
        <div className="flex items-center justify-center py-8">
          <p className="text-sm text-muted-foreground">Nenhum check-in pendente.</p>
        </div>
      </DashboardCard>

      {/* Recent Students */}
      <DashboardCard title="Alunos Recentes">
        <div className="flex items-center justify-center py-8">
          <p className="text-sm text-muted-foreground">Compartilhe seu código de convite para adicionar alunos.</p>
        </div>
      </DashboardCard>
    </div>
  );
}
