import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, TrendingUp, ClipboardList, CreditCard, User, Star, Clock, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import TrainerRoutineManager from "./TrainerRoutineManager";
import AnamnesisManager from "./AnamnesisManager";
import PhysicalAssessmentManager from "./PhysicalAssessmentManager";
import StudentPlanAssigner from "./financial/StudentPlanAssigner";
import WhatsAppButtons from "./WhatsAppButtons";
import { useAuth } from "@/contexts/AuthContext";

interface Student {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  status: string;
  last_workout_at: string | null;
  created_at: string;
  whatsapp?: string | null;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}min`;
  return `${m}min`;
}

const tabs = [
  { id: "treinos", label: "Treinos", icon: Activity },
  { id: "progresso", label: "Progresso", icon: TrendingUp },
  { id: "avaliacoes", label: "Avaliações", icon: ClipboardList },
  { id: "pagamentos", label: "Pagamentos", icon: CreditCard },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function StudentProfile({ student }: { student: Student }) {
  const [activeTab, setActiveTab] = useState<TabId>("treinos");
  const { profile } = useAuth();

  const { data: pendingPayments = [] } = useQuery({
    queryKey: ["student-pending-payments", student.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("student_id, amount, status")
        .eq("student_id", student.id)
        .in("status", ["pending", "overdue"]);
      if (error) throw error;
      return data || [];
    },
  });

  const hasPendingPayment = pendingPayments.length > 0;
  const pendingAmount = pendingPayments.reduce((acc: number, p: any) => acc + Number(p.amount), 0);

  return (
    <div>
      {/* Student Header */}
      <div className="bg-card border border-border rounded-xl p-5 mb-4 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
          {student.avatar_url ? (
            <img src={student.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <User className="w-6 h-6 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-display font-bold text-foreground truncate">
            {student.full_name || "Sem nome"}
          </h2>
          <div className="flex items-center gap-3 mt-1">
            <span className={cn("text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md",
              student.status === "active" ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive")}>
              {student.status === "active" ? "Ativo" : "Inativo"}
            </span>
            <span className="text-xs text-muted-foreground">
              Desde {new Date(student.created_at).toLocaleDateString("pt-BR")}
            </span>
          </div>
          <div className="mt-2">
            <WhatsAppButtons
              student={student}
              trainerName={profile?.full_name || "Personal"}
              hasPendingPayment={hasPendingPayment}
              pendingAmount={pendingAmount}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-card border border-border rounded-xl mb-4 overflow-x-auto">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={cn("flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-all duration-200 whitespace-nowrap",
              activeTab === tab.id ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground")}>
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-card border border-border rounded-xl p-5">
        {activeTab === "treinos" && (
          <TrainerRoutineManager studentId={student.id} studentName={student.full_name || "Aluno"} />
        )}

        {activeTab === "progresso" && (
          <ProgressTab studentId={student.id} />
        )}

        {activeTab === "avaliacoes" && (
          <div className="space-y-6">
            <AnamnesisManager studentId={student.id} studentName={student.full_name || "Aluno"} />
            <div className="border-t border-border pt-4">
              <PhysicalAssessmentManager studentId={student.id} />
            </div>
          </div>
        )}

        {activeTab === "pagamentos" && (
          <StudentPlanAssigner studentId={student.id} studentName={student.full_name || "Aluno"} />
        )}
      </div>
    </div>
  );
}

function ProgressTab({ studentId }: { studentId: string }) {
  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ["student-sessions", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("workout_sessions")
        .select("*, workouts(name)")
        .eq("student_id", studentId)
        .order("completed_at", { ascending: false })
        .limit(30);
      if (error) throw error;
      return data || [];
    },
  });

  if (isLoading) {
    return <div className="space-y-2">{[1, 2, 3].map((i) => <div key={i} className="h-20 bg-muted rounded-lg animate-pulse" />)}</div>;
  }

  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <TrendingUp className="w-6 h-6 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">Nenhum treino realizado ainda.</p>
      </div>
    );
  }

  // Stats
  const totalSessions = sessions.length;
  const avgDifficulty = sessions.filter((s: any) => s.difficulty_rating).reduce((acc: number, s: any) => acc + (s.difficulty_rating || 0), 0) / (sessions.filter((s: any) => s.difficulty_rating).length || 1);
  const totalDuration = sessions.reduce((acc: number, s: any) => acc + (s.duration_seconds || 0), 0);

  return (
    <div>
      {/* Summary */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-secondary rounded-lg p-3 text-center">
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Sessões</p>
          <p className="text-lg font-display font-bold text-foreground tabular-nums">{totalSessions}</p>
        </div>
        <div className="bg-secondary rounded-lg p-3 text-center">
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Dif. Média</p>
          <div className="flex items-center justify-center gap-1">
            <p className="text-lg font-display font-bold text-foreground tabular-nums">{avgDifficulty.toFixed(1)}</p>
            <Star className="w-3.5 h-3.5 text-primary fill-primary" />
          </div>
        </div>
        <div className="bg-secondary rounded-lg p-3 text-center">
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Tempo Total</p>
          <p className="text-lg font-display font-bold text-foreground tabular-nums">{formatDuration(totalDuration)}</p>
        </div>
      </div>

      {/* Session List */}
      <div className="space-y-2">
        {sessions.map((session: any) => (
          <div key={session.id} className="bg-secondary/50 border border-border rounded-lg p-3">
            <div className="flex items-start justify-between mb-1">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {(session.workouts as any)?.name || "Treino"}
                </p>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    {new Date(session.completed_at).toLocaleDateString("pt-BR")}
                  </span>
                  {session.duration_seconds && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {formatDuration(session.duration_seconds)}
                    </span>
                  )}
                </div>
              </div>
              {session.difficulty_rating && (
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className={cn("w-3 h-3", i < session.difficulty_rating ? "text-primary fill-primary" : "text-muted")} />
                  ))}
                </div>
              )}
            </div>
            {session.feedback_text && (
              <p className="text-xs text-muted-foreground mt-2 bg-background/50 rounded-md p-2 italic">
                "{session.feedback_text}"
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
