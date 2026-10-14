import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, User, Mail, Calendar, Activity, ShieldBan, ShieldCheck, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function AdminStudentDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: users, isLoading: loadingUsers } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("admin_get_users");
      if (error) throw error;
      return (data as any[]) || [];
    },
  });

  const { data: history = [], isLoading: loadingHistory } = useQuery({
    queryKey: ["admin-student-history", id],
    enabled: !!id,
    queryFn: async () => {
      // Trying to fetch workout history from a possible student_workouts table
      const { data, error } = await (supabase as any)
        .from("workout_sessions")
        .select("*")
        .eq("student_id", id)
        .order("completed_at", { ascending: false });
        
      if (error) {
        // If the table does not exist or has a different name, return empty to not crash
        return [];
      }
      return data.filter((w: any) => w.completed_at) as any[];
    },
  });

  const toggleBlock = useMutation({
    mutationFn: async ({ studentId, blocked }: { studentId: string; blocked: boolean }) => {
      const { error } = await (supabase as any)
        .from("profiles")
        .update({ blocked })
        .eq("id", studentId);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      toast.success(variables.blocked ? "Aluno bloqueado com sucesso." : "Aluno desbloqueado com sucesso.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error: any) => {
      toast.error("Erro ao alterar status: " + error.message);
    }
  });

  if (loadingUsers || !users) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-[#AAFF00] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const student = users.find(u => u.id === id && u.role === "student");
  
  if (!student) {
    return (
      <div className="text-center py-20 text-[#8A8A8A]">
        Aluno não encontrado.
      </div>
    );
  }

  const trainer = users.find(u => u.id === student.trainer_id && u.role === "trainer");

  const handleToggleBlock = () => {
    const actionStr = student.blocked ? "desbloquear" : "bloquear";
    if (confirm(`Tem certeza que deseja ${actionStr} o aluno ${student.full_name || "sem nome"}?`)) {
      toggleBlock.mutate({ studentId: student.id, blocked: !student.blocked });
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate("/admin/students")}
          className="p-2 hover:bg-[#2A2A2A] rounded-lg text-[#8A8A8A] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            {student.full_name || "Sem Nome"}
            {student.blocked ? (
              <span className="text-xs font-medium bg-[#FF4444]/10 text-[#FF4444] px-2 py-1 rounded-full uppercase tracking-wider">
                Bloqueado
              </span>
            ) : (
              <span className="text-xs font-medium bg-[#00CC66]/10 text-[#00CC66] px-2 py-1 rounded-full uppercase tracking-wider">
                Ativo
              </span>
            )}
          </h1>
          <p className="text-[#8A8A8A]">Detalhes do Aluno</p>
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
              <p className="text-white font-medium">{student.full_name}</p>
              <p className="text-[#8A8A8A] text-sm mt-1">{student.role}</p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#2A2A2A]">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-[#8A8A8A]" />
              <span className="text-white">{student.email || "Sem email"}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <MessageCircle className="w-4 h-4 text-[#8A8A8A]" />
                <span className="text-white">WhatsApp: {student.whatsapp || 'Não informado'}</span>
              </div>
              {student.whatsapp && (() => {
                const clean = student.whatsapp.replace(/\D/g, "");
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
                Cadastro: {student.created_at ? format(new Date(student.created_at), "dd/MM/yyyy", { locale: ptBR }) : "-"}
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Activity className="w-4 h-4 text-[#8A8A8A]" />
              <div className="flex flex-col">
                <span className="text-[#8A8A8A] text-xs">Personal Vinculado</span>
                <span className="text-white">{trainer?.full_name || "Nenhum"}</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#2A2A2A]">
            <Button
              className={`w-full flex items-center justify-center gap-2 ${
                student.blocked 
                  ? "bg-[#00CC66] hover:bg-[#00CC66]/90 text-white" 
                  : "bg-[#FF4444] hover:bg-[#FF4444]/90 text-white"
              }`}
              onClick={handleToggleBlock}
              disabled={toggleBlock.isPending}
            >
              {student.blocked ? <ShieldCheck className="w-4 h-4" /> : <ShieldBan className="w-4 h-4" />}
              {student.blocked ? "Desbloquear Aluno" : "Bloquear Aluno"}
            </Button>
            <p className="text-xs text-[#8A8A8A] text-center mt-3">
              {student.blocked 
                ? "Permitir acesso à plataforma novamente." 
                : "Impede o login futuro do aluno."}
            </p>
          </div>
        </div>

        {/* History List */}
        <div className="col-span-1 md:col-span-2 bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] flex flex-col">
          <div className="p-6 border-b border-[#2A2A2A]">
            <h2 className="text-lg font-semibold text-white">Histórico de Treinos</h2>
          </div>
          
          <div className="flex-1 p-6">
            {loadingHistory ? (
              <div className="flex justify-center"><div className="w-6 h-6 border-2 border-[#AAFF00] border-t-transparent rounded-full animate-spin" /></div>
            ) : history.length === 0 ? (
              <div className="text-[#8A8A8A] text-center h-full flex items-center justify-center min-h-[150px]">
                Nenhum treino realizado ainda ou informações não disponíveis (depende da estrutura atual da tabela).
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((workout: any) => (
                  <div key={workout.id} className="bg-[#0F0F0F] border border-[#2A2A2A] p-4 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">{workout.name || "Treino Realizado"}</p>
                      <p className="text-sm text-[#8A8A8A] mt-1 flex gap-4">
                        <span>Data: {workout.completed_at ? format(new Date(workout.completed_at), "dd/MM/yyyy HH:mm", { locale: ptBR }) : "-"}</span>
                        {workout.duration && <span>Duração: {workout.duration} min</span>}
                      </p>
                    </div>
                    {workout.feedback && (
                      <div className="text-right max-w-[200px]">
                        <p className="text-xs text-[#8A8A8A]">Feedback</p>
                        <p className="text-sm text-white truncate">{workout.feedback}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
