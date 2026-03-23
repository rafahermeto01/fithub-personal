import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X, Library } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Exercise } from "@/types/workout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { translateMuscle, translateEquipment } from "@/utils/translations";

interface LibraryExercise {
  id: string;
  name: string;
  name_pt: string | null;
  muscle_group: string;
  equipment: string | null;
  video_url: string | null;
  source: "global" | "custom";
}

interface Props {
  exercise?: Exercise;
  onSave: (values: any) => void;
  onCancel?: () => void;
  mode: "create" | "edit";
}

export default function ExerciseForm({ exercise, onSave, onCancel, mode }: Props) {
  const { user } = useAuth();
  const [name, setName] = useState(exercise?.name || "");
  const [sets, setSets] = useState(exercise?.sets || 3);
  const [reps, setReps] = useState(exercise?.reps || "12");
  const [loadKg, setLoadKg] = useState(exercise?.load_kg?.toString() || "");
  const [restSeconds, setRestSeconds] = useState(exercise?.rest_seconds || 60);
  const [notes, setNotes] = useState(exercise?.notes || "");
  const [videoUrl, setVideoUrl] = useState(exercise?.video_url || "");
  const [showLibrary, setShowLibrary] = useState(false);
  const [librarySearch, setLibrarySearch] = useState("");
  const [filterGroup, setFilterGroup] = useState("");

  // Fetch global exercises
  const { data: globalExercises = [] } = useQuery({
    queryKey: ["exercise-library"],
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exercise_library")
        .select("id, name, name_pt, category, target_muscles, video_front_male, video_side_male, video_front_female, video_side_female, custom_video_url")
        .order("name");
      if (error) throw error;
      return (data as any[]).map((e) => ({
        id: e.id,
        name: e.name,
        name_pt: e.name_pt && !e.name_pt.startsWith("[REVISAR]") ? e.name_pt : null,
        muscle_group: Array.isArray(e.target_muscles) && e.target_muscles.length > 0 ? e.target_muscles[0] : (e.category || "Outro"),
        equipment: e.category || null,
        video_url: e.custom_video_url || e.video_front_male || e.video_side_male || null,
        source: "global" as const,
      }));
    },
  });

  // Fetch custom exercises
  const { data: customExercises = [] } = useQuery({
    queryKey: ["custom-exercises", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("custom_exercises")
        .select("id, name, muscle_group, equipment, video_url")
        .eq("trainer_id", user!.id)
        .order("muscle_group")
        .order("name");
      if (error) throw error;
      return (data as any[]).map((e) => ({ ...e, name_pt: null, source: "custom" as const }));
    },
  });

  const allExercises: LibraryExercise[] = [...globalExercises, ...customExercises];

  const filteredLibrary = allExercises.filter((ex) => {
    const q = librarySearch.toLowerCase();
    const matchSearch = !librarySearch || ex.name.toLowerCase().includes(q) || (ex.name_pt && ex.name_pt.toLowerCase().includes(q));
    const matchGroup = !filterGroup || ex.muscle_group === filterGroup;
    return matchSearch && matchGroup;
  });

  const muscleGroups = [...new Set(allExercises.map((e) => e.muscle_group))].sort();

  const selectFromLibrary = (ex: LibraryExercise) => {
    setName(ex.name_pt || ex.name);
    if (ex.video_url) setVideoUrl(ex.video_url);
    setShowLibrary(false);
    setLibrarySearch("");
    setFilterGroup("");
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    onSave({
      name,
      sets,
      reps,
      load_kg: loadKg ? parseFloat(loadKg) : null,
      rest_seconds: restSeconds,
      notes: notes || null,
      video_url: videoUrl || null,
    });
  };

  const inputClass = "w-full h-8 px-2 bg-background border border-border rounded-md text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary";
  const labelClass = "text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mb-1 block";

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* Name + Library Button */}
      <div>
        <label className={labelClass}>Nome do Exercício</label>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Supino Reto"
            required
            className={`${inputClass} flex-1`}
            autoFocus={mode === "create"}
          />
          {mode === "create" && (
            <button
              type="button"
              onClick={() => setShowLibrary(!showLibrary)}
              className="h-8 px-2.5 bg-secondary border border-border rounded-md flex items-center gap-1 text-xs text-muted-foreground hover:text-primary hover:border-primary/30 transition-colors shrink-0"
              title="Importar da biblioteca"
            >
              <Library className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Biblioteca</span>
            </button>
          )}
        </div>
      </div>

      {/* Library Picker */}
      <AnimatePresence>
        {showLibrary && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-secondary/50 border border-border rounded-lg p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Biblioteca de Exercícios</p>
                <button type="button" onClick={() => setShowLibrary(false)} className="p-0.5"><X className="w-3.5 h-3.5 text-muted-foreground" /></button>
              </div>
              <div className="flex gap-1.5">
                <div className="relative flex-1">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    value={librarySearch}
                    onChange={(e) => setLibrarySearch(e.target.value)}
                    placeholder="Buscar..."
                    className="w-full h-7 pl-7 pr-2 bg-background border border-border rounded-md text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <select
                  value={filterGroup}
                  onChange={(e) => setFilterGroup(e.target.value)}
                  className="h-7 px-2 bg-background border border-border rounded-md text-xs text-foreground"
                >
                  <option value="">Todos</option>
                  {muscleGroups.map((g) => <option key={g} value={g}>{translateMuscle(g)}</option>)}
                </select>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-0.5">
                {filteredLibrary.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-3">Nenhum exercício encontrado.</p>
                ) : (
                  filteredLibrary.map((ex) => (
                    <button
                      key={`${ex.source}-${ex.id}`}
                      type="button"
                      onClick={() => selectFromLibrary(ex)}
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left hover:bg-background transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-medium text-foreground truncate block">{ex.name_pt || ex.name}</span>
                        {ex.name_pt && <span className="text-[10px] text-muted-foreground truncate block">{ex.name}</span>}
                      </div>
                      <span className="text-[10px] text-muted-foreground shrink-0">{translateEquipment(ex.equipment) || translateMuscle(ex.muscle_group)}</span>
                      {ex.source === "custom" && <span className="text-[9px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full shrink-0">Meu</span>}
                    </button>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-4 gap-2">
        <div>
          <label className={labelClass}>Séries</label>
          <input type="number" value={sets} onChange={(e) => setSets(parseInt(e.target.value) || 0)} min={1} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Reps</label>
          <input type="text" value={reps} onChange={(e) => setReps(e.target.value)} placeholder="12" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Carga (kg)</label>
          <input type="number" step="0.5" value={loadKg} onChange={(e) => setLoadKg(e.target.value)} placeholder="—" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Descanso (s)</label>
          <input type="number" value={restSeconds} onChange={(e) => setRestSeconds(parseInt(e.target.value) || 0)} min={0} className={inputClass} />
        </div>
      </div>

      <div>
        <label className={labelClass}>Vídeo (URL)</label>
        <input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." className={inputClass} />
      </div>

      <div>
        <label className={labelClass}>Observações</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Dicas, variações..."
          rows={2}
          className="w-full px-2 py-1.5 bg-background border border-border rounded-md text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="h-8 px-4 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:opacity-90 transition-opacity"
        >
          {mode === "create" ? "Adicionar" : "Salvar"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="h-8 px-4 text-muted-foreground text-xs rounded-lg hover:bg-secondary transition-colors">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
