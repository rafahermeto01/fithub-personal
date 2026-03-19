import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Save, Languages, Loader2, CheckCircle, AlertTriangle, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type TranslationFilter = "all" | "translated" | "review" | "untranslated";

interface ExerciseTranslation {
  id: string;
  name: string;
  name_pt: string | null;
}

export default function ExerciseTranslationManager() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TranslationFilter>("all");
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [translating, setTranslating] = useState(false);
  const [lastResult, setLastResult] = useState<{ exact_matches: number; partial_matches: number; needs_review: number; total_processed: number } | null>(null);

  const { data: exercises = [], isLoading } = useQuery({
    queryKey: ["exercise-translations"],
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exercise_library")
        .select("id, name, name_pt")
        .order("name");
      if (error) throw error;
      return data as ExerciseTranslation[];
    },
  });

  const filtered = exercises.filter((ex) => {
    const matchSearch = !search ||
      ex.name.toLowerCase().includes(search.toLowerCase()) ||
      (ex.name_pt && ex.name_pt.toLowerCase().includes(search.toLowerCase()));

    let matchFilter = true;
    if (filter === "translated") matchFilter = !!ex.name_pt && !ex.name_pt.startsWith("[REVISAR]");
    else if (filter === "review") matchFilter = !!ex.name_pt && ex.name_pt.startsWith("[REVISAR]");
    else if (filter === "untranslated") matchFilter = !ex.name_pt;

    return matchSearch && matchFilter;
  });

  const reviewCount = exercises.filter((e) => e.name_pt?.startsWith("[REVISAR]")).length;
  const translatedCount = exercises.filter((e) => e.name_pt && !e.name_pt.startsWith("[REVISAR]")).length;
  const untranslatedCount = exercises.filter((e) => !e.name_pt).length;

  const handleTranslate = async () => {
    setTranslating(true);
    let totalExact = 0, totalPartial = 0, totalReview = 0, totalProcessed = 0;
    try {
      // Call in batches until no remaining
      let remaining = 1;
      while (remaining > 0) {
        const { data, error } = await supabase.functions.invoke("translate-exercises");
        if (error) throw error;
        totalExact += data.exact_matches;
        totalPartial += data.partial_matches;
        totalReview += data.needs_review;
        totalProcessed += data.total_processed;
        remaining = data.remaining || 0;
        if (data.total_processed === 0) break;
      }
      setLastResult({ exact_matches: totalExact, partial_matches: totalPartial, needs_review: totalReview, total_processed: totalProcessed });
      queryClient.invalidateQueries({ queryKey: ["exercise-translations"] });
      queryClient.invalidateQueries({ queryKey: ["exercise-library"] });
      toast.success(`Tradução concluída! ${totalProcessed} exercícios processados.`);
    } catch (e: any) {
      toast.error(e.message || "Erro ao traduzir exercícios.");
    } finally {
      setTranslating(false);
    }
  };

  const saveSingle = useMutation({
    mutationFn: async ({ id, name_pt }: { id: string; name_pt: string }) => {
      const { error } = await supabase
        .from("exercise_library")
        .update({ name_pt })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, { id }) => {
      setEdits((prev) => { const n = { ...prev }; delete n[id]; return n; });
      queryClient.invalidateQueries({ queryKey: ["exercise-translations"] });
      queryClient.invalidateQueries({ queryKey: ["exercise-library"] });
      toast.success("Tradução salva!");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const saveAll = async () => {
    const entries = Object.entries(edits);
    if (entries.length === 0) return;
    let saved = 0;
    for (const [id, name_pt] of entries) {
      try {
        await supabase.from("exercise_library").update({ name_pt }).eq("id", id);
        saved++;
      } catch {}
    }
    setEdits({});
    queryClient.invalidateQueries({ queryKey: ["exercise-translations"] });
    queryClient.invalidateQueries({ queryKey: ["exercise-library"] });
    toast.success(`${saved} tradução(ões) salva(s)!`);
  };

  const getEditValue = (ex: ExerciseTranslation) => {
    if (edits[ex.id] !== undefined) return edits[ex.id];
    return ex.name_pt || "";
  };

  const inputClass = "w-full h-8 px-2 bg-background border border-border rounded-md text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary";

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
          <Languages className="w-4.5 h-4.5 text-primary" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">Tradução dos Exercícios</h3>
          <p className="text-xs text-muted-foreground">Traduza os nomes da biblioteca para português.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-secondary rounded-lg p-2.5 text-center">
          <p className="text-lg font-bold text-foreground">{translatedCount}</p>
          <p className="text-[10px] text-muted-foreground">Traduzidos</p>
        </div>
        <div className="bg-secondary rounded-lg p-2.5 text-center">
          <p className="text-lg font-bold text-orange-500">{reviewCount}</p>
          <p className="text-[10px] text-muted-foreground">Para revisar</p>
        </div>
        <div className="bg-secondary rounded-lg p-2.5 text-center">
          <p className="text-lg font-bold text-muted-foreground">{untranslatedCount}</p>
          <p className="text-[10px] text-muted-foreground">Sem tradução</p>
        </div>
      </div>

      {/* Translate Button */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleTranslate}
        disabled={translating || untranslatedCount === 0}
        className="w-full h-10 bg-primary text-primary-foreground font-semibold text-sm rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {translating ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Traduzindo...</>
        ) : (
          <><Globe className="w-4 h-4" /> Traduzir Automaticamente ({untranslatedCount} pendentes)</>
        )}
      </motion.button>

      {lastResult && (
        <div className="bg-secondary/50 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
          <p className="font-semibold text-foreground">Resultado da última tradução:</p>
          <p>✅ Exatos: {lastResult.exact_matches} | 🔄 Parciais: {lastResult.partial_matches} | ⚠️ Para revisar: {lastResult.needs_review}</p>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome..."
            className="w-full h-8 pl-8 pr-2 bg-secondary border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as TranslationFilter)}
          className="h-8 px-2 bg-secondary border border-border rounded-lg text-xs text-foreground"
        >
          <option value="all">Todos ({exercises.length})</option>
          <option value="translated">Traduzidos ({translatedCount})</option>
          <option value="review">Para revisar ({reviewCount})</option>
          <option value="untranslated">Sem tradução ({untranslatedCount})</option>
        </select>
      </div>

      {/* Save All */}
      {Object.keys(edits).length > 0 && (
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={saveAll}
          className="w-full h-9 bg-primary/10 text-primary font-semibold text-xs rounded-lg flex items-center justify-center gap-2 hover:bg-primary/20 transition-colors"
        >
          <Save className="w-3.5 h-3.5" />
          Salvar Todos ({Object.keys(edits).length} alteração(ões))
        </motion.button>
      )}

      {/* Exercise List */}
      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <p className="text-xs text-muted-foreground text-center py-6">Nenhum exercício encontrado.</p>
      ) : (
        <div className="space-y-1.5 max-h-[60vh] overflow-y-auto">
          {filtered.map((ex) => {
            const isReview = ex.name_pt?.startsWith("[REVISAR]");
            const editValue = getEditValue(ex);
            const hasUnsaved = edits[ex.id] !== undefined;

            return (
              <div key={ex.id} className="bg-secondary/30 border border-border rounded-lg p-2.5 space-y-1.5">
                <div className="flex items-center gap-2">
                  {isReview ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  ) : ex.name_pt ? (
                    <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" />
                  ) : null}
                  <p className="text-xs font-medium text-foreground truncate flex-1">{ex.name}</p>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEdits((prev) => ({ ...prev, [ex.id]: e.target.value }))}
                    placeholder="Tradução em português..."
                    className={`${inputClass} flex-1 ${isReview ? "border-orange-500/30" : ""}`}
                  />
                  {hasUnsaved && (
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => saveSingle.mutate({ id: ex.id, name_pt: edits[ex.id] })}
                      disabled={saveSingle.isPending}
                      className="h-8 px-2.5 bg-primary text-primary-foreground text-xs font-medium rounded-md shrink-0"
                    >
                      <Save className="w-3.5 h-3.5" />
                    </motion.button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
