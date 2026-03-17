import { useState, useCallback } from "react";
import { Plus, ArrowLeft, Copy, Trash2, GripVertical, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Routine, Workout, Exercise } from "@/types/workout";
import { useWorkouts, useExercises, useWorkoutMutations } from "@/hooks/useWorkouts";
import ExerciseForm from "./ExerciseForm";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

interface Props {
  routine: Routine;
  onBack: () => void;
  students: { id: string; full_name: string | null }[];
}

function SortableExerciseItem({
  exercise,
  onDelete,
  onUpdate,
}: {
  exercise: Exercise;
  onDelete: () => void;
  onUpdate: (updates: Partial<Exercise>) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: exercise.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="bg-secondary/50 border border-border rounded-lg p-3">
      <div className="flex items-center gap-2">
        <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 touch-none">
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">{exercise.name}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {exercise.sets}x{exercise.reps} · {exercise.load_kg ? `${exercise.load_kg}kg` : "—"} · {exercise.rest_seconds}s descanso
          </p>
        </div>
        <button onClick={() => setExpanded(!expanded)} className="p-1">
          {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
        <button onClick={onDelete} className="p-1 hover:bg-destructive/10 rounded">
          <Trash2 className="w-3.5 h-3.5 text-destructive" />
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mt-3"
          >
            <ExerciseForm exercise={exercise} onSave={onUpdate} mode="edit" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function TrainerWorkoutEditor({ routine, onBack, students }: Props) {
  const { user } = useAuth();
  const { data: workouts = [], isLoading: loadingWorkouts } = useWorkouts(routine.id);
  const { createWorkout, deleteWorkout, cloneWorkout, createExercise, updateExercise, deleteExercise, reorderExercises } = useWorkoutMutations();
  const [newWorkoutName, setNewWorkoutName] = useState("");
  const [expandedWorkout, setExpandedWorkout] = useState<string | null>(null);
  const [showExerciseForm, setShowExerciseForm] = useState<string | null>(null);

  const handleCreateWorkout = () => {
    if (!newWorkoutName.trim()) return;
    createWorkout.mutate(
      { routineId: routine.id, name: newWorkoutName.trim() },
      { onSuccess: () => setNewWorkoutName("") }
    );
  };

  return (
    <div>
      {/* Header */}
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-3">
        <ArrowLeft className="w-4 h-4" />
        Voltar para rotinas
      </button>

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-display font-bold text-foreground">{routine.name}</h3>
      </div>

      {/* Add Workout */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Nome do treino (ex: Treino 1 - Peito/Tríceps)"
          value={newWorkoutName}
          onChange={(e) => setNewWorkoutName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreateWorkout()}
          className="flex-1 h-9 px-3 bg-secondary border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleCreateWorkout}
          disabled={createWorkout.isPending || !newWorkoutName.trim()}
          className="h-9 px-3 bg-primary text-primary-foreground font-semibold text-xs rounded-lg disabled:opacity-50 flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Treino
        </motion.button>
      </div>

      {/* Workouts List */}
      <div className="space-y-3">
        {workouts.map((workout) => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            isExpanded={expandedWorkout === workout.id}
            onToggle={() => setExpandedWorkout(expandedWorkout === workout.id ? null : workout.id)}
            onDelete={() => {
              if (confirm("Remover este treino?")) deleteWorkout.mutate({ id: workout.id, routineId: routine.id });
            }}
            onClone={() => cloneWorkout.mutate({ workoutId: workout.id, targetRoutineId: routine.id })}
            showExerciseForm={showExerciseForm === workout.id}
            onToggleExerciseForm={() => setShowExerciseForm(showExerciseForm === workout.id ? null : workout.id)}
            trainerId={user!.id}
            createExercise={createExercise}
            updateExercise={updateExercise}
            deleteExercise={deleteExercise}
            reorderExercises={reorderExercises}
          />
        ))}
      </div>

      {!loadingWorkouts && workouts.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8">
          <p className="text-sm text-muted-foreground">Adicione treinos a esta rotina.</p>
        </div>
      )}
    </div>
  );
}

function WorkoutCard({
  workout,
  isExpanded,
  onToggle,
  onDelete,
  onClone,
  showExerciseForm,
  onToggleExerciseForm,
  trainerId,
  createExercise,
  updateExercise,
  deleteExercise,
  reorderExercises,
}: {
  workout: Workout;
  isExpanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
  onClone: () => void;
  showExerciseForm: boolean;
  onToggleExerciseForm: () => void;
  trainerId: string;
  createExercise: any;
  updateExercise: any;
  deleteExercise: any;
  reorderExercises: any;
}) {
  const { data: exercises = [] } = useExercises(workout.id);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (over && active.id !== over.id) {
        const oldIndex = exercises.findIndex((e) => e.id === active.id);
        const newIndex = exercises.findIndex((e) => e.id === over.id);
        const reordered = arrayMove(exercises, oldIndex, newIndex);
        const updates = reordered.map((ex, i) => ({ id: ex.id, sort_order: i }));
        reorderExercises.mutate({ exercises: updates, workoutId: workout.id });
      }
    },
    [exercises, reorderExercises, workout.id]
  );

  const handleCreateExercise = (values: any) => {
    createExercise.mutate(
      {
        workout_id: workout.id,
        trainer_id: trainerId,
        name: values.name,
        sets: values.sets,
        reps: values.reps,
        load_kg: values.load_kg || null,
        rest_seconds: values.rest_seconds,
        notes: values.notes || null,
        video_url: values.video_url || null,
        sort_order: exercises.length,
      },
      { onSuccess: () => onToggleExerciseForm() }
    );
  };

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      {/* Workout Header */}
      <div className="flex items-center justify-between p-4">
        <button onClick={onToggle} className="flex items-center gap-3 flex-1 text-left">
          <div>
            <p className="text-sm font-medium text-foreground">{workout.name}</p>
            <p className="text-xs text-muted-foreground">{exercises.length} exercício(s)</p>
          </div>
          {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground ml-auto" /> : <ChevronDown className="w-4 h-4 text-muted-foreground ml-auto" />}
        </button>
        <div className="flex items-center gap-1 ml-2">
          <button onClick={onClone} className="p-1.5 rounded-md hover:bg-secondary transition-colors" title="Clonar treino">
            <Copy className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
          <button onClick={onDelete} className="p-1.5 rounded-md hover:bg-destructive/10 transition-colors" title="Remover">
            <Trash2 className="w-3.5 h-3.5 text-destructive" />
          </button>
        </div>
      </div>

      {/* Exercises */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-2">
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={exercises.map((e) => e.id)} strategy={verticalListSortingStrategy}>
                  {exercises.map((exercise) => (
                    <SortableExerciseItem
                      key={exercise.id}
                      exercise={exercise}
                      onDelete={() => deleteExercise.mutate({ id: exercise.id, workoutId: workout.id })}
                      onUpdate={(updates) => updateExercise.mutate({ id: exercise.id, ...updates })}
                    />
                  ))}
                </SortableContext>
              </DndContext>

              {/* Add Exercise */}
              {showExerciseForm ? (
                <div className="bg-secondary/50 border border-border rounded-lg p-3">
                  <ExerciseForm onSave={handleCreateExercise} onCancel={onToggleExerciseForm} mode="create" />
                </div>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={onToggleExerciseForm}
                  className="w-full h-9 border border-dashed border-border rounded-lg flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-primary hover:border-primary/30 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Adicionar Exercício
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
