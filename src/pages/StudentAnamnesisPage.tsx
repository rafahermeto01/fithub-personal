import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText, Check, Clock, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import AppLayout from "@/components/AppLayout";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface Question {
  id: string;
  label: string;
  type: "text" | "select" | "number" | "boolean";
  options?: string[];
  required?: boolean;
}

export default function StudentAnamnesisPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedResponse, setSelectedResponse] = useState<any>(null);

  const { data: responses = [], isLoading } = useQuery({
    queryKey: ["student-anamnesis", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anamnesis_responses")
        .select("*, anamnesis_templates(name, questions)")
        .eq("student_id", user!.id)
        .order("sent_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  if (selectedResponse) {
    return (
      <AppLayout>
        <AnamnesisForm
          response={selectedResponse}
          onBack={() => { setSelectedResponse(null); queryClient.invalidateQueries({ queryKey: ["student-anamnesis"] }); }}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Anamnese</h1>
          <p className="text-muted-foreground text-sm mt-1">Formulários enviados pelo seu personal.</p>
        </motion.div>

        {isLoading ? (
          <div className="space-y-2">{[1, 2].map((i) => <div key={i} className="h-16 bg-card rounded-xl animate-pulse" />)}</div>
        ) : responses.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-12 flex flex-col items-center">
            <FileText className="w-8 h-8 text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">Nenhuma anamnese pendente.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {responses.map((resp: any) => (
              <motion.button key={resp.id} whileTap={{ scale: 0.98 }}
                onClick={() => resp.status === "pending" ? setSelectedResponse(resp) : null}
                disabled={resp.status === "completed"}
                className={cn(
                  "w-full bg-card border rounded-xl p-4 flex items-center gap-3 text-left transition-colors",
                  resp.status === "pending" ? "border-primary/30 hover:border-primary/50" : "border-border opacity-70"
                )}>
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center",
                  resp.status === "completed" ? "bg-primary/10" : "bg-muted")}>
                  {resp.status === "completed" ? <Check className="w-5 h-5 text-primary" /> : <Clock className="w-5 h-5 text-muted-foreground" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{resp.anamnesis_templates?.name || "Anamnese"}</p>
                  <p className="text-xs text-muted-foreground">
                    {resp.status === "completed" ? "Preenchida" : "Pendente"} · {new Date(resp.sent_at).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                {resp.status === "pending" && <ChevronRight className="w-4 h-4 text-primary" />}
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function AnamnesisForm({ response, onBack }: { response: any; onBack: () => void }) {
  const { toast } = useToast();
  const questions = (response.anamnesis_templates?.questions || []) as Question[];
  const [answers, setAnswers] = useState<Record<string, any>>(response.answers || {});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("anamnesis_responses")
        .update({ answers, status: "completed", completed_at: new Date().toISOString() })
        .eq("id", response.id);
      if (error) throw error;
      toast({ title: "Anamnese enviada! ✅" });
      onBack();
    } catch (e: any) {
      toast({ title: "Erro", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full h-10 px-3 bg-secondary border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary";

  return (
    <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-2xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">← Voltar</button>
      <h2 className="text-xl font-display font-bold text-foreground mb-1">{response.anamnesis_templates?.name || "Anamnese"}</h2>
      <p className="text-xs text-muted-foreground mb-6">Preencha todas as perguntas abaixo.</p>

      <div className="space-y-4">
        {questions.map((q: Question) => (
          <div key={q.id}>
            <label className="text-xs font-semibold text-foreground block mb-1.5">
              {q.label} {q.required && <span className="text-destructive">*</span>}
            </label>

            {q.type === "text" && (
              <textarea value={answers[q.id] || ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                rows={2} placeholder="Sua resposta..."
                className="w-full px-3 py-2 bg-secondary border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none" />
            )}

            {q.type === "number" && (
              <input type="number" value={answers[q.id] || ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                placeholder="0" className={inputClass} />
            )}

            {q.type === "boolean" && (
              <div className="grid grid-cols-2 gap-2">
                {["Sim", "Não"].map((opt) => (
                  <button key={opt} type="button" onClick={() => setAnswers({ ...answers, [q.id]: opt === "Sim" })}
                    className={cn("h-10 rounded-lg text-sm font-medium transition-colors",
                      (opt === "Sim" && answers[q.id] === true) || (opt === "Não" && answers[q.id] === false)
                        ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground border border-border")}>
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {q.type === "select" && q.options && (
              <div className="grid grid-cols-2 gap-2">
                {q.options.map((opt) => (
                  <button key={opt} type="button" onClick={() => setAnswers({ ...answers, [q.id]: opt })}
                    className={cn("h-10 rounded-lg text-xs font-medium transition-colors px-2",
                      answers[q.id] === opt ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground border border-border")}>
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <motion.button whileTap={{ scale: 0.95 }} onClick={handleSubmit} disabled={saving}
        className="w-full h-11 bg-primary text-primary-foreground font-semibold text-sm rounded-lg flex items-center justify-center mt-6 hover:opacity-90 disabled:opacity-50">
        {saving ? "Enviando..." : "Enviar Anamnese"}
      </motion.button>
    </div>
  );
}
