import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Users, Activity, AlertTriangle, Plus, Copy, Check, ArrowLeft, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import AppLayout from "@/components/AppLayout";
import DashboardCard from "@/components/DashboardCard";
import StudentProfile from "@/components/StudentProfile";
import WhatsAppButtons from "@/components/WhatsAppButtons";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type StatusFilter = "all" | "active" | "inactive";

interface Student {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  status: string;
  last_workout_at: string | null;
  created_at: string;
  whatsapp: string | null;
}

export default function StudentsPage() {
  const { profile, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [copied, setCopied] = useState(false);

  // Fetch students
  const { data: students = [], isLoading } = useQuery({
    queryKey: ["students", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, status, last_workout_at, created_at, whatsapp")
        .eq("trainer_id", user!.id)
        .eq("role", "student")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as Student[];
    },
    enabled: !!user,
  });

  const { data: pendingPayments = [] } = useQuery({
    queryKey: ["pending-payments", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("student_id, amount, status")
        .eq("trainer_id", user!.id)
        .in("status", ["pending", "overdue"]);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  function getStudentPendingPayment(studentId: string) {
    const payment = pendingPayments.find((p: any) => p.student_id === studentId);
    return {
      hasPending: !!payment,
      amount: payment ? Number(payment.amount) : 0,
    };
  }

  // Generate invite code
  const generateCode = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("generate_invite_code");
      if (error) throw error;
      // Update profile with new code
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ invite_code: data })
        .eq("id", user!.id);
      if (updateError) throw updateError;
      return data as string;
    },
    onSuccess: (code) => {
      toast({ title: "Novo código gerado!", description: `Código: ${code}` });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err: any) => {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    },
  });

  const copyCode = () => {
    if (profile?.invite_code) {
      navigator.clipboard.writeText(profile.invite_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Filter students
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const filtered = students.filter((s) => {
    const matchesSearch = !search || s.full_name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = students.filter((s) => s.status === "active").length;
  const trainedToday = students.filter((s) => {
    if (!s.last_workout_at) return false;
    const d = new Date(s.last_workout_at);
    return d.toDateString() === now.toDateString();
  }).length;
  const inactiveWeek = students.filter((s) => {
    if (!s.last_workout_at) return s.status === "active"; // active but never trained
    return new Date(s.last_workout_at) < sevenDaysAgo && s.status === "active";
  }).length;

  const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
  const inactiveFiveDays = students.filter((s) => {
    if (!s.last_workout_at) return s.status === "active";
    return new Date(s.last_workout_at) < fiveDaysAgo && s.status === "active";
  }).length;

  // Student profile view
  if (selectedStudent) {
    return (
      <AppLayout>
        <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
          <button
            onClick={() => setSelectedStudent(null)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para alunos
          </button>
          <StudentProfile student={selectedStudent} />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
        >
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Alunos</h1>
            <p className="text-muted-foreground text-sm mt-1">Gerencie seus alunos e convites.</p>
          </div>

          {/* Invite Code */}
          <div className="flex items-center gap-2">
            {profile?.invite_code && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={copyCode}
                className="flex items-center gap-2 h-10 px-4 bg-card border border-border rounded-lg text-sm font-mono text-foreground hover:border-primary/50 transition-colors"
              >
                <span className="text-primary font-semibold">{profile.invite_code}</span>
                {copied ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
              </motion.button>
            )}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => generateCode.mutate()}
              disabled={generateCode.isPending}
              className="flex items-center gap-2 h-10 px-4 bg-primary text-primary-foreground font-semibold text-sm rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Gerar Código</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 w-full">
          <DashboardCard
            title="Ativos"
            value={String(activeCount)}
            icon={<Users className="w-4 h-4 text-primary" />}
            accent
          />
          <DashboardCard
            title="Treinaram Hoje"
            value={String(trainedToday)}
            icon={<Activity className="w-4 h-4 text-muted-foreground" />}
          />
          <DashboardCard
            title="Inativos +7d"
            value={String(inactiveWeek)}
            icon={<AlertTriangle className="w-4 h-4 text-destructive" />}
          />
          <DashboardCard
            title="Sem treino 5d+"
            value={String(inactiveFiveDays)}
            icon={<MessageCircle className="w-4 h-4 text-[#25D366]" />}
          />
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar aluno..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-10 pr-4 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
            />
          </div>
          <div className="flex gap-1 p-1 bg-card border border-border rounded-lg">
            {(["all", "active", "inactive"] as StatusFilter[]).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200",
                  statusFilter === s
                    ? "bg-secondary text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {s === "all" ? "Todos" : s === "active" ? "Ativos" : "Inativos"}
              </button>
            ))}
          </div>
        </div>

        {/* Students List */}
        <div className="space-y-2">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-xl p-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-32" />
                    <div className="h-3 bg-muted rounded w-48" />
                  </div>
                </div>
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="bg-card border border-border rounded-xl p-12 flex flex-col items-center justify-center">
              <Users className="w-8 h-8 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">
                {students.length === 0
                  ? "Nenhum aluno cadastrado. Compartilhe seu código de convite!"
                  : "Nenhum aluno encontrado com esses filtros."}
              </p>
            </div>
          ) : (
            <AnimatePresence>
              {filtered.map((student) => (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  whileTap={{ scale: 0.98 }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setSelectedStudent(student);
                    }
                  }}
                  onClick={() => setSelectedStudent(student)}
                  className="w-full bg-card border border-border rounded-xl p-4 flex items-center gap-3 hover:border-primary/30 transition-colors text-left cursor-pointer"
                >
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
                    {student.avatar_url ? (
                      <img src={student.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-sm font-semibold text-muted-foreground">
                        {student.full_name?.charAt(0)?.toUpperCase() || "?"}
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {student.full_name || "Sem nome"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Último treino:{" "}
                      {student.last_workout_at
                        ? new Date(student.last_workout_at).toLocaleDateString("pt-BR")
                        : "Nenhum"}
                    </p>
                  </div>

                  {/* WhatsApp Buttons */}
                  <WhatsAppButtons
                    student={student}
                    trainerName={profile?.full_name || "Personal"}
                    hasPendingPayment={getStudentPendingPayment(student.id).hasPending}
                    pendingAmount={getStudentPendingPayment(student.id).amount}
                  />

                  {/* Status Badge */}
                  <span
                    className={cn(
                      "text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-md",
                      student.status === "active"
                        ? "bg-primary/10 text-primary"
                        : "bg-destructive/10 text-destructive"
                    )}
                  >
                    {student.status === "active" ? "Ativo" : "Inativo"}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
