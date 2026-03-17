import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Flame, Clock, Activity, Star, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface StudentCalendarProps {
  studentId?: string; // If provided, trainer is viewing a student's calendar
}

interface SessionDay {
  date: string;
  sessions: any[];
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}min`;
  return `${m}min`;
}

export default function StudentCalendar({ studentId }: StudentCalendarProps) {
  const { session } = useAuth();
  const userId = studentId || session?.user?.id;
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const startOfMonth = new Date(year, month, 1);
  const endOfMonth = new Date(year, month + 1, 0);

  const { data: sessions = [] } = useQuery({
    queryKey: ["calendar-sessions", userId, year, month],
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("workout_sessions")
        .select("*, workouts(name)")
        .eq("student_id", userId)
        .gte("completed_at", startOfMonth.toISOString())
        .lte("completed_at", endOfMonth.toISOString())
        .order("completed_at", { ascending: true });
      if (error) throw error;
      return data || [];
    },
    enabled: !!userId,
  });

  // For streak calculation, fetch last 90 days
  const { data: recentSessions = [] } = useQuery({
    queryKey: ["streak-sessions", userId],
    queryFn: async () => {
      if (!userId) return [];
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      const { data, error } = await supabase
        .from("workout_sessions")
        .select("completed_at")
        .eq("student_id", userId)
        .gte("completed_at", ninetyDaysAgo.toISOString())
        .order("completed_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!userId,
  });

  // Group sessions by day
  const sessionsByDay = useMemo(() => {
    const map: Record<string, any[]> = {};
    sessions.forEach((s: any) => {
      const day = new Date(s.completed_at).toISOString().slice(0, 10);
      if (!map[day]) map[day] = [];
      map[day].push(s);
    });
    return map;
  }, [sessions]);

  // Streak calculation
  const streak = useMemo(() => {
    const days = new Set(
      recentSessions.map((s: any) => new Date(s.completed_at).toISOString().slice(0, 10))
    );
    let count = 0;
    const d = new Date();
    // Check if today has a session, if not start from yesterday
    const todayStr = d.toISOString().slice(0, 10);
    if (!days.has(todayStr)) {
      d.setDate(d.getDate() - 1);
    }
    while (days.has(d.toISOString().slice(0, 10))) {
      count++;
      d.setDate(d.getDate() - 1);
    }
    return count;
  }, [recentSessions]);

  // Monthly stats
  const monthStats = useMemo(() => {
    const totalSessions = sessions.length;
    const totalDuration = sessions.reduce((acc: number, s: any) => acc + (s.duration_seconds || 0), 0);
    const avgDuration = totalSessions > 0 ? totalDuration / totalSessions : 0;
    const uniqueDays = new Set(sessions.map((s: any) => new Date(s.completed_at).toISOString().slice(0, 10))).size;
    const weeksInMonth = Math.ceil(endOfMonth.getDate() / 7);
    const weeklyFreq = weeksInMonth > 0 ? (uniqueDays / weeksInMonth).toFixed(1) : "0";
    return { totalSessions, avgDuration, weeklyFreq, uniqueDays };
  }, [sessions, endOfMonth]);

  // Build calendar grid
  const calendarDays = useMemo(() => {
    const firstDayOfWeek = startOfMonth.getDay(); // 0=Sun
    const daysInMonth = endOfMonth.getDate();
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  }, [startOfMonth, endOfMonth]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const selectedSessions = selectedDay ? sessionsByDay[selectedDay] || [] : [];

  return (
    <div className="space-y-4">
      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-2">
        <div className="bg-card border border-border rounded-xl p-3 text-center">
          <Flame className="w-4 h-4 text-primary mx-auto mb-1" />
          <p className="text-lg font-display font-bold text-foreground tabular-nums">{streak}</p>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Streak</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3 text-center">
          <Activity className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
          <p className="text-lg font-display font-bold text-foreground tabular-nums">{monthStats.totalSessions}</p>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Treinos</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3 text-center">
          <Clock className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
          <p className="text-lg font-display font-bold text-foreground tabular-nums">{formatDuration(monthStats.avgDuration)}</p>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Média</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3 text-center">
          <Calendar className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
          <p className="text-lg font-display font-bold text-foreground tabular-nums">{monthStats.weeklyFreq}x</p>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Sem.</p>
        </div>
      </div>

      {/* Calendar */}
      <div className="bg-card border border-border rounded-xl p-4">
        {/* Month Nav */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <h3 className="text-sm font-display font-bold text-foreground capitalize">
            {currentDate.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
          </h3>
          <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {weekDays.map((d) => (
            <div key={d} className="text-center text-[10px] uppercase tracking-wider font-semibold text-muted-foreground py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, i) => {
            if (day === null) return <div key={`empty-${i}`} />;
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const hasSessions = !!sessionsByDay[dateStr];
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDay;
            const sessionCount = sessionsByDay[dateStr]?.length || 0;

            return (
              <motion.button
                key={dateStr}
                whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedDay(isSelected ? null : dateStr)}
                className={cn(
                  "aspect-square rounded-lg flex flex-col items-center justify-center text-xs font-medium transition-all relative",
                  hasSessions
                    ? "bg-primary/20 text-primary hover:bg-primary/30"
                    : "text-muted-foreground hover:bg-secondary",
                  isToday && "ring-1 ring-accent-foreground",
                  isSelected && "ring-2 ring-primary"
                )}
              >
                <span className="tabular-nums">{day}</span>
                {sessionCount > 0 && (
                  <span className="w-1 h-1 rounded-full bg-primary mt-0.5" />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Detail */}
      <AnimatePresence>
        {selectedDay && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="bg-card border border-border rounded-xl p-4"
          >
            <h4 className="text-sm font-display font-bold text-foreground mb-3">
              {new Date(selectedDay + "T12:00:00").toLocaleDateString("pt-BR", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </h4>
            {selectedSessions.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum treino neste dia.</p>
            ) : (
              <div className="space-y-2">
                {selectedSessions.map((s: any) => (
                  <div key={s.id} className="bg-secondary/50 border border-border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-foreground">
                        {(s.workouts as any)?.name || "Treino"}
                      </p>
                      {s.difficulty_rating && (
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }, (_, i) => (
                            <Star key={i} className={cn("w-3 h-3", i < s.difficulty_rating ? "text-primary fill-primary" : "text-muted")} />
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {s.duration_seconds && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDuration(s.duration_seconds)}
                        </span>
                      )}
                      {s.started_at && (
                        <span>
                          {new Date(s.started_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      )}
                    </div>
                    {s.feedback_text && (
                      <p className="text-xs text-muted-foreground mt-2 bg-background/50 rounded-md p-2 italic">
                        "{s.feedback_text}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
