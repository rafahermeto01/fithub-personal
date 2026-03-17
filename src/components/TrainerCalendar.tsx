import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Users, AlertTriangle, TrendingUp, User } from "lucide-react";
import StudentCalendar from "./StudentCalendar";

export default function TrainerCalendar() {
  const { session } = useAuth();
  const trainerId = session?.user?.id;
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // Fetch students
  const { data: students = [] } = useQuery({
    queryKey: ["trainer-students-calendar", trainerId],
    queryFn: async () => {
      if (!trainerId) return [];
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, status, last_workout_at")
        .eq("trainer_id", trainerId)
        .eq("status", "active")
        .order("full_name");
      if (error) throw error;
      return data || [];
    },
    enabled: !!trainerId,
  });

  // Fetch all sessions from last 30 days for metrics
  const { data: allSessions = [] } = useQuery({
    queryKey: ["trainer-all-sessions", trainerId],
    queryFn: async () => {
      if (!trainerId) return [];
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const { data, error } = await supabase
        .from("workout_sessions")
        .select("student_id, completed_at")
        .eq("trainer_id", trainerId)
        .gte("completed_at", thirtyDaysAgo.toISOString());
      if (error) throw error;
      return data || [];
    },
    enabled: !!trainerId,
  });

  // Metrics
  const metrics = useMemo(() => {
    const now = new Date();
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    // Sessions per student
    const sessionsByStudent: Record<string, number> = {};
    allSessions.forEach((s: any) => {
      sessionsByStudent[s.student_id] = (sessionsByStudent[s.student_id] || 0) + 1;
    });

    // Most active
    const sorted = Object.entries(sessionsByStudent).sort(([, a], [, b]) => b - a);
    const mostActive = sorted.slice(0, 3).map(([id, count]) => ({
      student: students.find((s) => s.id === id),
      count,
    }));

    // Absent students (no workout in 3+ days)
    const absent = students.filter((s) => {
      if (!s.last_workout_at) return true;
      return new Date(s.last_workout_at) < threeDaysAgo;
    });

    // Avg frequency
    const totalStudents = students.length || 1;
    const totalSessions = allSessions.length;
    const avgFreq = (totalSessions / totalStudents / 4).toFixed(1); // per week approx

    return { mostActive, absent, avgFreq, totalSessions };
  }, [allSessions, students]);

  return (
    <div className="space-y-4">
      {/* Dashboard Metrics */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-card border border-border rounded-xl p-3 text-center">
          <TrendingUp className="w-4 h-4 text-primary mx-auto mb-1" />
          <p className="text-lg font-display font-bold text-foreground tabular-nums">{metrics.avgFreq}x</p>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Freq. Média/Sem</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3 text-center">
          <Users className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
          <p className="text-lg font-display font-bold text-foreground tabular-nums">{metrics.totalSessions}</p>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Sessões/30d</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3 text-center">
          <AlertTriangle className={cn("w-4 h-4 mx-auto mb-1", metrics.absent.length > 0 ? "text-destructive" : "text-muted-foreground")} />
          <p className={cn("text-lg font-display font-bold tabular-nums", metrics.absent.length > 0 ? "text-destructive" : "text-foreground")}>
            {metrics.absent.length}
          </p>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Ausentes 3d+</p>
        </div>
      </div>

      {/* Most Active */}
      {metrics.mostActive.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-3">Mais Assíduos (30 dias)</h3>
          <div className="space-y-2">
            {metrics.mostActive.map(({ student, count }, i) => (
              <div key={student?.id || i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-primary tabular-nums w-4">{i + 1}.</span>
                  <span className="text-sm text-foreground">{student?.full_name || "Aluno"}</span>
                </div>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">{count} treinos</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Absent Students */}
      {metrics.absent.length > 0 && (
        <div className="bg-card border border-destructive/30 rounded-xl p-4">
          <h3 className="text-xs uppercase tracking-wider font-semibold text-destructive mb-3">⚠ Sem treinar há 3+ dias</h3>
          <div className="flex flex-wrap gap-2">
            {metrics.absent.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedStudentId(s.id)}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
                  selectedStudentId === s.id
                    ? "bg-destructive/20 text-destructive"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                )}
              >
                <User className="w-3 h-3" />
                {s.full_name || "Aluno"}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Student Selector */}
      <div className="bg-card border border-border rounded-xl p-4">
        <h3 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-3">Calendário do Aluno</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {students.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedStudentId(s.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                selectedStudentId === s.id
                  ? "bg-primary/20 text-primary"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {s.full_name || "Aluno"}
            </button>
          ))}
          {students.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhum aluno ativo.</p>
          )}
        </div>

        {selectedStudentId && <StudentCalendar studentId={selectedStudentId} />}
      </div>
    </div>
  );
}
