import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Play, Check, Dumbbell, Clock, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Routine, Workout, Exercise, ExerciseLog } from "@/types/workout";
import AppLayout from "@/components/AppLayout";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    let videoId = "";
    if (u.hostname.includes("youtube.com")) videoId = u.searchParams.get("v") || "";
    else if (u.hostname.includes("youtu.be")) videoId = u.pathname.slice(1);
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}

export default function StudentWorkoutsPage() {
  const { user } = useAuth();
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(null);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);

  const { data: routines = [], isLoading } = useQuery({
    queryKey: ["student-routines", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("routines")
        .select("*")
        .eq("student_id", user!.id)
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return (data || []) as Routine[];
    },
    enabled: !!user,
  });

  if (selectedWorkout && selectedRoutine) {
    return (
      <AppLayout>
        <WorkoutExecution
          workout={selectedWorkout}
          onBack={() => setSelectedWorkout(null)}
        />
      </AppLayout>
    );
  }

  if (selectedRoutine) {
    return (
      <AppLayout>
        <RoutineWorkouts
          routine={selectedRoutine}
          onBack={() => setSelectedRoutine(null)}
          onSelectWorkout={setSelectedWorkout}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-4 lg:p-8 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Meus Treinos</h1>
          <p className="text-muted-foreground text-sm mt-1">Suas rotinas de treino.</p>
        </motion.div>

        {isLoading ? (
          <div className="space-y-2">{[1, 2].map((i) => <div key={i} className="h-16 bg-card rounded-xl animate-pulse" />)}</div>
        ) : routines.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-12 flex flex-col items-center">
            <Dumbbell className="w-8 h-8 text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">Seu personal ainda não criou rotinas para você.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {routines.map((routine) => (
              <motion.button
                key={routine.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedRoutine(routine)}
                className="w-full bg-card border border-border rounded-xl p-4 flex items-center gap-3 hover:border-primary/30 transition-colors text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Dumbbell className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{routine.name}</p>
                  {routine.description && <p className="text-xs text-muted-foreground">{routine.description}</p>}
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function RoutineWorkouts({
  routine,
  onBack,
  onSelectWorkout,
}: {
  routine: Routine;
  onBack: () => void;
  onSelectWorkout: (w: Workout) => void;
}) {
  const { data: workouts = [] } = useQuery({
    queryKey: ["workouts", routine.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("workouts")
        .select("*")
        .eq("routine_id", routine.id)
        .order("sort_order");
      if (error) throw error;
      return (data || []) as Workout[];
    },
  });

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
        ← Voltar
      </button>
      <h2 className="text-xl font-display font-bold text-foreground mb-4">{routine.name}</h2>

      <div className="space-y-2">
        {workouts.map((workout, i) => (
          <motion.button
            key={workout.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectWorkout(workout)}
            className="w-full bg-card border border-border rounded-xl p-4 flex items-center gap-3 hover:border-primary/30 transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-xs font-bold text-foreground tabular-nums">
              {i + 1}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">{workout.name}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function WorkoutExecution({ workout, onBack }: { workout: Workout; onBack: () => void }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);

  const { data: exercises = [] } = useQuery({
    queryKey: ["exercises", workout.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exercises")
        .select("*")
        .eq("workout_id", workout.id)
        .order("sort_order");
      if (error) throw error;
      return (data || []) as Exercise[];
    },
  });

  // Fetch all logs for these exercises for today
  const { data: logs = [] } = useQuery({
    queryKey: ["exercise-logs", workout.id, user?.id],
    queryFn: async () => {
      const exerciseIds = exercises.map((e) => e.id);
      if (exerciseIds.length === 0) return [];
      const today = new Date().toISOString().split("T")[0];
      const { data, error } = await supabase
        .from("exercise_logs")
        .select("*")
        .eq("student_id", user!.id)
        .in("exercise_id", exerciseIds)
        .gte("logged_at", today);
      if (error) throw error;
      return (data || []) as ExerciseLog[];
    },
    enabled: exercises.length > 0 && !!user,
  });

  const upsertLog = useMutation({
    mutationFn: async (log: { exercise_id: string; set_number: number; load_kg?: number; reps_done?: number; completed: boolean }) => {
      // Check if log exists
      const existing = logs.find((l) => l.exercise_id === log.exercise_id && l.set_number === log.set_number);
      if (existing) {
        const { error } = await supabase
          .from("exercise_logs")
          .update({ load_kg: log.load_kg, reps_done: log.reps_done, completed: log.completed })
          .eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("exercise_logs")
          .insert({ ...log, student_id: user!.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exercise-logs", workout.id] });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
        ← Voltar
      </button>
      <h2 className="text-xl font-display font-bold text-foreground mb-1">{workout.name}</h2>
      <p className="text-xs text-muted-foreground mb-4">{exercises.length} exercício(s)</p>

      <div className="space-y-3">
        {exercises.map((exercise) => {
          const isExpanded = expandedExercise === exercise.id;
          const exerciseLogs = logs.filter((l) => l.exercise_id === exercise.id);
          const completedSets = exerciseLogs.filter((l) => l.completed).length;
          const embedUrl = exercise.video_url ? getYouTubeEmbedUrl(exercise.video_url) : null;

          return (
            <div key={exercise.id} className="bg-card border border-border rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedExercise(isExpanded ? null : exercise.id)}
                className="w-full p-4 flex items-center gap-3 text-left"
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums",
                  completedSets === exercise.sets ? "bg-primary/20 text-primary" : "bg-secondary text-foreground"
                )}>
                  {completedSets}/{exercise.sets}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{exercise.name}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {exercise.sets}x{exercise.reps} · {exercise.load_kg ? `${exercise.load_kg}kg` : "—"} · <Clock className="w-3 h-3 inline" /> {exercise.rest_seconds}s
                  </p>
                </div>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="px-4 pb-4 space-y-3">
                      {/* Video */}
                      {embedUrl && (
                        <div className="aspect-video rounded-lg overflow-hidden bg-secondary">
                          <iframe src={embedUrl} className="w-full h-full" allowFullScreen title={exercise.name} />
                        </div>
                      )}

                      {/* Notes */}
                      {exercise.notes && (
                        <div className="flex items-start gap-2 p-2 bg-secondary/50 rounded-lg">
                          <MessageSquare className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-muted-foreground">{exercise.notes}</p>
                        </div>
                      )}

                      {/* Sets */}
                      <div className="space-y-2">
                        <div className="grid grid-cols-[40px_1fr_1fr_40px] gap-2 text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-1">
                          <span>Série</span>
                          <span>Carga (kg)</span>
                          <span>Reps</span>
                          <span>✓</span>
                        </div>
                        {Array.from({ length: exercise.sets }, (_, i) => {
                          const log = exerciseLogs.find((l) => l.set_number === i + 1);
                          return (
                            <SetRow
                              key={i}
                              setNumber={i + 1}
                              suggestedLoad={exercise.load_kg}
                              suggestedReps={exercise.reps}
                              log={log}
                              onUpdate={(values) =>
                                upsertLog.mutate({
                                  exercise_id: exercise.id,
                                  set_number: i + 1,
                                  ...values,
                                })
                              }
                            />
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SetRow({
  setNumber,
  suggestedLoad,
  suggestedReps,
  log,
  onUpdate,
}: {
  setNumber: number;
  suggestedLoad: number | null;
  suggestedReps: string;
  log?: ExerciseLog;
  onUpdate: (values: { load_kg?: number; reps_done?: number; completed: boolean }) => void;
}) {
  const [loadKg, setLoadKg] = useState(log?.load_kg?.toString() || suggestedLoad?.toString() || "");
  const [repsDone, setRepsDone] = useState(log?.reps_done?.toString() || "");
  const completed = log?.completed || false;

  const inputClass = "w-full h-8 px-2 bg-secondary border border-border rounded-md text-sm text-foreground tabular-nums focus:outline-none focus:ring-1 focus:ring-primary text-center";

  return (
    <div className={cn(
      "grid grid-cols-[40px_1fr_1fr_40px] gap-2 items-center",
      completed && "opacity-60"
    )}>
      <span className="text-xs font-bold text-center text-muted-foreground tabular-nums">{setNumber}</span>
      <input
        type="number"
        step="0.5"
        value={loadKg}
        onChange={(e) => setLoadKg(e.target.value)}
        placeholder={suggestedLoad?.toString() || "—"}
        className={inputClass}
      />
      <input
        type="number"
        value={repsDone}
        onChange={(e) => setRepsDone(e.target.value)}
        placeholder={suggestedReps}
        className={inputClass}
      />
      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={() =>
          onUpdate({
            load_kg: loadKg ? parseFloat(loadKg) : undefined,
            reps_done: repsDone ? parseInt(repsDone) : undefined,
            completed: !completed,
          })
        }
        className={cn(
          "w-8 h-8 rounded-md flex items-center justify-center transition-colors",
          completed ? "bg-primary text-primary-foreground" : "bg-secondary border border-border"
        )}
      >
        <Check className="w-4 h-4" />
      </motion.button>
    </div>
  );
}
