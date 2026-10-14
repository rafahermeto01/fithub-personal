import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Check, Dumbbell, Clock, MessageSquare, Play, Square, Timer, Star, X, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Routine, Workout, Exercise, ExerciseLog } from "@/types/workout";
import AppLayout from "@/components/AppLayout";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { getVideoSrc } from "@/lib/video-utils";

// ─── Exercise Video Player ──────────────────────────────────────────
function ExerciseVideoModal({ video, exerciseName }: { video: { type: "mp4" | "youtube" | null; src: string | null }; exerciseName: string }) {
  const [open, setOpen] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (!video.src || !video.type) return null;

  return (
    <>
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary/10 text-primary rounded-lg text-xs font-semibold hover:bg-primary/20 transition-colors"
      >
        <Play className="w-4 h-4" />
        Ver demonstração
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/80 flex items-end sm:items-center justify-center"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-card rounded-t-2xl sm:rounded-2xl p-4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-foreground truncate pr-2">{exerciseName}</p>
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg bg-secondary hover:bg-muted transition-colors z-10"
                >
                  <X className="w-4 h-4 text-foreground" />
                </button>
              </div>

              {hasError ? (
                <div className="aspect-video rounded-xl bg-secondary flex flex-col items-center justify-center gap-3 p-4">
                  <p className="text-xs text-muted-foreground text-center">Não foi possível carregar o vídeo</p>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(exerciseName + " exercise")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Ver demonstração no YouTube
                  </a>
                </div>
              ) : video.type === "youtube" ? (
                <div className="aspect-video rounded-xl overflow-hidden bg-secondary">
                  <iframe src={video.src} className="w-full h-full" allowFullScreen title={exerciseName} />
                </div>
              ) : (
                <video
                  src={video.src}
                  controls
                  autoPlay
                  loop
                  playsInline
                  crossOrigin="anonymous"
                  className="w-full rounded-xl bg-black"
                  style={{ aspectRatio: "16/9" }}
                  onError={() => {
                    console.error("Video failed to load:", video.src);
                    setHasError(true);
                  }}
                >
                  Seu navegador não suporta reprodução de vídeo.
                </video>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// ─── Rest Timer Hook ─────────────────────────────────────────────────
function useRestTimer() {
  const [restSeconds, setRestSeconds] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<AudioContext | null>(null);

  const startRest = useCallback((seconds: number) => {
    setRestSeconds(seconds);
    setIsResting(true);
  }, []);

  const stopRest = useCallback(() => {
    setRestSeconds(0);
    setIsResting(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (!isResting) return;
    intervalRef.current = setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          setIsResting(false);
          // Sound alert
          try {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 880;
            gain.gain.value = 0.3;
            osc.start();
            osc.stop(ctx.currentTime + 0.3);
            setTimeout(() => {
              const osc2 = ctx.createOscillator();
              const gain2 = ctx.createGain();
              osc2.connect(gain2);
              gain2.connect(ctx.destination);
              osc2.frequency.value = 1100;
              gain2.gain.value = 0.3;
              osc2.start();
              osc2.stop(ctx.currentTime + 0.3);
            }, 350);
          } catch {}
          // Vibration
          try { navigator.vibrate?.([200, 100, 200]); } catch {}
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isResting]);

  return { restSeconds, isResting, startRest, stopRest };
}

// ─── Workout Timer Hook ──────────────────────────────────────────────
function useWorkoutTimer() {
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback(() => {
    setStartedAt(new Date());
    setIsRunning(true);
    setElapsed(0);
  }, []);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    return { startedAt, finishedAt: new Date(), duration: elapsed };
  }, [startedAt, elapsed]);

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => setElapsed((p) => p + 1), 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning]);

  return { elapsed, isRunning, startedAt, start, stop };
}

// ─── Main Page ───────────────────────────────────────────────────────
export default function StudentWorkoutsPage() {
  const { user } = useAuth();
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(null);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);

  const { data: routines = [], isLoading } = useQuery({
    queryKey: ["student-routines", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("routines").select("*").eq("student_id", user!.id).eq("is_active", true).order("sort_order");
      if (error) throw error;
      return (data || []) as Routine[];
    },
    enabled: !!user,
  });

  if (selectedWorkout && selectedRoutine) {
    return (
      <AppLayout>
        <WorkoutExecution workout={selectedWorkout} onBack={() => setSelectedWorkout(null)} />
      </AppLayout>
    );
  }
  if (selectedRoutine) {
    return (
      <AppLayout>
        <RoutineWorkouts routine={selectedRoutine} onBack={() => setSelectedRoutine(null)} onSelectWorkout={setSelectedWorkout} />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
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
              <motion.button key={routine.id} whileTap={{ scale: 0.98 }} onClick={() => setSelectedRoutine(routine)}
                className="w-full bg-card border border-border rounded-xl p-4 flex items-center gap-3 hover:border-primary/30 transition-colors text-left">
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

// ─── Routine Workouts ────────────────────────────────────────────────
function RoutineWorkouts({ routine, onBack, onSelectWorkout }: { routine: Routine; onBack: () => void; onSelectWorkout: (w: Workout) => void }) {
  const { data: workouts = [] } = useQuery({
    queryKey: ["workouts", routine.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("workouts").select("*").eq("routine_id", routine.id).order("sort_order");
      if (error) throw error;
      return (data || []) as Workout[];
    },
  });

  return (
    <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">← Voltar</button>
      <h2 className="text-xl font-display font-bold text-foreground mb-4">{routine.name}</h2>
      <div className="space-y-2">
        {workouts.map((workout, i) => (
          <motion.button key={workout.id} whileTap={{ scale: 0.98 }} onClick={() => onSelectWorkout(workout)}
            className="w-full bg-card border border-border rounded-xl p-4 flex items-center gap-3 hover:border-primary/30 transition-colors text-left">
            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-xs font-bold text-foreground tabular-nums">{i + 1}</div>
            <div className="flex-1"><p className="text-sm font-medium text-foreground">{workout.name}</p></div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ─── Workout Execution ───────────────────────────────────────────────
function WorkoutExecution({ workout, onBack }: { workout: Workout; onBack: () => void }) {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const workoutTimer = useWorkoutTimer();
  const restTimer = useRestTimer();

  const { data: exercises = [] } = useQuery({
    queryKey: ["exercises", workout.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("exercises").select("*").eq("workout_id", workout.id).order("sort_order");
      if (error) throw error;
      return (data || []) as Exercise[];
    },
  });

  const { data: logs = [] } = useQuery({
    queryKey: ["exercise-logs", workout.id, user?.id],
    queryFn: async () => {
      const exerciseIds = exercises.map((e) => e.id);
      if (exerciseIds.length === 0) return [];
      const today = new Date().toISOString().split("T")[0];
      const { data, error } = await supabase
        .from("exercise_logs").select("*").eq("student_id", user!.id).in("exercise_id", exerciseIds).gte("logged_at", today);
      if (error) throw error;
      return (data || []) as ExerciseLog[];
    },
    enabled: exercises.length > 0 && !!user,
  });

  const upsertLog = useMutation({
    mutationFn: async (log: { exercise_id: string; set_number: number; load_kg?: number; reps_done?: number; completed: boolean; rest_seconds?: number }) => {
      const existing = logs.find((l) => l.exercise_id === log.exercise_id && l.set_number === log.set_number);
      if (existing) {
        const { error } = await supabase.from("exercise_logs")
          .update({ load_kg: log.load_kg, reps_done: log.reps_done, completed: log.completed }).eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("exercise_logs").insert({ ...log, student_id: user!.id });
        if (error) throw error;
      }
      // Start rest timer if completing a set
      if (log.completed && log.rest_seconds && log.rest_seconds > 0) {
        restTimer.startRest(log.rest_seconds);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["exercise-logs", workout.id] }),
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const handleFinish = () => {
    if (!workoutTimer.isRunning) return;
    workoutTimer.stop();
    restTimer.stopRest();
    setShowFeedback(true);
  };

  // Find trainer_id from routine
  const { data: routineData } = useQuery({
    queryKey: ["routine-for-workout", workout.routine_id],
    queryFn: async () => {
      const { data } = await supabase.from("routines").select("trainer_id").eq("id", workout.routine_id).single();
      return data;
    },
  });

  return (
    <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
      {/* Sticky Rest Timer */}
      <AnimatePresence>
        {restTimer.isResting && (
          <motion.div
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-b border-primary/30 px-4 py-3 lg:pl-64"
          >
            <div className="max-w-5xl mx-auto flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Timer className="w-5 h-5 text-primary animate-pulse-glow" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Descanso</p>
                  <p className="text-2xl font-display font-bold text-primary tabular-nums">{formatTime(restTimer.restSeconds)}</p>
                </div>
              </div>
              <motion.button whileTap={{ scale: 0.95 }} onClick={restTimer.stopRest}
                className="h-8 px-3 text-xs font-medium text-muted-foreground bg-secondary rounded-lg hover:text-foreground transition-colors">
                Pular
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <button onClick={() => { if (workoutTimer.isRunning) { if (!confirm("Tem certeza que deseja sair? O treino será perdido.")) return; } onBack(); }}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">← Voltar</button>

      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-display font-bold text-foreground">{workout.name}</h2>
          <p className="text-xs text-muted-foreground">{exercises.length} exercício(s)</p>
        </div>

        {/* Workout Timer Display */}
        {workoutTimer.isRunning && (
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Tempo</p>
            <p className="text-lg font-display font-bold text-foreground tabular-nums">{formatTime(workoutTimer.elapsed)}</p>
          </div>
        )}
      </div>

      {/* Start / Finish Buttons */}
      {!workoutTimer.isRunning && !workoutTimer.startedAt && (
        <motion.button whileTap={{ scale: 0.95 }} onClick={workoutTimer.start}
          className="w-full h-12 bg-primary text-primary-foreground font-semibold text-sm rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity mb-4">
          <Play className="w-5 h-5" /> Iniciar Treino
        </motion.button>
      )}

      {workoutTimer.isRunning && (
        <motion.button whileTap={{ scale: 0.95 }} onClick={handleFinish}
          className="w-full h-12 bg-destructive text-destructive-foreground font-semibold text-sm rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity mb-4">
          <Square className="w-4 h-4" /> Finalizar Treino
        </motion.button>
      )}

      {/* Exercises */}
      <div className={cn("space-y-3", !workoutTimer.isRunning && !workoutTimer.startedAt && "opacity-50 pointer-events-none")}>
        {exercises.map((exercise) => {
          const isExpanded = expandedExercise === exercise.id;
          const exerciseLogs = logs.filter((l) => l.exercise_id === exercise.id);
          const isDone = exerciseLogs.some((l) => l.completed);
          const video = getVideoSrc(exercise.video_url);

          const toggleDone = () => {
            upsertLog.mutate({ exercise_id: exercise.id, set_number: 1, completed: !isDone });
          };

          return (
            <div key={exercise.id} className={cn("bg-card border rounded-xl overflow-hidden transition-colors", isDone ? "border-primary/40" : "border-border")}>
              <div className="flex items-center gap-3 p-4">
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={toggleDone}
                  className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-colors shrink-0",
                    isDone ? "bg-primary text-primary-foreground" : "bg-secondary border border-border")}
                >
                  <Check className="w-4 h-4" />
                </motion.button>
                <button onClick={() => setExpandedExercise(isExpanded ? null : exercise.id)} className="flex-1 min-w-0 text-left">
                  <p className={cn("text-sm font-medium", isDone ? "text-muted-foreground line-through" : "text-foreground")}>{exercise.name}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {exercise.sets}x{exercise.reps} · {exercise.load_kg ? `${exercise.load_kg}kg` : "—"} · <Clock className="w-3 h-3 inline" /> {exercise.rest_seconds}s
                  </p>
                </button>
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="px-4 pb-4 space-y-3">
                      <ExerciseVideoModal video={video} exerciseName={exercise.name} />
                      {exercise.notes && (
                        <div className="flex items-start gap-2 p-2 bg-secondary/50 rounded-lg">
                          <MessageSquare className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-muted-foreground">{exercise.notes}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Feedback Modal */}
      <AnimatePresence>
        {showFeedback && (
          <FeedbackModal
            workout={workout}
            trainerId={routineData?.trainer_id || ""}
            startedAt={workoutTimer.startedAt!}
            elapsed={workoutTimer.elapsed}
            exercises={exercises}
            onClose={() => { setShowFeedback(false); onBack(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Feedback Modal ──────────────────────────────────────────────────
function FeedbackModal({
  workout, trainerId, startedAt, elapsed, exercises, onClose,
}: {
  workout: Workout; trainerId: string; startedAt: Date; elapsed: number; exercises: Exercise[]; onClose: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(3);
  const [feedbackText, setFeedbackText] = useState("");
  const [saving, setSaving] = useState(false);
  const finishedAt = useRef(new Date());

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const { error } = await supabase.from("workout_sessions").insert({
        student_id: user!.id,
        trainer_id: trainerId,
        workout_id: workout.id,
        started_at: startedAt.toISOString(),
        finished_at: finishedAt.current.toISOString(),
        completed_at: finishedAt.current.toISOString(),
        duration_seconds: elapsed,
        difficulty_rating: rating,
        feedback_text: feedbackText || null,
      });
      if (error) throw error;

      // Update last_workout_at on profile
      await supabase.from("profiles").update({ last_workout_at: finishedAt.current.toISOString() }).eq("id", user!.id);

      // Clear the temporary exercise checks so the next session starts fresh
      const exerciseIds = exercises.map(e => e.id);
      if (exerciseIds.length > 0) {
        await supabase.from("exercise_logs").delete().eq("student_id", user!.id).in("exercise_id", exerciseIds);
      }

      // ─── GymRats-style: Award challenge points & auto-post ───
      try {
        // Find all challenges the user is a member of
        const { data: memberships } = await supabase
          .from("challenge_members")
          .select("id, challenge_id, points")
          .eq("user_id", user!.id);

        if (memberships && memberships.length > 0) {
          const challengeIds = memberships.map(m => m.challenge_id);
          // Only award points for active challenges
          const { data: activeChallenges } = await supabase
            .from("challenges")
            .select("id, scoring_type")
            .in("id", challengeIds)
            .eq("status", "active");

          if (activeChallenges) {
            for (const challenge of activeChallenges) {
              const membership = memberships.find(m => m.challenge_id === challenge.id);
              if (!membership) continue;

              // Calculate points based on scoring type (GymRats rules)
              let pointsToAdd = 1; // Default: 1 point per workout
              if (challenge.scoring_type === "minutes") {
                pointsToAdd = Math.max(1, Math.floor(elapsed / 60));
              }

              // Increment points
              await supabase
                .from("challenge_members")
                .update({ points: (membership.points || 0) + pointsToAdd })
                .eq("id", membership.id);

              // Auto-post in challenge feed
              await supabase.from("challenge_posts").insert({
                challenge_id: challenge.id,
                user_id: user!.id,
                title: `Completou: ${workout.name} 💪 (${formatTime(elapsed)})`,
                workout_duration_seconds: elapsed,
                workout_type: workout.name,
              });
            }
          }
        }
      } catch (challengeErr) {
        // Non-blocking: don't fail the workout save if challenge update fails
        console.error("Challenge points error:", challengeErr);
      }

      queryClient.invalidateQueries({ queryKey: ["dashboard-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-students"] });
      queryClient.invalidateQueries({ queryKey: ["student-routines"] });
      queryClient.invalidateQueries({ queryKey: ["workout-logs"] });
      queryClient.invalidateQueries({ queryKey: ["challenge-posts"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });

      toast({ title: "Treino finalizado! 💪", description: `Duração: ${formatTime(elapsed)}` });
      onClose();
    } catch (e: any) {
      toast({ title: "Erro ao salvar", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-card border border-border rounded-xl p-6 w-full max-w-sm max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-display font-bold text-foreground">Treino Concluído! 🎉</h3>
          <button onClick={onClose} className="p-1 text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-secondary rounded-lg p-3 text-center">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Duração</p>
            <p className="text-lg font-display font-bold text-foreground tabular-nums">{formatTime(elapsed)}</p>
          </div>
          <div className="bg-secondary rounded-lg p-3 text-center">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Treino</p>
            <p className="text-sm font-medium text-foreground truncate">{workout.name}</p>
          </div>
        </div>

        {/* Difficulty Rating */}
        <div className="mb-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Dificuldade</p>
          <div className="flex gap-2 justify-center">
            {[1, 2, 3, 4, 5].map((n) => (
              <motion.button
                key={n}
                whileTap={{ scale: 0.85 }}
                onClick={() => setRating(n)}
                className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                  n <= rating ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                )}
              >
                <Star className={cn("w-5 h-5", n <= rating && "fill-current")} />
              </motion.button>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground mt-1">
            {rating === 1 && "Muito fácil"}
            {rating === 2 && "Fácil"}
            {rating === 3 && "Moderado"}
            {rating === 4 && "Difícil"}
            {rating === 5 && "Muito difícil"}
          </p>
        </div>

        {/* Feedback Text */}
        <div className="mb-5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Observações (opcional)</p>
          <textarea
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            placeholder="Como você se sentiu? Alguma dor?"
            rows={3}
            className="w-full px-3 py-2 bg-secondary border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          />
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleSubmit}
          disabled={saving}
          className="w-full h-11 bg-primary text-primary-foreground font-semibold text-sm rounded-lg flex items-center justify-center hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {saving ? "Salvando..." : "Salvar Treino"}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

