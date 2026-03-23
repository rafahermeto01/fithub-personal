import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Send, Trash2, FileText, Check, Clock, ChevronDown, ChevronUp, Users, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import AppLayout from "@/components/AppLayout";

interface Question {
  id: string;
  label: string;
  type: "text" | "select" | "number" | "boolean";
  options?: string[];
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

export default function AnamnesisPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"templates" | "responses">("templates");
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  const [expandedResponse, setExpandedResponse] = useState<string | null>(null);
  const [sendingTemplateId, setSendingTemplateId] = useState<string | null>(null);
  const [studentSearch, setStudentSearch] = useState("");

  // Fetch templates
  const { data: templates = [] } = useQuery({
    queryKey: ["anamnesis-templates", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anamnesis_templates").select("*").eq("trainer_id", user!.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch all responses
  const { data: responses = [] } = useQuery({
    queryKey: ["anamnesis-responses-all", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anamnesis_responses")
        .select("*, anamnesis_templates(name, questions)")
        .eq("trainer_id", user!.id)
        .order("sent_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch students
  const { data: students = [] } = useQuery({
    queryKey: ["trainer-students", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles").select("id, full_name").eq("trainer_id", user!.id).eq("role", "student").eq("status", "active").order("full_name");
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Student names map
  const studentNames: Record<string, string> = {};
  students.forEach((s: any) => { studentNames[s.id] = s.full_name || "Aluno"; });

  // Create template
  const createTemplate = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase
        .from("anamnesis_templates")
        .insert({ trainer_id: user!.id, name: "Anamnese Padrão", questions: DEFAULT_QUESTIONS as any })
        .select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anamnesis-templates"] });
      toast({ title: "Template criado!" });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  // Send anamnesis
  const sendAnamnesis = useMutation({
    mutationFn: async ({ templateId, studentId }: { templateId: string; studentId: string }) => {
      const { error } = await supabase.from("anamnesis_responses").insert({
        template_id: templateId, trainer_id: user!.id, student_id: studentId, status: "pending",
      });
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["anamnesis-responses-all"] });
      toast({ title: "Anamnese enviada!", description: `${studentNames[vars.studentId]} receberá o formulário.` });
      setSendingTemplateId(null);
      setStudentSearch("");
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  // Delete template
  const deleteTemplate = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("anamnesis_templates").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anamnesis-templates"] });
      toast({ title: "Template removido." });
    },
  });

  // Delete response
  const deleteResponse = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("anamnesis_responses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anamnesis-responses-all"] });
      toast({ title: "Anamnese removida." });
    },
  });

  const filteredStudents = students.filter((s: any) =>
    !studentSearch || (s.full_name || "").toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Anamnese</h1>
          <p className="text-muted-foreground text-sm mt-1">Crie formulários e envie aos seus alunos.</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 bg-secondary/50 rounded-lg p-1 mb-6">
          <button onClick={() => setActiveTab("templates")}
            className={cn("flex-1 h-9 rounded-md text-xs font-semibold transition-colors",
              activeTab === "templates" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            Templates
          </button>
          <button onClick={() => setActiveTab("responses")}
            className={cn("flex-1 h-9 rounded-md text-xs font-semibold transition-colors",
              activeTab === "responses" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            Respostas ({responses.length})
          </button>
        </div>

        {/* Templates Tab */}
        {activeTab === "templates" && (
          <div className="space-y-4">
            {templates.length === 0 ? (
              <div className="bg-card border border-border rounded-xl p-12 flex flex-col items-center">
                <FileText className="w-8 h-8 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground mb-4">Nenhum template criado ainda.</p>
                <motion.button whileTap={{ scale: 0.95 }} onClick={() => createTemplate.mutate()}
                  disabled={createTemplate.isPending}
                  className="h-10 px-5 bg-primary text-primary-foreground text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Criar Template Padrão
                </motion.button>
              </div>
            ) : (
              templates.map((template: any) => (
                <div key={template.id} className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{template.name}</p>
                      <p className="text-xs text-muted-foreground">{(template.questions as Question[]).length} perguntas</p>
                    </div>
                    <div className="flex gap-2">
                      <motion.button whileTap={{ scale: 0.95 }}
                        onClick={() => setSendingTemplateId(sendingTemplateId === template.id ? null : template.id)}
                        className="h-8 px-3 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:opacity-90 flex items-center gap-1">
                        <Send className="w-3.5 h-3.5" /> Enviar
                      </motion.button>
                      <motion.button whileTap={{ scale: 0.95 }}
                        onClick={() => setShowTemplateEditor(showTemplateEditor === template.id ? null : template.id)}
                        className="h-8 px-3 bg-secondary text-foreground text-xs font-medium rounded-lg hover:bg-muted transition-colors">
                        {showTemplateEditor === template.id ? "Fechar" : "Editar"}
                      </motion.button>
                      <button onClick={() => { if (confirm("Remover template?")) deleteTemplate.mutate(template.id); }}
                        className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Send to student picker */}
                  <AnimatePresence>
                    {sendingTemplateId === template.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="px-4 pb-4 space-y-2">
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Enviar para:</p>
                          <div className="relative">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                            <input type="text" value={studentSearch} onChange={(e) => setStudentSearch(e.target.value)}
                              placeholder="Buscar aluno..."
                              className="w-full h-8 pl-8 pr-3 bg-secondary border border-border rounded-md text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                          </div>
                          {students.length === 0 ? (
                            <p className="text-xs text-muted-foreground py-2">Nenhum aluno cadastrado.</p>
                          ) : (
                            <div className="max-h-48 overflow-y-auto space-y-1">
                              {filteredStudents.map((student: any) => (
                                <motion.button key={student.id} whileTap={{ scale: 0.98 }}
                                  onClick={() => sendAnamnesis.mutate({ templateId: template.id, studentId: student.id })}
                                  disabled={sendAnamnesis.isPending}
                                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left hover:bg-secondary transition-colors disabled:opacity-50">
                                  <Users className="w-3.5 h-3.5 text-muted-foreground" />
                                  <span className="text-xs font-medium text-foreground">{student.full_name || "Aluno"}</span>
                                </motion.button>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Template editor */}
                  <AnimatePresence>
                    {showTemplateEditor === template.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="px-4 pb-4">
                          <TemplateEditor template={template} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))
            )}

            {templates.length > 0 && (
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => createTemplate.mutate()}
                disabled={createTemplate.isPending}
                className="w-full h-10 border-2 border-dashed border-border rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                <Plus className="w-4 h-4" /> Novo Template
              </motion.button>
            )}
          </div>
        )}

        {/* Responses Tab */}
        {activeTab === "responses" && (
          <div className="space-y-3">
            {responses.length === 0 ? (
              <div className="bg-card border border-border rounded-xl p-12 flex flex-col items-center">
                <FileText className="w-8 h-8 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">Nenhuma anamnese enviada ainda.</p>
              </div>
            ) : (
              responses.map((resp: any) => {
                const isExpanded = expandedResponse === resp.id;
                const template = resp.anamnesis_templates;
                const questions = (template?.questions || []) as Question[];
                const answers = resp.answers || {};

                return (
                  <div key={resp.id} className="bg-card border border-border rounded-xl overflow-hidden">
                    <div className="flex items-center justify-between p-4">
                      <button onClick={() => setExpandedResponse(isExpanded ? null : resp.id)} className="flex items-center gap-3 flex-1 text-left">
                        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center",
                          resp.status === "completed" ? "bg-primary/10" : "bg-muted")}>
                          {resp.status === "completed" ? <Check className="w-4 h-4 text-primary" /> : <Clock className="w-4 h-4 text-muted-foreground" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">{studentNames[resp.student_id] || "Aluno"}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">{template?.name || "Anamnese"}</span>
                            <span className={cn("text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded",
                              resp.status === "completed" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                              {resp.status === "completed" ? "Preenchido" : "Pendente"}
                            </span>
                            <span className="text-[10px] text-muted-foreground">{new Date(resp.sent_at).toLocaleDateString("pt-BR")}</span>
                          </div>
                        </div>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </button>
                      <button onClick={() => { if (confirm("Remover anamnese?")) deleteResponse.mutate(resp.id); }}
                        className="p-1.5 rounded hover:bg-destructive/10 ml-2">
                        <Trash2 className="w-3.5 h-3.5 text-destructive" />
                      </button>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                          <div className="px-4 pb-4 space-y-2">
                            {questions.map((q: Question) => (
                              <div key={q.id} className="bg-secondary/50 rounded-lg p-3">
                                <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mb-1">{q.label}</p>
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
              })
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

// ─── Template Editor ─────────────────────────────────────────────────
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
        .from("anamnesis_templates").update({ questions: questions as any }).eq("id", template.id);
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
    <div className="bg-secondary/30 border border-border rounded-lg p-4 space-y-3">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Perguntas do Template</p>

      <div className="space-y-1.5">
        {questions.map((q, i) => (
          <div key={q.id} className="flex items-center gap-2 bg-background/50 rounded-md px-3 py-2">
            <span className="text-xs text-muted-foreground tabular-nums w-5">{i + 1}.</span>
            <span className="text-xs text-foreground flex-1 truncate">{q.label}</span>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">{q.type}</span>
            <button onClick={() => removeQuestion(q.id)} className="p-0.5 hover:text-destructive text-muted-foreground">
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap">
        <input type="text" placeholder="Nova pergunta..." value={newLabel} onChange={(e) => setNewLabel(e.target.value)}
          className="flex-1 min-w-[200px] h-8 px-3 bg-background border border-border rounded-md text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        <select value={newType} onChange={(e) => setNewType(e.target.value as Question["type"])}
          className="h-8 px-2 bg-background border border-border rounded-md text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
          <option value="text">Texto</option>
          <option value="number">Número</option>
          <option value="boolean">Sim/Não</option>
          <option value="select">Seleção</option>
        </select>
        {newType === "select" && (
          <input type="text" placeholder="Opções (vírgula)" value={newOptions} onChange={(e) => setNewOptions(e.target.value)}
            className="flex-1 min-w-[150px] h-8 px-3 bg-background border border-border rounded-md text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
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
