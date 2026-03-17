import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Routine, Workout, Exercise } from "@/types/workout";
import { useToast } from "@/hooks/use-toast";

export function useRoutines(studentId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["routines", studentId || user?.id],
    queryFn: async () => {
      let query = supabase
        .from("routines")
        .select("*")
        .order("sort_order", { ascending: true });
      if (studentId) query = query.eq("student_id", studentId);
      else query = query.eq("trainer_id", user!.id);
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as Routine[];
    },
    enabled: !!user,
  });
}

export function useWorkouts(routineId: string) {
  return useQuery({
    queryKey: ["workouts", routineId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("workouts")
        .select("*")
        .eq("routine_id", routineId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data || []) as Workout[];
    },
    enabled: !!routineId,
  });
}

export function useExercises(workoutId: string) {
  return useQuery({
    queryKey: ["exercises", workoutId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exercises")
        .select("*")
        .eq("workout_id", workoutId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data || []) as Exercise[];
    },
    enabled: !!workoutId,
  });
}

export function useWorkoutMutations() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createRoutine = useMutation({
    mutationFn: async ({ studentId, name, description }: { studentId: string; name: string; description?: string }) => {
      const { data, error } = await supabase
        .from("routines")
        .insert({ trainer_id: user!.id, student_id: studentId, name, description: description || null })
        .select()
        .single();
      if (error) throw error;
      return data as Routine;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["routines"] });
      toast({ title: "Rotina criada!" });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const createWorkout = useMutation({
    mutationFn: async ({ routineId, name, description }: { routineId: string; name: string; description?: string }) => {
      const { data, error } = await supabase
        .from("workouts")
        .insert({ routine_id: routineId, trainer_id: user!.id, name, description: description || null })
        .select()
        .single();
      if (error) throw error;
      return data as Workout;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["workouts", data.routine_id] });
      toast({ title: "Treino criado!" });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const createExercise = useMutation({
    mutationFn: async (exercise: Omit<Exercise, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("exercises")
        .insert(exercise)
        .select()
        .single();
      if (error) throw error;
      return data as Exercise;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["exercises", data.workout_id] });
      toast({ title: "Exercício adicionado!" });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const updateExercise = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Exercise> & { id: string }) => {
      const { data, error } = await supabase
        .from("exercises")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as Exercise;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["exercises", data.workout_id] });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const deleteExercise = useMutation({
    mutationFn: async ({ id, workoutId }: { id: string; workoutId: string }) => {
      const { error } = await supabase.from("exercises").delete().eq("id", id);
      if (error) throw error;
      return workoutId;
    },
    onSuccess: (workoutId) => {
      queryClient.invalidateQueries({ queryKey: ["exercises", workoutId] });
      toast({ title: "Exercício removido." });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const deleteWorkout = useMutation({
    mutationFn: async ({ id, routineId }: { id: string; routineId: string }) => {
      const { error } = await supabase.from("workouts").delete().eq("id", id);
      if (error) throw error;
      return routineId;
    },
    onSuccess: (routineId) => {
      queryClient.invalidateQueries({ queryKey: ["workouts", routineId] });
      toast({ title: "Treino removido." });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const deleteRoutine = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("routines").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["routines"] });
      toast({ title: "Rotina removida." });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const cloneWorkout = useMutation({
    mutationFn: async ({ workoutId, targetRoutineId }: { workoutId: string; targetRoutineId: string }) => {
      // Fetch workout
      const { data: workout, error: wErr } = await supabase
        .from("workouts").select("*").eq("id", workoutId).single();
      if (wErr) throw wErr;
      // Fetch exercises
      const { data: exercises, error: eErr } = await supabase
        .from("exercises").select("*").eq("workout_id", workoutId).order("sort_order");
      if (eErr) throw eErr;
      // Create new workout
      const { data: newWorkout, error: nwErr } = await supabase
        .from("workouts")
        .insert({
          routine_id: targetRoutineId,
          trainer_id: user!.id,
          name: `${workout.name} (cópia)`,
          description: workout.description,
          sort_order: workout.sort_order,
        })
        .select()
        .single();
      if (nwErr) throw nwErr;
      // Clone exercises
      if (exercises && exercises.length > 0) {
        const newExercises = exercises.map((ex: any) => ({
          workout_id: newWorkout.id,
          trainer_id: user!.id,
          name: ex.name,
          sets: ex.sets,
          reps: ex.reps,
          load_kg: ex.load_kg,
          rest_seconds: ex.rest_seconds,
          notes: ex.notes,
          video_url: ex.video_url,
          sort_order: ex.sort_order,
        }));
        const { error: ceErr } = await supabase.from("exercises").insert(newExercises);
        if (ceErr) throw ceErr;
      }
      return newWorkout;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["workouts", data.routine_id] });
      toast({ title: "Treino clonado!" });
    },
    onError: (e: any) => toast({ title: "Erro ao clonar", description: e.message, variant: "destructive" }),
  });

  const cloneRoutine = useMutation({
    mutationFn: async ({ routineId, targetStudentId }: { routineId: string; targetStudentId: string }) => {
      // Fetch routine
      const { data: routine, error: rErr } = await supabase
        .from("routines").select("*").eq("id", routineId).single();
      if (rErr) throw rErr;
      // Create new routine
      const { data: newRoutine, error: nrErr } = await supabase
        .from("routines")
        .insert({
          trainer_id: user!.id,
          student_id: targetStudentId,
          name: `${routine.name} (cópia)`,
          description: routine.description,
        })
        .select()
        .single();
      if (nrErr) throw nrErr;
      // Fetch workouts
      const { data: workouts, error: wErr } = await supabase
        .from("workouts").select("*").eq("routine_id", routineId).order("sort_order");
      if (wErr) throw wErr;
      // Clone each workout and its exercises
      for (const workout of (workouts || [])) {
        const { data: newWorkout, error: nwErr } = await supabase
          .from("workouts")
          .insert({
            routine_id: newRoutine.id,
            trainer_id: user!.id,
            name: workout.name,
            description: workout.description,
            sort_order: workout.sort_order,
          })
          .select()
          .single();
        if (nwErr) throw nwErr;
        const { data: exercises } = await supabase
          .from("exercises").select("*").eq("workout_id", workout.id).order("sort_order");
        if (exercises && exercises.length > 0) {
          await supabase.from("exercises").insert(
            exercises.map((ex: any) => ({
              workout_id: newWorkout.id,
              trainer_id: user!.id,
              name: ex.name,
              sets: ex.sets,
              reps: ex.reps,
              load_kg: ex.load_kg,
              rest_seconds: ex.rest_seconds,
              notes: ex.notes,
              video_url: ex.video_url,
              sort_order: ex.sort_order,
            }))
          );
        }
      }
      return newRoutine;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["routines"] });
      toast({ title: "Rotina clonada!" });
    },
    onError: (e: any) => toast({ title: "Erro ao clonar", description: e.message, variant: "destructive" }),
  });

  const reorderExercises = useMutation({
    mutationFn: async ({ exercises, workoutId }: { exercises: { id: string; sort_order: number }[]; workoutId: string }) => {
      for (const ex of exercises) {
        await supabase.from("exercises").update({ sort_order: ex.sort_order }).eq("id", ex.id);
      }
      return workoutId;
    },
    onSuccess: (workoutId) => {
      queryClient.invalidateQueries({ queryKey: ["exercises", workoutId] });
    },
  });

  return {
    createRoutine, createWorkout, createExercise, updateExercise, deleteExercise,
    deleteWorkout, deleteRoutine, cloneWorkout, cloneRoutine, reorderExercises,
  };
}
