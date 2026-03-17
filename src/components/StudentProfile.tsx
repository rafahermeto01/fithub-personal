import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, TrendingUp, ClipboardList, CreditCard, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import TrainerRoutineManager from "./TrainerRoutineManager";

interface Student {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  status: string;
  last_workout_at: string | null;
  created_at: string;
}

const tabs = [
  { id: "treinos", label: "Treinos", icon: Activity },
  { id: "progresso", label: "Progresso", icon: TrendingUp },
  { id: "avaliacoes", label: "Avaliações", icon: ClipboardList },
  { id: "pagamentos", label: "Pagamentos", icon: CreditCard },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function StudentProfile({ student }: { student: Student }) {
  const [activeTab, setActiveTab] = useState<TabId>("treinos");

  return (
    <div>
      {/* Student Header */}
      <div className="bg-card border border-border rounded-xl p-5 mb-4 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
          {student.avatar_url ? (
            <img src={student.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <User className="w-6 h-6 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-display font-bold text-foreground truncate">
            {student.full_name || "Sem nome"}
          </h2>
          <div className="flex items-center gap-3 mt-1">
            <span
              className={cn(
                "text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md",
                student.status === "active"
                  ? "bg-primary/10 text-primary"
                  : "bg-destructive/10 text-destructive"
              )}
            >
              {student.status === "active" ? "Ativo" : "Inativo"}
            </span>
            <span className="text-xs text-muted-foreground">
              Desde {new Date(student.created_at).toLocaleDateString("pt-BR")}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-card border border-border rounded-xl mb-4 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-all duration-200 whitespace-nowrap",
              activeTab === tab.id
                ? "bg-secondary text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-card border border-border rounded-xl p-5">
        {activeTab === "treinos" && (
          <TrainerRoutineManager studentId={student.id} studentName={student.full_name || "Aluno"} />
        )}

        {activeTab === "progresso" && (
          <div className="flex flex-col items-center justify-center py-8">
            <TrendingUp className="w-6 h-6 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">Progresso será implementado em breve.</p>
          </div>
        )}

        {activeTab === "avaliacoes" && (
          <div className="flex flex-col items-center justify-center py-8">
            <ClipboardList className="w-6 h-6 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">Avaliações serão implementadas em breve.</p>
          </div>
        )}

        {activeTab === "pagamentos" && (
          <div className="flex flex-col items-center justify-center py-8">
            <CreditCard className="w-6 h-6 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">Pagamentos serão implementados em breve.</p>
          </div>
        )}
      </div>
    </div>
  );
}
