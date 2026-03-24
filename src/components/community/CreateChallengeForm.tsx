import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Props {
  onCreated: (id: string) => void;
  onCancel: () => void;
}

const scoringOptions = [
  { value: "workouts", label: "Por treinos realizados" },
  { value: "minutes", label: "Por minutos treinados" },
  { value: "streak", label: "Por dias consecutivos" },
];

export default function CreateChallengeForm({ onCreated, onCancel }: Props) {
  const { session } = useAuth();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [endDate, setEndDate] = useState("");
  const [scoringType, setScoringType] = useState("workouts");
  const [isTeamBased, setIsTeamBased] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !endDate) {
      toast.error("Preencha nome e data de término.");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("challenges")
        .insert({
          creator_id: session!.user.id,
          name: name.trim(),
          description: description.trim() || null,
          end_date: endDate,
          scoring_type: scoringType,
          is_team_based: isTeamBased,
          is_public: isPublic,
        })
        .select("id")
        .single();
      if (error) throw error;

      // Auto-join creator
      await supabase.from("challenge_members").insert({
        challenge_id: data.id,
        user_id: session!.user.id,
      });

      toast.success("Desafio criado!");
      onCreated(data.id);
    } catch {
      toast.error("Erro ao criar desafio.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3">
      <h3 className="text-sm font-display font-bold text-foreground">Novo Desafio</h3>

      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nome do desafio"
        className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Descrição (opcional)"
        rows={2}
        className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
      />

      <div>
        <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Data de Término</label>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary mt-1"
        />
      </div>

      <div>
        <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mb-1 block">Pontuação</label>
        <div className="flex flex-wrap gap-2">
          {scoringOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setScoringType(opt.value)}
              className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                scoringType === opt.value ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground hover:text-foreground")}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mb-1 block">Visibilidade</label>
        <div className="flex bg-secondary p-1 rounded-lg">
          <button
            onClick={() => setIsPublic(true)}
            className={cn("flex-1 px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
              isPublic ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
          >
            Público
          </button>
          <button
            onClick={() => setIsPublic(false)}
            className={cn("flex-1 px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
              !isPublic ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
          >
            Privado
          </button>
        </div>
      </div>

      <label className="flex items-center gap-2 cursor-pointer mt-2">
        <input type="checkbox" checked={isTeamBased} onChange={(e) => setIsTeamBased(e.target.checked)} className="rounded border-border" />
        <span className="text-sm text-foreground">Desafio por equipes</span>
      </label>

      <div className="flex gap-2 pt-1 mt-2">
        <button onClick={handleSubmit} disabled={loading} className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
          {loading ? "Criando..." : "Criar Desafio"}
        </button>
        <button onClick={onCancel} className="px-4 py-2 bg-secondary text-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors">
          Cancelar
        </button>
      </div>
    </div>
  );
}
