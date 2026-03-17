import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Send, Trash2, FileText, Check, Clock, ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface Question {
  id: string;
  label: string;
  type: "text" | "select" | "number" | "boolean";
  options?: string[]; // for select
  required?: boolean;
}

const DEFAULT_QUESTIONS: Question[] = [
  { id: "objetivo", label: "Qual seu principal objetivo?", type: "select", options: ["Hipertrofia", "Emagrecimento", "Condicionamento", "Saúde", "Reabilitação", "Outro"], required: true },
  { id: "lesoes", label: "Possui alguma lesão ou dor crônica?", type: "text", required: true },
  { id: "restricoes", label: "Possui restrições alimentares?", type: "text" },
  { id: "medicamentos", label: "Faz uso de algum medicamento?", type: "text" },
  { id: "frequencia", label: "Quantos dias por semana pretende treinar?", type: "number", required: true },
  { id: "experiencia", label: "Tem experiência com musculação?", type: "boolean", required: true },
  { id: "tempo_experiencia", label: "Se sim, há quanto tempo treina?", type: "text" },
  { id: "cirurgias", label: "Já fez alguma cirurgia?", type: "text" },
  { id: "observacoes", label: "Observações adicionais", type: "text" },
];

interface Props {
  studentId: string;
  studentName: string;
}

export default function AnamnesisManager({ studentId, studentName }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  const [expandedResponse, setExpandedResponse] = useState<string | null>(null);

  // Fetch trainer's templates
  const { data: templates = [] } = useQuery({
    queryKey: ["anamnesis-templates", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anamnesis_templates")
        .select("*")
        .eq("trainer_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch responses for this student
  const { data: responses = [] } = useQuery({
    queryKey: ["anamnesis-responses", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anamnesis_responses")
        .select("*, anamnesis_templates(name, questions)")
        .eq("student_id", studentId)
        .order("sent_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Create default template if none exists
  const createTemplate = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase
        .from("anamnesis_templates")
        .insert({ trainer_id: user!.id, name: "Anamnese Padrão", questions: DEFAULT_QUESTIONS as any })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anamnesis-templates"] });
      toast({ title: "Template criado!" });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  // Send anamnesis to student
  const sendAnamnesis = useMutation({
    mutationFn: async (templateId: string) => {
      const { error } = await supabase.from("anamnesis_responses").insert({
        template_id: templateId,
        trainer_id: user!.id,
        student_id: studentId,
        status: "pending",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anamnesis-responses"] });
      toast({ title: "Anamnese enviada!", description: `${studentName} receberá o formulário.` });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const deleteResponse = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("anamnesis_responses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anamnesis-responses"] });
      toast({ title: "Anamnese removida." });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-display font-bold text-foreground">Anamnese</h4>
        <div className="flex gap-2">
          {templates.length === 0 && (
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => createTemplate.mutate()}
              disabled={createTemplate.isPending}
              className="h-8 px-3 bg-secondary text-foreground text-xs font-medium rounded-lg hover:bg-muted transition-colors disabled:opacity-50">
              <Plus className="w-3.5 h-3.5 inline mr-1" /> Criar Template
            </motion.button>
          )}
          {templates.length > 0 && (
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => sendAnamnesis.mutate(templates[0].id)}
              disabled={sendAnamnesis.isPending}
              className="h-8 px-3 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:opacity-90 disabled:opacity-50 flex items-center gap-1">
              <Send className="w-3.5 h-3.5" /> Enviar Anamnese
            </motion.button>
          )}
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowTemplateEditor(!showTemplateEditor)}
            className="h-8 px-3 bg-secondary text-foreground text-xs font-medium rounded-lg hover:bg-muted transition-colors">
            {showTemplateEditor ? "Fechar Editor" : "Editar Template"}
          </motion.button>
        </div>
      </div>

      {/* Template Editor */}
      <AnimatePresence>
        {showTemplateEditor && templates.length > 0 && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
            <TemplateEditor template={templates[0]} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Responses */}
      {responses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-6">
          <FileText className="w-6 h-6 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">Nenhuma anamnese enviada ainda.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {responses.map((resp: any) => {
            const isExpanded = expandedResponse === resp.id;
            const template = resp.anamnesis_templates;
            const questions = (template?.questions || []) as Question[];
            const answers = resp.answers || {};

            return (
              <div key={resp.id} className="bg-secondary/50 border border-border rounded-lg overflow-hidden">
                <div className="flex items-center justify-between p-3">
                  <button onClick={() => setExpandedResponse(isExpanded ? null : resp.id)} className="flex items-center gap-3 flex-1 text-left">
                    <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center",
                      resp.status === "completed" ? "bg-primary/10" : "bg-muted")}>
                      {resp.status === "completed" ? <Check className="w-4 h-4 text-primary" /> : <Clock className="w-4 h-4 text-muted-foreground" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{template?.name || "Anamnese"}</p>
                      <div className="flex items-center gap-2">
                        <span className={cn("text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded",
                          resp.status === "completed" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                          {resp.status === "completed" ? "Preenchido" : "Pendente"}
                        </span>
                        <span className="text-xs text-muted-foreground">{new Date(resp.sent_at).toLocaleDateString("pt-BR")}</span>
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground ml-auto" /> : <ChevronDown className="w-4 h-4 text-muted-foreground ml-auto" />}
                  </button>
                  <button onClick={() => { if (confirm("Remover anamnese?")) deleteResponse.mutate(resp.id); }}
                    className="p-1.5 rounded hover:bg-destructive/10 ml-2">
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </button>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                      <div className="px-3 pb-3 space-y-2">
                        {questions.map((q: Question) => (
                          <div key={q.id} className="bg-background/50 rounded-md p-2">
                            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mb-0.5">{q.label}</p>
                            <p className="text-sm text-foreground">
                              {resp.status === "completed"
                                ? (q.type === "boolean" ? (answers[q.id] ? "Sim" : "Não") : (answers[q.id] || "—"))
                                : <span className="text-muted-foreground italic">Aguardando resposta</span>}
                            </p>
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
  );
}

function TemplateEditor({ template }: { template: any }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [questions, setQuestions] = useState<Question[]>(template.questions || DEFAULT_QUESTIONS);
  const [newLabel, setNewLabel] = useState("");
  const [newType, setNewType] = useState<Question["type"]>("text");
  const [newOptions, setNewOptions] = useState("");

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("anamnesis_templates")
        .update({ questions: questions as any })
        .eq("id", template.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anamnesis-templates"] });
      toast({ title: "Template salvo!" });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  const addQuestion = () => {
    if (!newLabel.trim()) return;
    const q: Question = {
      id: `q_${Date.now()}`,
      label: newLabel.trim(),
      type: newType,
      ...(newType === "select" ? { options: newOptions.split(",").map((o) => o.trim()).filter(Boolean) } : {}),
    };
    setQuestions([...questions, q]);
    setNewLabel("");
    setNewOptions("");
  };

  const removeQuestion = (id: string) => setQuestions(questions.filter((q) => q.id !== id));

  return (
    <div className="bg-card border border-border rounded-lg p-4 space-y-3">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Perguntas do Template</p>

      <div className="space-y-1.5">
        {questions.map((q, i) => (
          <div key={q.id} className="flex items-center gap-2 bg-secondary/50 rounded-md px-2 py-1.5">
            <span className="text-xs text-muted-foreground tabular-nums w-5">{i + 1}.</span>
            <span className="text-xs text-foreground flex-1 truncate">{q.label}</span>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground bg-background px-1.5 py-0.5 rounded">{q.type}</span>
            <button onClick={() => removeQuestion(q.id)} className="p-0.5 hover:text-destructive text-muted-foreground">
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Add Question */}
      <div className="flex gap-2 flex-wrap">
        <input type="text" placeholder="Nova pergunta..." value={newLabel} onChange={(e) => setNewLabel(e.target.value)}
          className="flex-1 min-w-[200px] h-8 px-2 bg-secondary border border-border rounded-md text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        <select value={newType} onChange={(e) => setNewType(e.target.value as Question["type"])}
          className="h-8 px-2 bg-secondary border border-border rounded-md text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
          <option value="text">Texto</option>
          <option value="number">Número</option>
          <option value="boolean">Sim/Não</option>
          <option value="select">Seleção</option>
        </select>
        {newType === "select" && (
          <input type="text" placeholder="Opções (separadas por vírgula)" value={newOptions} onChange={(e) => setNewOptions(e.target.value)}
            className="flex-1 min-w-[150px] h-8 px-2 bg-secondary border border-border rounded-md text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        )}
        <button onClick={addQuestion} className="h-8 px-3 bg-secondary text-foreground text-xs font-medium rounded-md hover:bg-muted">
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      <motion.button whileTap={{ scale: 0.95 }} onClick={() => save.mutate()} disabled={save.isPending}
        className="h-8 px-4 bg-primary text-primary-foreground text-xs font-semibold rounded-lg disabled:opacity-50">
        Salvar Template
      </motion.button>
    </div>
  );
}
