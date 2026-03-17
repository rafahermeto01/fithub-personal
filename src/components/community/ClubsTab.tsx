import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Plus, Copy, Users, Trophy, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const medalColors = ["text-yellow-400", "text-gray-400", "text-amber-600"];

export default function ClubsTab() {
  const { session } = useAuth();
  const userId = session?.user?.id;
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);
  const [rankingPeriod, setRankingPeriod] = useState<"weekly" | "monthly" | "total">("weekly");

  const { data: myClubs = [], isLoading } = useQuery({
    queryKey: ["my-clubs", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data: memberships } = await supabase
        .from("club_members")
        .select("club_id")
        .eq("user_id", userId);
      const ids = memberships?.map((m: any) => m.club_id) || [];
      if (ids.length === 0) return [];
      const { data, error } = await supabase
        .from("clubs")
        .select("*, club_members(count)")
        .in("id", ids)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!userId,
  });

  const { data: clubMembers = [] } = useQuery({
    queryKey: ["club-members", selectedClubId],
    queryFn: async () => {
      if (!selectedClubId) return [];
      const pointsCol = rankingPeriod === "weekly" ? "weekly_points" : rankingPeriod === "monthly" ? "monthly_points" : "total_points";
      const { data, error } = await supabase
        .from("club_members")
        .select("*, profiles:user_id(full_name, avatar_url)")
        .eq("club_id", selectedClubId)
        .order(pointsCol, { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!selectedClubId,
  });

  const selectedClub = myClubs.find((c: any) => c.id === selectedClubId);

  const handleCreate = async () => {
    if (!newName.trim()) { toast.error("Digite um nome."); return; }
    setCreating(true);
    try {
      const { data, error } = await supabase.from("clubs").insert({
        creator_id: userId!,
        name: newName.trim(),
        description: newDesc.trim() || null,
      }).select("id").single();
      if (error) throw error;
      await supabase.from("club_members").insert({ club_id: data.id, user_id: userId! });
      toast.success("Clube criado!");
      setNewName(""); setNewDesc(""); setShowCreate(false);
      queryClient.invalidateQueries({ queryKey: ["my-clubs"] });
      setSelectedClubId(data.id);
    } catch { toast.error("Erro ao criar clube."); }
    finally { setCreating(false); }
  };

  const joinByCode = async () => {
    if (!joinCode.trim()) return;
    const { data, error } = await supabase.from("clubs").select("id").eq("invite_code", joinCode.trim().toUpperCase()).single();
    if (error || !data) { toast.error("Código inválido."); return; }
    const { error: joinErr } = await supabase.from("club_members").insert({ club_id: data.id, user_id: userId! });
    if (joinErr?.message?.includes("duplicate")) toast.info("Você já está neste clube.");
    else if (joinErr) toast.error("Erro ao entrar.");
    else { toast.success("Você entrou no clube!"); queryClient.invalidateQueries({ queryKey: ["my-clubs"] }); }
    setJoinCode("");
  };

  if (selectedClubId && selectedClub) {
    const pointsKey = rankingPeriod === "weekly" ? "weekly_points" : rankingPeriod === "monthly" ? "monthly_points" : "total_points";
    return (
      <div className="space-y-4">
        <button onClick={() => setSelectedClubId(null)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>

        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-start justify-between mb-2">
            <h2 className="text-lg font-display font-bold text-foreground">{selectedClub.name}</h2>
            <button onClick={() => { navigator.clipboard.writeText(selectedClub.invite_code); toast.success("Código copiado!"); }}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-secondary rounded-lg text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
              <Copy className="w-3 h-3" />{selectedClub.invite_code}
            </button>
          </div>
          {selectedClub.description && <p className="text-sm text-muted-foreground">{selectedClub.description}</p>}
        </div>

        {/* Period Toggle */}
        <div className="flex gap-1 p-1 bg-card border border-border rounded-xl">
          {(["weekly", "monthly", "total"] as const).map((p) => (
            <button key={p} onClick={() => setRankingPeriod(p)}
              className={cn("flex-1 py-2 text-xs font-medium rounded-lg transition-all",
                rankingPeriod === p ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground")}>
              {p === "weekly" ? "Semanal" : p === "monthly" ? "Mensal" : "Geral"}
            </button>
          ))}
        </div>

        {/* Ranking */}
        <div className="bg-card border border-border rounded-xl p-4">
          {/* Podium for top 3 */}
          {clubMembers.length >= 1 && (
            <div className="flex items-end justify-center gap-3 mb-6 pt-4">
              {[1, 0, 2].map((idx) => {
                const member = clubMembers[idx];
                if (!member) return <div key={idx} className="w-20" />;
                const profile = member.profiles as any;
                const isFirst = idx === 0;
                return (
                  <motion.div key={member.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className={cn("flex flex-col items-center", isFirst ? "order-1" : idx === 1 ? "order-0" : "order-2")}>
                    <Trophy className={cn("w-5 h-5 mb-1", medalColors[idx])} />
                    <div className={cn("rounded-full bg-secondary flex items-center justify-center overflow-hidden mb-1",
                      isFirst ? "w-14 h-14 ring-2 ring-primary" : "w-10 h-10")}>
                      {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" /> :
                        <span className="text-xs font-bold text-muted-foreground">{(profile?.full_name || "?")[0]}</span>}
                    </div>
                    <p className="text-xs font-medium text-foreground text-center truncate max-w-[80px]">{profile?.full_name || "Anônimo"}</p>
                    <p className="text-[10px] font-bold text-primary tabular-nums">{Number(member[pointsKey]).toFixed(0)} pts</p>
                  </motion.div>
                );
              })}
            </div>
          )}

          <div className="space-y-1">
            {clubMembers.map((m: any, i: number) => {
              const profile = m.profiles as any;
              return (
                <div key={m.id} className={cn("flex items-center gap-3 px-3 py-2 rounded-lg",
                  m.user_id === userId ? "bg-primary/10" : i < 3 ? "bg-secondary/50" : "")}>
                  <span className="text-xs font-bold text-muted-foreground w-5 tabular-nums">{i + 1}</span>
                  <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
                    {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" /> :
                      <span className="text-[10px] font-bold text-muted-foreground">{(profile?.full_name || "?")[0]}</span>}
                  </div>
                  <span className="flex-1 text-sm text-foreground truncate">{profile?.full_name || "Anônimo"}</span>
                  <span className="text-xs font-bold text-primary tabular-nums">{Number(m[pointsKey]).toFixed(0)}</span>
                </div>
              );
            })}
          </div>

          {clubMembers.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Nenhum membro ainda.</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Join by code */}
      <div className="flex gap-2">
        <input value={joinCode} onChange={(e) => setJoinCode(e.target.value)} placeholder="Código do clube..."
          className="flex-1 bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        <button onClick={joinByCode} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">Entrar</button>
        <button onClick={() => setShowCreate(!showCreate)} className="px-4 py-2 bg-secondary text-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors"><Plus className="w-4 h-4" /></button>
      </div>

      {/* Create Form */}
      {showCreate && (
        <div className="bg-card border border-border rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-display font-bold text-foreground">Novo Clube</h3>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nome do clube"
            className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Descrição (opcional)" rows={2}
            className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none" />
          <div className="flex gap-2">
            <button onClick={handleCreate} disabled={creating} className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
              {creating ? "Criando..." : "Criar Clube"}
            </button>
            <button onClick={() => setShowCreate(false)} className="px-4 py-2 bg-secondary text-foreground rounded-lg text-sm font-medium">Cancelar</button>
          </div>
        </div>
      )}

      {/* My Clubs */}
      {myClubs.length > 0 && (
        <div className="space-y-2">
          {myClubs.map((c: any) => (
            <button key={c.id} onClick={() => setSelectedClubId(c.id)}
              className="w-full bg-card border border-border rounded-xl p-4 text-left hover:bg-secondary/30 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{c.name}</p>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <Users className="w-3 h-3" />{c.club_members?.[0]?.count || 0} membros
                  </span>
                </div>
                <span className="text-xs font-mono text-muted-foreground">{c.invite_code}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {isLoading && <div className="space-y-2">{[1,2].map(i => <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />)}</div>}

      {!isLoading && myClubs.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12">
          <Users className="w-8 h-8 text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">Crie ou entre em um clube para começar!</p>
        </div>
      )}
    </div>
  );
}
