import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Edit2, Search, Dumbbell, X, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import AppLayout from "@/components/AppLayout";
import { useToast } from "@/hooks/use-toast";

const MUSCLE_GROUPS = [
  "Peito", "Costas", "Ombros", "Bíceps", "Tríceps", "Antebraço",
  "Abdômen", "Quadríceps", "Posterior", "Glúteos", "Panturrilha", "Cardio", "Outro",
];

interface LibraryExercise {
  id: string;
  name: string;
  muscle_group: string;
  video_url: string | null;
  created_at: string;
}

export default function ExerciseLibraryPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterGroup, setFilterGroup] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formGroup, setFormGroup] = useState("Peito");
  const [formVideo, setFormVideo] = useState("");

  const { data: exercises = [], isLoading } = useQuery({
    queryKey: ["exercise-library"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exercise_library")
        .select("*")
        .order("muscle_group")
        .order("name");
      if (error) throw error;
      return data as LibraryExercise[];
    },
  });

  const upsert = useMutation({
    mutationFn: async (ex: { id?: string; name: string; muscle_group: string; video_url: string | null }) => {
      if (ex.id) {
        const { error } = await supabase.from("exercise_library").update({ name: ex.name, muscle_group: ex.muscle_group, video_url: ex.video_url }).eq("id", ex.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("exercise_library").insert({ name: ex.name, muscle_group: ex.muscle_group, video_url: ex.video_url });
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

  const remove = useMutation({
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
    setFormName("");
    setFormGroup("Peito");
    setFormVideo("");
  };

  const startEdit = (ex: LibraryExercise) => {
    setEditingId(ex.id);
    setFormName(ex.name);
    setFormGroup(ex.muscle_group);
    setFormVideo(ex.video_url || "");
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    upsert.mutate({ id: editingId || undefined, name: formName.trim(), muscle_group: formGroup, video_url: formVideo || null });
  };

  const filtered = exercises.filter((ex) => {
    const matchSearch = !search || ex.name.toLowerCase().includes(search.toLowerCase());
    const matchGroup = !filterGroup || ex.muscle_group === filterGroup;
    return matchSearch && matchGroup;
  });

  const grouped = filtered.reduce<Record<string, LibraryExercise[]>>((acc, ex) => {
    (acc[ex.muscle_group] = acc[ex.muscle_group] || []).push(ex);
    return acc;
  }, {});

  const inputClass = "w-full h-9 px-3 bg-secondary border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary";

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-display font-bold text-foreground">Biblioteca de Exercícios</h1>
              <p className="text-xs text-muted-foreground">{exercises.length} exercício(s) cadastrado(s)</p>
            </div>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => { resetForm(); setShowForm(true); }}
            className="h-9 px-4 bg-primary text-primary-foreground font-semibold text-xs rounded-lg flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Novo
          </motion.button>
        </div>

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
                <input type="url" value={formVideo} onChange={(e) => setFormVideo(e.target.value)} placeholder="URL do vídeo demonstrativo (opcional)" className={inputClass} />
                <div className="flex gap-2">
                  <button type="submit" disabled={upsert.isPending} className="h-8 px-4 bg-primary text-primary-foreground font-semibold text-xs rounded-lg disabled:opacity-50 flex items-center gap-1">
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
          <div className="text-center py-12 text-sm text-muted-foreground">Nenhum exercício encontrado.</div>
        ) : (
          <div className="space-y-4">
            {Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([group, items]) => (
              <div key={group}>
                <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground mb-2">{group}</p>
                <div className="space-y-1.5">
                  {items.map((ex) => (
                    <div key={ex.id} className="flex items-center gap-3 bg-card border border-border rounded-lg px-3 py-2.5">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{ex.name}</p>
                        {ex.video_url && <p className="text-[10px] text-muted-foreground truncate">{ex.video_url}</p>}
                      </div>
                      <button onClick={() => startEdit(ex)} className="p-1.5 rounded-md hover:bg-secondary"><Edit2 className="w-3.5 h-3.5 text-muted-foreground" /></button>
                      <button onClick={() => { if (confirm("Remover este exercício da biblioteca?")) remove.mutate(ex.id); }} className="p-1.5 rounded-md hover:bg-destructive/10"><Trash2 className="w-3.5 h-3.5 text-destructive" /></button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
