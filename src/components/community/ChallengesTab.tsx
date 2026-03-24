import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Plus, Copy, Users, Flame, Clock, Trophy, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import CreateChallengeForm from "./CreateChallengeForm";
import ChallengeDetail from "./ChallengeDetail";

export default function ChallengesTab() {
  const { session } = useAuth();
  const userId = session?.user?.id;
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);

  const { data: myChallenges = [], isLoading } = useQuery({
    queryKey: ["my-challenges", userId],
    queryFn: async () => {
      if (!userId) return [];
      // Get challenges I'm a member of
      const { data: memberships, error: mErr } = await supabase
        .from("challenge_members")
        .select("challenge_id")
        .eq("user_id", userId);
      if (mErr) throw mErr;

      const ids = memberships?.map((m: any) => m.challenge_id) || [];
      if (ids.length === 0) return [];

      const { data, error } = await supabase
        .from("challenges")
        .select("*, challenge_members(count)")
        .in("id", ids)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!userId,
  });

  const { data: discoverChallenges = [] } = useQuery({
    queryKey: ["discover-challenges", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("challenges")
        .select("*, challenge_members(count)")
        .eq("status", "active")
        .eq("is_public", true)
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data || [];
    },
    enabled: !!userId,
  });

  const joinMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      const { error } = await supabase
        .from("challenge_members")
        .insert({ challenge_id: challengeId, user_id: userId! });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-challenges"] });
      queryClient.invalidateQueries({ queryKey: ["discover-challenges"] });
      toast.success("Você entrou no desafio!");
    },
    onError: (e: any) => {
      if (e.message?.includes("duplicate")) toast.info("Você já participa deste desafio.");
      else toast.error("Erro ao entrar no desafio.");
    },
  });

  const joinByCode = async () => {
    if (!joinCode.trim()) return;
    const { data, error } = await supabase
      .from("challenges")
      .select("id")
      .eq("invite_code", joinCode.trim().toUpperCase())
      .single();
    if (error || !data) {
      toast.error("Código inválido.");
      return;
    }
    joinMutation.mutate(data.id);
    setJoinCode("");
  };

  const scoringLabels: Record<string, string> = {
    workouts: "Treinos",
    minutes: "Minutos",
    calories: "Calorias",
    streak: "Sequência",
  };

  if (selectedChallengeId) {
    return (
      <div>
        <button
          onClick={() => setSelectedChallengeId(null)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>
        <ChallengeDetail challengeId={selectedChallengeId} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Join by code */}
      <div className="flex gap-2">
        <input
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value)}
          placeholder="Código do desafio..."
          className="flex-1 bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <button onClick={joinByCode} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
          Entrar
        </button>
        <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-secondary text-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors">
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <AnimatePresence>
        {showCreate && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            <CreateChallengeForm
              onCreated={(id) => {
                setShowCreate(false);
                queryClient.invalidateQueries({ queryKey: ["my-challenges"] });
                queryClient.invalidateQueries({ queryKey: ["discover-challenges"] });
                setSelectedChallengeId(id);
              }}
              onCancel={() => setShowCreate(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* My Challenges */}
      {myChallenges.length > 0 && (
        <div>
          <h3 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-2">Meus Desafios</h3>
          <div className="space-y-2">
            {myChallenges.map((c: any) => (
              <button
                key={c.id}
                onClick={() => setSelectedChallengeId(c.id)}
                className="w-full bg-card border border-border rounded-xl p-4 text-left hover:bg-secondary/30 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{c.name}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Flame className="w-3 h-3" />
                        {scoringLabels[c.scoring_type] || c.scoring_type}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {c.challenge_members?.[0]?.count || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        até {new Date(c.end_date).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                  </div>
                  <span className={cn("text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md",
                    c.status === "active" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                    {c.status === "active" ? "Ativo" : "Encerrado"}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Discover */}
      {discoverChallenges.length > 0 && (
        <div>
          <h3 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-2">Descobrir</h3>
          <div className="space-y-2">
            {discoverChallenges.filter((c: any) => !myChallenges.some((m: any) => m.id === c.id)).map((c: any) => (
              <div key={c.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{c.name}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Flame className="w-3 h-3" />{scoringLabels[c.scoring_type]}</span>
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{c.challenge_members?.[0]?.count || 0}</span>
                  </div>
                </div>
                <button
                  onClick={() => joinMutation.mutate(c.id)}
                  className="px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors"
                >
                  Entrar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {isLoading && <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-20 bg-muted rounded-lg animate-pulse" />)}</div>}

      {!isLoading && myChallenges.length === 0 && discoverChallenges.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12">
          <Trophy className="w-8 h-8 text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">Crie ou entre em um desafio para começar!</p>
        </div>
      )}
    </div>
  );
}
