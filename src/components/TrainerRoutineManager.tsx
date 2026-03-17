import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, ChevronRight, Copy, Trash2, Dumbbell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useRoutines, useWorkoutMutations } from "@/hooks/useWorkouts";
import { Routine } from "@/types/workout";
import TrainerWorkoutEditor from "./TrainerWorkoutEditor";
import { cn } from "@/lib/utils";

interface Props {
  studentId: string;
  studentName: string;
}

export default function TrainerRoutineManager({ studentId, studentName }: Props) {
  const { user } = useAuth();
  const { data: routines = [], isLoading } = useRoutines(studentId);
  const { createRoutine, deleteRoutine, cloneRoutine } = useWorkoutMutations();
  const [newRoutineName, setNewRoutineName] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(null);

  // Fetch other students for clone target
  const { data: students = [] } = useQuery({
    queryKey: ["trainer-students", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name")
        .eq("trainer_id", user!.id)
        .eq("role", "student");
      return data || [];
    },
    enabled: !!user,
  });

  const handleCreateRoutine = () => {
    if (!newRoutineName.trim()) return;
    createRoutine.mutate(
      { studentId, name: newRoutineName.trim() },
      { onSuccess: () => { setNewRoutineName(""); setShowCreate(false); } }
    );
  };

  if (selectedRoutine) {
    return (
      <TrainerWorkoutEditor
        routine={selectedRoutine}
        onBack={() => setSelectedRoutine(null)}
        students={students}
      />
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-display font-bold text-foreground">Rotinas de {studentName}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{routines.length} rotina(s)</p>
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-1.5 h-8 px-3 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:opacity-90 transition-opacity"
        >
          <Plus className="w-3.5 h-3.5" />
          Nova Rotina
        </motion.button>
      </div>

      {/* Create Form */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-3"
          >
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Nome da rotina (ex: Rotina A)"
                value={newRoutineName}
                onChange={(e) => setNewRoutineName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreateRoutine()}
                className="flex-1 h-9 px-3 bg-secondary border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                autoFocus
              />
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleCreateRoutine}
                disabled={createRoutine.isPending}
                className="h-9 px-4 bg-primary text-primary-foreground font-semibold text-xs rounded-lg disabled:opacity-50"
              >
                Criar
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Routines List */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      ) : routines.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8">
          <Dumbbell className="w-6 h-6 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">Nenhuma rotina criada ainda.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {routines.map((routine) => (
            <div
              key={routine.id}
              className="bg-card border border-border rounded-xl p-4 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setSelectedRoutine(routine)}
                  className="flex items-center gap-3 flex-1 text-left"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Dumbbell className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{routine.name}</p>
                    {routine.description && (
                      <p className="text-xs text-muted-foreground">{routine.description}</p>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </button>
                <div className="flex items-center gap-1 ml-2">
                  <button
                    onClick={() => {
                      const targetId = prompt("ID do aluno destino (ou mesmo aluno):", studentId);
                      if (targetId) cloneRoutine.mutate({ routineId: routine.id, targetStudentId: targetId });
                    }}
                    className="p-1.5 rounded-md hover:bg-secondary transition-colors"
                    title="Clonar rotina"
                  >
                    <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Remover esta rotina e todos os treinos?")) {
                        deleteRoutine.mutate(routine.id);
                      }
                    }}
                    className="p-1.5 rounded-md hover:bg-destructive/10 transition-colors"
                    title="Remover rotina"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
