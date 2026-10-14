import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowLeft, User, Mail, Calendar, Activity, ShieldBan, ShieldCheck, ShieldAlert, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function AdminTrainerDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const { data: users, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("admin_get_users");
      if (error) throw error;
      return (data as any[]) || [];
    },
  });

  const { data: workoutsCount } = useQuery({
    queryKey: ["admin-trainer-workouts", id],
    enabled: !!id,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("workouts")
        .select("*", { count: "exact", head: true })
        .eq("trainer_id", id);
      if (error) return 0; // If they don't have workouts table structured like this, return 0
      return count || 0;
    },
  });

  const toggleBlock = useMutation({
    mutationFn: async ({ trainerId, blocked }: { trainerId: string; blocked: boolean }) => {
      const { error } = await (supabase as any)
        .from("profiles")
        .update({ blocked })
        .eq("id", trainerId);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      toast.success(variables.blocked ? "Personal bloqueado com sucesso." : "Personal desbloqueado com sucesso.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error: any) => {
      toast.error("Erro ao alterar status: " + error.message);
    }
  });

  if (isLoading || !users) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-[#AAFF00] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const trainer = users.find(u => u.id === id && u.role === "trainer");
  
  if (!trainer) {
    return (
      <div className="text-center py-20 text-[#8A8A8A]">
        Personal não encontrado.
      </div>
    );
  }

  const students = users.filter(u => u.role === "student" && u.trainer_id === trainer.id);

  const isSelf = currentUser?.id === trainer.id;

  const handleToggleBlock = () => {
    if (isSelf) {
      toast.error("Você não pode bloquear sua própria conta.");
      return;
    }
    const actionStr = trainer.blocked ? "desbloquear" : "bloquear";
    if (confirm(`Tem certeza que deseja ${actionStr} ${trainer.full_name || "este usuário"}?`)) {
      toggleBlock.mutate({ trainerId: trainer.id, blocked: !trainer.blocked });
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate("/admin/trainers")}
          className="p-2 hover:bg-[#2A2A2A] rounded-lg text-[#8A8A8A] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            {trainer.full_name || "Sem Nome"}
            {trainer.blocked ? (
              <span className="text-xs font-medium bg-[#FF4444]/10 text-[#FF4444] px-2 py-1 rounded-full uppercase tracking-wider">
                Bloqueado
              </span>
            ) : (
              <span className="text-xs font-medium bg-[#00CC66]/10 text-[#00CC66] px-2 py-1 rounded-full uppercase tracking-wider">
                Ativo
              </span>
            )}
          </h1>
          <p className="text-[#8A8A8A]">Detalhes do Personal Trainer</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="col-span-1 bg-[#1A1A1A] p-6 rounded-2xl border border-[#2A2A2A] space-y-6 h-fit">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#2A2A2A] rounded-full flex items-center justify-center text-[#8A8A8A]">
              <User className="w-8 h-8" />
            </div>
            <div>
              <p className="text-white font-medium">{trainer.full_name}</p>
              <p className="text-[#8A8A8A] text-sm mt-1">{trainer.role}</p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#2A2A2A]">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-[#8A8A8A]" />
              <span className="text-white">{trainer.email || "Sem email"}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <MessageCircle className="w-4 h-4 text-[#8A8A8A]" />
                <span className="text-white">WhatsApp: {trainer.whatsapp || 'Não informado'}</span>
              </div>
              {trainer.whatsapp && (() => {
                const clean = trainer.whatsapp.replace(/\D/g, "");
                const formatted = clean.length <= 11 ? `55${clean}` : clean;
                return (
                  <a href={`https://wa.me/${formatted}`} target="_blank" rel="noopener noreferrer" className="text-[#25D366] hover:underline text-sm">
                    Abrir WhatsApp
                  </a>
                );
              })()}
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-4 h-4 text-[#8A8A8A]" />
              <span className="text-white">
                Cadastro: {trainer.created_at ? format(new Date(trainer.created_at), "dd/MM/yyyy", { locale: ptBR }) : "-"}
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Activity className="w-4 h-4 text-[#8A8A8A]" />
              <span className="text-white">Treinos criados: {workoutsCount || 0}</span>
            </div>
          </div>

          <div className="pt-6 border-t border-[#2A2A2A]">
            {isSelf ? (
              <div className="flex items-center gap-2 px-4 py-3 bg-[#2A2A2A] rounded-xl text-[#8A8A8A] text-sm">
                <ShieldAlert className="w-4 h-4 text-[#AAFF00] flex-shrink-0" />
                <span>Você não pode bloquear sua própria conta.</span>
              </div>
            ) : (
              <>
                <Button
                  className={`w-full flex items-center justify-center gap-2 ${
                    trainer.blocked 
                      ? "bg-[#00CC66] hover:bg-[#00CC66]/90 text-white" 
                      : "bg-[#FF4444] hover:bg-[#FF4444]/90 text-white"
                  }`}
                  onClick={handleToggleBlock}
                  disabled={toggleBlock.isPending}
                >
                  {trainer.blocked ? <ShieldCheck className="w-4 h-4" /> : <ShieldBan className="w-4 h-4" />}
                  {trainer.blocked ? "Desbloquear Personal" : "Bloquear Personal"}
                </Button>
                <p className="text-xs text-[#8A8A8A] text-center mt-3">
                  {trainer.blocked 
                    ? "Permitir acesso à plataforma novamente." 
                    : "Impede o login futuro do personal. Os alunos atuais dele apenas verão um aviso."}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Students List */}
        <div className="col-span-1 md:col-span-2 bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] flex flex-col">
          <div className="p-6 border-b border-[#2A2A2A]">
            <h2 className="text-lg font-semibold text-white">Alunos Vinculados ({students.length})</h2>
          </div>
          
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#0F0F0F] border-b border-[#2A2A2A]">
                  <th className="p-4 text-sm font-medium text-[#8A8A8A]">Nome</th>
                  <th className="p-4 text-sm font-medium text-[#8A8A8A]">Email</th>
                  <th className="p-4 text-sm font-medium text-[#8A8A8A]">Vínculo</th>
                  <th className="p-4 text-sm font-medium text-[#8A8A8A]">Acesso</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-[#8A8A8A]">Nenhum aluno vinculado.</td>
                  </tr>
                ) : (
                  students.map((student, i) => (
                    <tr 
                      key={student.id} 
                      className={`cursor-pointer transition-colors hover:bg-[#2A2A2A] ${i % 2 === 0 ? "bg-[#141414]" : "bg-[#1A1A1A]"}`}
                      onClick={() => navigate(`/admin/students/${student.id}`)}
                    >
                      <td className="p-4">
                        <p className="font-medium text-white">{student.full_name || "Sem nome"}</p>
                      </td>
                      <td className="p-4 text-sm text-[#8A8A8A]">{student.email}</td>
                      <td className="p-4 text-sm text-[#8A8A8A]">
                        {student.created_at ? format(new Date(student.created_at), "dd/MM/yyyy", { locale: ptBR }) : "-"}
                      </td>
                      <td className="p-4 text-sm text-[#8A8A8A]">
                        {student.updated_at ? format(new Date(student.updated_at), "dd/MM/yyyy", { locale: ptBR }) : "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
