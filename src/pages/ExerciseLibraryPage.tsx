import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Edit2, Search, Dumbbell, X, Check, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import AppLayout from "@/components/AppLayout";
import { useToast } from "@/hooks/use-toast";
import { translateMuscle, translateEquipment, MUSCLE_TRANSLATIONS } from "@/utils/translations";

const MUSCLE_GROUPS = [
  "Peito", "Costas", "Ombros", "Bíceps", "Tríceps", "Antebraço",
  "Abdômen", "Quadríceps", "Posterior", "Glúteos", "Panturrilha", "Cardio", "Alongamento", "Outro",
];

const MUSCLE_GROUP_LABELS: Record<string, string> = {
  abs: "Abdômen",
  abdominals: "Abdômen",
  lower_abdominals: "Abdômen",
  upper_abdominals: "Abdômen",
  back: "Costas",
  biceps: "Bíceps",
  calves: "Panturrilha",
  tibialis: "Panturrilha",
  cardio: "Cardio",
  chest: "Peito",
  core: "Abdômen",
  delts: "Ombros",
  anterior_deltoid: "Ombros",
  lateral_deltoid: "Ombros",
  posterior_deltoid: "Ombros",
  forearms: "Antebraço",
  glutes: "Glúteos",
  hamstrings: "Posterior",
  medial_hamstrings: "Posterior",
  lats: "Costas",
  lower_back: "Costas",
  obliques: "Abdômen",
  quads: "Quadríceps",
  quadriceps: "Quadríceps",
  rear_delts: "Ombros",
  shoulders: "Ombros",
  stretching: "Alongamento",
  traps: "Costas",
  upper_traps: "Costas",
  traps_mid_back_: "Costas",
  triceps: "Tríceps",
};

interface LibraryExercise {
  id: string;
  name: string;
  name_en: string;
  muscle_group: string;
  equipment: string | null;
  video_url: string | null;
  video_front_male: string | null;
  video_side_male: string | null;
  video_front_female: string | null;
  video_side_female: string | null;
  thumbnail_url: string | null;
  created_at: string;
  is_custom?: boolean;
}

const normalizeMuscleGroup = (value?: string | null) => {
  if (!value) return "Outro";

  const normalized = value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  return MUSCLE_GROUP_LABELS[normalized] || value;
};

const mapGlobalExercise = (exercise: any): LibraryExercise => {
  const primaryTarget = Array.isArray(exercise.target_muscles) ? exercise.target_muscles[0] : null;
  const displayName = exercise.name_pt && !exercise.name_pt.startsWith("[REVISAR]") ? exercise.name_pt : exercise.name;

  // Read video URLs directly from the database — NEVER generate filenames programmatically
  const videoFrontMale = exercise.video_front_male || null;
  const videoSideMale = exercise.video_side_male || null;
  const videoFrontFemale = exercise.video_front_female || null;
  const videoSideFemale = exercise.video_side_female || null;

  return {
    id: exercise.id,
    name: displayName,
    name_en: exercise.name,
    muscle_group: normalizeMuscleGroup(primaryTarget || exercise.category),
    equipment: exercise.category || null,
    video_url:
      exercise.custom_video_url ||
      videoFrontMale ||
      videoSideMale ||
      videoFrontFemale ||
      videoSideFemale ||
      null,
    video_front_male: videoFrontMale,
    video_side_male: videoSideMale,
    video_front_female: videoFrontFemale,
    video_side_female: videoSideFemale,
    thumbnail_url: null,
    created_at: exercise.created_at,
    is_custom: false,
  };
};

export default function ExerciseLibraryPage() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterGroup, setFilterGroup] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCustom, setEditingCustom] = useState(false);
  const [formName, setFormName] = useState("");
  const [formGroup, setFormGroup] = useState("Peito");
  const [formEquipment, setFormEquipment] = useState("");
  const [formVideo, setFormVideo] = useState("");
  const [formThumbnail, setFormThumbnail] = useState("");
  const [tab, setTab] = useState<"global" | "custom">("global");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const isTrainer = profile?.role === "trainer";

  // Global exercises
  const { data: globalExercises = [], isLoading: loadingGlobal } = useQuery({
    queryKey: ["exercise-library"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exercise_library")
        .select("*, video_front_male, video_side_male, video_front_female, video_side_female")
        .order("name");
      if (error) throw error;
      return (data as any[]).map(mapGlobalExercise);
    },
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  // Custom exercises (trainer only)
  const { data: customExercises = [], isLoading: loadingCustom } = useQuery({
    queryKey: ["custom-exercises", user?.id],
    enabled: isTrainer && !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("custom_exercises")
        .select("*")
        .eq("trainer_id", user!.id)
        .order("muscle_group")
        .order("name");
      if (error) throw error;
      return (data as any[]).map((e) => ({ ...e, name_en: e.name, is_custom: true, video_front_male: null, video_side_male: null, video_front_female: null, video_side_female: null })) as LibraryExercise[];
    },
  });

  const exercises = tab === "global" ? globalExercises : customExercises;
  const isLoading = tab === "global" ? loadingGlobal : loadingCustom;

  // Upsert for custom exercises
  const upsertCustom = useMutation({
    mutationFn: async (ex: { id?: string; name: string; muscle_group: string; equipment: string | null; video_url: string | null; thumbnail_url: string | null }) => {
      if (ex.id) {
        const { error } = await supabase.from("custom_exercises").update({
          name: ex.name, muscle_group: ex.muscle_group, equipment: ex.equipment, video_url: ex.video_url, thumbnail_url: ex.thumbnail_url,
        }).eq("id", ex.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("custom_exercises").insert({
          trainer_id: user!.id, name: ex.name, muscle_group: ex.muscle_group, equipment: ex.equipment, video_url: ex.video_url, thumbnail_url: ex.thumbnail_url,
        });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["custom-exercises"] });
      toast({ title: editingId ? "Exercício atualizado!" : "Exercício cadastrado!" });
      resetForm();
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  // Upsert for global (super admin)
  const upsertGlobal = useMutation({
    mutationFn: async (ex: { id?: string; name: string; muscle_group: string; equipment: string | null; video_url: string | null; thumbnail_url: string | null }) => {
      if (ex.id) {
        const { error } = await supabase.from("exercise_library").update({
          name: ex.name, muscle_group: ex.muscle_group, equipment: ex.equipment, video_url: ex.video_url, thumbnail_url: ex.thumbnail_url,
        }).eq("id", ex.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("exercise_library").insert({
          name: ex.name, muscle_group: ex.muscle_group, equipment: ex.equipment, video_url: ex.video_url, thumbnail_url: ex.thumbnail_url,
        });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exercise-library"] });
      toast({ title: editingId ? "Exercício atualizado!" : "Exercício cadastrado!" });
      resetForm();
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const removeCustom = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("custom_exercises").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["custom-exercises"] });
      toast({ title: "Exercício removido." });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const removeGlobal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("exercise_library").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exercise-library"] });
      toast({ title: "Exercício removido." });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setEditingCustom(false);
    setFormName("");
    setFormGroup("Peito");
    setFormEquipment("");
    setFormVideo("");
    setFormThumbnail("");
  };

  const startEdit = (ex: LibraryExercise) => {
    setEditingId(ex.id);
    setEditingCustom(!!ex.is_custom);
    setFormName(ex.name);
    setFormGroup(ex.muscle_group);
    setFormEquipment(ex.equipment || "");
    setFormVideo(ex.video_url || "");
    setFormThumbnail(ex.thumbnail_url || "");
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const payload = {
      id: editingId || undefined,
      name: formName.trim(),
      muscle_group: formGroup,
      equipment: formEquipment || null,
      video_url: formVideo || null,
      thumbnail_url: formThumbnail || null,
    };
    if (tab === "custom" || editingCustom) {
      upsertCustom.mutate(payload);
    } else {
      upsertGlobal.mutate(payload);
    }
  };

  const filtered = exercises.filter((ex) => {
    const q = search.toLowerCase();
    const matchSearch = !search || ex.name.toLowerCase().includes(q) || ex.name_en.toLowerCase().includes(q);
    const matchGroup = !filterGroup || ex.muscle_group === filterGroup;
    return matchSearch && matchGroup;
  });

  const grouped = filtered.reduce<Record<string, LibraryExercise[]>>((acc, ex) => {
    (acc[ex.muscle_group] = acc[ex.muscle_group] || []).push(ex);
    return acc;
  }, {});

  const inputClass = "w-full h-9 px-3 bg-secondary border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary";
  const isPending = upsertCustom.isPending || upsertGlobal.isPending;

  return (
    <AppLayout>
      <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-display font-bold text-foreground">Biblioteca de Exercícios</h1>
              <p className="text-xs text-muted-foreground">{exercises.length} exercício(s)</p>
            </div>
          </div>
          {isTrainer && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => { resetForm(); setShowForm(true); }}
              className="h-9 px-4 bg-primary text-primary-foreground font-semibold text-xs rounded-lg flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Novo
            </motion.button>
          )}
        </div>

        {/* Tabs */}
        {isTrainer && (
          <div className="flex gap-1 mb-4 bg-secondary rounded-lg p-1">
            <button
              onClick={() => { setTab("global"); setFilterGroup(""); setSearch(""); }}
              className={`flex-1 h-8 rounded-md text-xs font-semibold transition-colors ${tab === "global" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}
            >
              Biblioteca Global
            </button>
            <button
              onClick={() => { setTab("custom"); setFilterGroup(""); setSearch(""); }}
              className={`flex-1 h-8 rounded-md text-xs font-semibold transition-colors ${tab === "custom" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}
            >
              Meus Exercícios
            </button>
          </div>
        )}

        {/* Form */}
        <AnimatePresence>
          {showForm && (
            <motion.form
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-4"
              onSubmit={handleSubmit}
            >
              <div className="bg-card border border-border rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">{editingId ? "Editar Exercício" : "Novo Exercício"}</p>
                  <button type="button" onClick={resetForm} className="p-1"><X className="w-4 h-4 text-muted-foreground" /></button>
                </div>
                <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Nome do exercício" required className={inputClass} autoFocus />
                <select value={formGroup} onChange={(e) => setFormGroup(e.target.value)} className={inputClass}>
                  {MUSCLE_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
                <input type="text" value={formEquipment} onChange={(e) => setFormEquipment(e.target.value)} placeholder="Equipamento (ex: Barra, Halteres)" className={inputClass} />
                <input type="url" value={formVideo} onChange={(e) => setFormVideo(e.target.value)} placeholder="URL do vídeo demonstrativo (YouTube)" className={inputClass} />
                <input type="url" value={formThumbnail} onChange={(e) => setFormThumbnail(e.target.value)} placeholder="URL da imagem/thumbnail (opcional)" className={inputClass} />
                <div className="flex gap-2">
                  <button type="submit" disabled={isPending} className="h-8 px-4 bg-primary text-primary-foreground font-semibold text-xs rounded-lg disabled:opacity-50 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    {editingId ? "Salvar" : "Cadastrar"}
                  </button>
                  <button type="button" onClick={resetForm} className="h-8 px-4 text-muted-foreground text-xs rounded-lg hover:bg-secondary">Cancelar</button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Search & Filter */}
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar exercício..." className="w-full h-9 pl-9 pr-3 bg-secondary border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <select value={filterGroup} onChange={(e) => setFilterGroup(e.target.value)} className="h-9 px-3 bg-secondary border border-border rounded-lg text-sm text-foreground">
            <option value="">Todos</option>
            {MUSCLE_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
        ) : Object.keys(grouped).length === 0 ? (
          <div className="text-center py-12 text-sm text-muted-foreground">
            {tab === "custom" ? "Você ainda não cadastrou exercícios personalizados." : "Nenhum exercício encontrado."}
          </div>
        ) : (
          <div className="space-y-2">
            {Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([group, items]) => {
              const isCollapsed = collapsedGroups[group] ?? true;
              return (
                <div key={group} className="bg-card border border-border rounded-xl overflow-hidden">
                  <button
                    onClick={() => setCollapsedGroups(prev => ({ ...prev, [group]: !isCollapsed }))}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-secondary/50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">{group}</span>
                      <span className="text-[10px] font-medium text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                        {items.length}
                      </span>
                    </div>
                    <motion.div
                      animate={{ rotate: isCollapsed ? 0 : 180 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    </motion.div>
                  </button>
                  <AnimatePresence initial={false}>
                    {!isCollapsed && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-3 pb-3 space-y-1.5">
                          {items.map((ex) => (
                            <div key={ex.id} className="flex items-center gap-3 bg-secondary/50 rounded-lg px-3 py-2.5">
                              {ex.thumbnail_url && (
                                <img src={ex.thumbnail_url} alt={ex.name} className="w-10 h-10 rounded-md object-cover shrink-0" />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground truncate">{ex.name}</p>
                                <div className="flex items-center gap-2">
                                {ex.name !== ex.name_en && <span className="text-[10px] text-muted-foreground truncate">{ex.name_en}</span>}
                                  {ex.equipment && <span className="text-[10px] text-muted-foreground truncate">{translateEquipment(ex.equipment)}</span>}
                                  {ex.video_url && <span className="text-[10px] text-primary">📹 Vídeo</span>}
                                </div>
                              </div>
                              {isTrainer && (tab === "custom" || editingCustom || tab === "global") && (
                                <div className="flex items-center gap-0.5">
                                  <button onClick={() => startEdit(ex)} className="p-1.5 rounded-md hover:bg-secondary"><Edit2 className="w-3.5 h-3.5 text-muted-foreground" /></button>
                                  <button onClick={() => {
                                    if (confirm("Remover este exercício?")) {
                                      if (ex.is_custom) removeCustom.mutate(ex.id);
                                      else removeGlobal.mutate(ex.id);
                                    }
                                  }} className="p-1.5 rounded-md hover:bg-destructive/10"><Trash2 className="w-3.5 h-3.5 text-destructive" /></button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
