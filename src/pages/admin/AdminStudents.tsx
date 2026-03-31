import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight, ShieldBan, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function AdminStudents() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  const { data: users, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("admin_get_users");
      if (error) throw error;
      return (data as any[]) || [];
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-[#AAFF00] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const allStudents = users?.filter(u => u.role === "student") || [];
  
  const studentsWithTrainer = allStudents.map(student => {
    const trainer = users?.find(u => u.id === student.trainer_id && u.role === "trainer");
    return { ...student, trainerName: trainer?.full_name || "Nenhum" };
  });

  // Filters
  const filtered = studentsWithTrainer.filter(s => {
    const matchSearch = 
      s.full_name?.toLowerCase().includes(search.toLowerCase()) || 
      s.email?.toLowerCase().includes(search.toLowerCase());
      
    const matchFilter = 
      filter === "all" ? true :
      filter === "active" ? !s.blocked :
      filter === "blocked" ? s.blocked : 
      filter === "no_trainer" ? !s.trainer_id : true;
      
    return matchSearch && matchFilter;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-[#8A8A8A]">
            Alunos
          </h1>
          <p className="text-[#8A8A8A] mt-1">Gerencie os alunos cadastrados na plataforma.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-[#1A1A1A] p-4 rounded-xl border border-[#2A2A2A]">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8A8A8A]" />
          <input 
            type="text" 
            placeholder="Buscar por nome ou email..." 
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full h-11 pl-10 pr-4 bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg text-white focus:outline-none focus:border-[#AAFF00] transition-colors"
          />
        </div>
        <select 
          value={filter} 
          onChange={(e) => { setFilter(e.target.value); setPage(1); }}
          className="h-11 px-4 bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg text-white focus:outline-none focus:border-[#AAFF00] min-w-[150px]"
        >
          <option value="all">Todos</option>
          <option value="active">Ativos</option>
          <option value="blocked">Bloqueados</option>
          <option value="no_trainer">Sem Personal</option>
        </select>
      </div>

      <div className="bg-[#1A1A1A] rounded-xl border border-[#2A2A2A] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0F0F0F] border-b border-[#2A2A2A]">
                <th className="p-4 text-sm font-medium text-[#8A8A8A]">Nome</th>
                <th className="p-4 text-sm font-medium text-[#8A8A8A]">Email</th>
                <th className="p-4 text-sm font-medium text-[#8A8A8A]">Personal</th>
                <th className="p-4 text-sm font-medium text-[#8A8A8A]">WhatsApp</th>
                <th className="p-4 text-sm font-medium text-[#8A8A8A]">Cadastro</th>
                <th className="p-4 text-sm font-medium text-[#8A8A8A]">Último Acesso</th>
                <th className="p-4 text-sm font-medium text-[#8A8A8A]">Status</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#8A8A8A]">
                    Nenhum aluno encontrado.
                  </td>
                </tr>
              ) : (
                paginated.map((student, index) => (
                  <tr 
                    key={student.id} 
                    onClick={() => navigate(`/admin/students/${student.id}`)}
                    className={`cursor-pointer transition-colors hover:bg-[#2A2A2A] ${index % 2 === 0 ? "bg-[#141414]" : "bg-[#1A1A1A]"}`}
                  >
                    <td className="p-4">
                      <p className="font-medium text-white">{student.full_name || "Sem nome"}</p>
                    </td>
                    <td className="p-4 text-sm text-[#8A8A8A]">{student.email}</td>
                    <td className="p-4 text-sm text-[#8A8A8A]">{student.trainerName}</td>
                    <td className="p-4 text-sm text-[#8A8A8A]">{student.whatsapp || "—"}</td>
                    <td className="p-4 text-sm text-[#8A8A8A]">
                      {student.created_at ? format(new Date(student.created_at), "dd/MM/yyyy", { locale: ptBR }) : "-"}
                    </td>
                    <td className="p-4 text-sm text-[#8A8A8A]">
                      {student.updated_at ? format(new Date(student.updated_at), "dd/MM/yyyy", { locale: ptBR }) : "-"}
                    </td>
                    <td className="p-4">
                      {student.blocked ? (
                        <div className="flex items-center gap-1.5 text-[#FF4444] text-xs font-medium bg-[#FF4444]/10 w-fit px-2 py-1 rounded-full">
                          <ShieldBan className="w-3.5 h-3.5" />
                          <span>Bloqueado</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[#00CC66] text-xs font-medium bg-[#00CC66]/10 w-fit px-2 py-1 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Ativo</span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-[#2A2A2A]">
            <p className="text-sm text-[#8A8A8A]">
              Mostrando {((page - 1) * ITEMS_PER_PAGE) + 1} a {Math.min(page * ITEMS_PER_PAGE, filtered.length)} de {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg bg-[#0F0F0F] border border-[#2A2A2A] text-white disabled:opacity-50 hover:bg-[#2A2A2A]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg bg-[#0F0F0F] border border-[#2A2A2A] text-white disabled:opacity-50 hover:bg-[#2A2A2A]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
