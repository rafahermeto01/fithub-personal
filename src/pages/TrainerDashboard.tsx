import { Users, Activity, Ticket, TrendingUp } from "lucide-react";
import DashboardCard from "@/components/DashboardCard";
import { useAuth } from "@/contexts/AuthContext";
import PageTransition from "@/components/PageTransition";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function TrainerDashboard() {
  const { profile, user } = useAuth();

  const { data: students = [], isLoading } = useQuery({
    queryKey: ["dashboard-students", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, status, last_workout_at")
        .eq("trainer_id", user!.id)
        .eq("role", "student");
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ["dashboard-sessions", user?.id],
    queryFn: async () => {
      const today = new Date().toISOString().split("T")[0];
      const { data, error } = await supabase
        .from("workout_sessions")
        .select("id")
        .eq("trainer_id", user!.id)
        .gte("completed_at", today);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const activeCount = students.filter((s: any) => s.status === "active").length;
  const now = new Date();
  const trainedToday = students.filter((s: any) => {
    if (!s.last_workout_at) return false;
    return new Date(s.last_workout_at).toDateString() === now.toDateString();
  }).length;

  return (
    <PageTransition>
      <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
            Olá, {profile?.full_name || "Treinador"} 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Gerencie seus alunos e treinos.</p>
        </div>

        {/* Stats Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-card border border-border rounded-xl p-5 animate-pulse">
                <div className="h-3 bg-muted rounded w-20 mb-3" />
                <div className="h-7 bg-muted rounded w-12" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            <DashboardCard
              title="Alunos Ativos"
              value={String(activeCount)}
              icon={<Users className="w-4 h-4 text-primary" />}
              accent
            />
            <DashboardCard
              title="Treinaram Hoje"
              value={String(trainedToday)}
              icon={<Activity className="w-4 h-4 text-muted-foreground" />}
            />
            <DashboardCard
              title="Check-ins Hoje"
              value={String(sessions.length)}
              icon={<TrendingUp className="w-4 h-4 text-muted-foreground" />}
            />
            <DashboardCard
              title="Código de Convite"
              value={profile?.invite_code || "—"}
              icon={<Ticket className="w-4 h-4 text-primary" />}
              accent
            />
          </div>
        )}

        {/* Pending Section */}
        <DashboardCard title="Check-ins Pendentes" className="mb-4">
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <TrendingUp className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Nenhum check-in pendente.</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Quando alunos finalizarem treinos, aparecerão aqui.</p>
            </div>
          </div>
        </DashboardCard>

        {/* Recent Students */}
        <DashboardCard title="Alunos Recentes">
          {students.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <Users className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Nenhum aluno cadastrado ainda.</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Compartilhe seu código de convite para começar!</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2 mt-2">
              {students.slice(0, 5).map((s: any) => (
                <div key={s.id} className="flex items-center gap-3 py-2">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                    <span className="text-xs font-semibold text-muted-foreground">
                      {s.full_name?.charAt(0)?.toUpperCase() || "?"}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{s.full_name || "Sem nome"}</p>
                  </div>
                  <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md ${s.status === "active" ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}>
                    {s.status === "active" ? "Ativo" : "Inativo"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </DashboardCard>
      </div>
    </PageTransition>
  );
}
