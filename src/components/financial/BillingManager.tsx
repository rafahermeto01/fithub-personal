import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function BillingManager() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ student_plan_id: "", amount: "", due_date: "" });

  // Fetch student_plans with student name and plan name
  const { data: studentPlans = [] } = useQuery({
    queryKey: ["student-plans-list", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("student_plans")
        .select("*, plans(name, price), profiles!student_plans_student_id_fkey(full_name)")
        .eq("trainer_id", user!.id);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["billing-payments", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("*, student_plans(*, plans(name)), profiles!payments_student_id_fkey(full_name)")
        .eq("trainer_id", user!.id)
        .order("due_date", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const createPayment = useMutation({
    mutationFn: async () => {
      const sp = studentPlans.find((s: any) => s.id === form.student_plan_id);
      if (!sp) throw new Error("Plano não encontrado");
      const { error } = await supabase.from("payments").insert({
        student_plan_id: form.student_plan_id,
        trainer_id: user!.id,
        student_id: sp.student_id,
        amount: parseFloat(form.amount) || Number(sp.plans?.price) || 0,
        due_date: form.due_date,
        status: "pending",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["billing-payments"] });
      queryClient.invalidateQueries({ queryKey: ["financial-payments"] });
      toast.success("Cobrança criada!");
      setForm({ student_plan_id: "", amount: "", due_date: "" });
      setOpen(false);
    },
    onError: () => toast.error("Erro ao criar cobrança."),
  });

  const markAsPaid = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("payments")
        .update({ status: "paid", paid_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["billing-payments"] });
      queryClient.invalidateQueries({ queryKey: ["financial-payments"] });
      toast.success("Pagamento confirmado!");
    },
  });

  const markAsOverdue = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("payments")
        .update({ status: "overdue" })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["billing-payments"] });
      queryClient.invalidateQueries({ queryKey: ["financial-payments"] });
    },
  });

  // Auto-fill amount when selecting student plan
  function onSelectStudentPlan(spId: string) {
    const sp = studentPlans.find((s: any) => s.id === spId);
    setForm({
      ...form,
      student_plan_id: spId,
      amount: sp?.plans?.price ? String(sp.plans.price) : form.amount,
    });
  }

  const statusConfig: Record<string, { label: string; icon: any; className: string }> = {
    paid: { label: "Pago", icon: CheckCircle, className: "bg-primary/10 text-primary" },
    pending: { label: "Pendente", icon: Clock, className: "bg-yellow-500/10 text-yellow-600" },
    overdue: { label: "Atrasado", icon: AlertTriangle, className: "bg-destructive/10 text-destructive" },
  };

  if (isLoading) return <div className="space-y-2">{[1, 2, 3].map((i) => <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />)}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">Cobranças</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="gap-1">
              <Plus className="w-3.5 h-3.5" /> Nova Cobrança
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova Cobrança</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Select value={form.student_plan_id} onValueChange={onSelectStudentPlan}>
                <SelectTrigger><SelectValue placeholder="Selecione aluno / plano" /></SelectTrigger>
                <SelectContent>
                  {studentPlans.map((sp: any) => (
                    <SelectItem key={sp.id} value={sp.id}>
                      {(sp.profiles as any)?.full_name || "Aluno"} — {(sp.plans as any)?.name || "Plano"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input placeholder="Valor (R$)" type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              <Input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
              <Button className="w-full" onClick={() => createPayment.mutate()} disabled={!form.student_plan_id || !form.due_date || createPayment.isPending}>
                {createPayment.isPending ? "Criando..." : "Criar Cobrança"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {studentPlans.length === 0 && (
        <div className="bg-secondary/50 border border-border rounded-lg p-4 mb-4">
          <p className="text-xs text-muted-foreground">Nenhum aluno vinculado a um plano ainda. Atribua planos na aba de Pagamentos do perfil do aluno.</p>
        </div>
      )}

      {payments.length === 0 ? (
        <div className="flex items-center justify-center py-8">
          <p className="text-sm text-muted-foreground">Nenhuma cobrança registrada.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {payments.map((payment: any) => {
            const cfg = statusConfig[payment.status] || statusConfig.pending;
            const StatusIcon = cfg.icon;
            return (
              <div key={payment.id} className="bg-secondary/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {(payment.profiles as any)?.full_name || "Aluno"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(payment.student_plans as any)?.plans?.name || "Plano"} · Venc. {new Date(payment.due_date).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground tabular-nums">R$ {Number(payment.amount).toFixed(2)}</span>
                    <Badge variant="secondary" className={cn("text-[10px] gap-1", cfg.className)}>
                      <StatusIcon className="w-3 h-3" />
                      {cfg.label}
                    </Badge>
                  </div>
                </div>
                {payment.status !== "paid" && (
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" variant="default" className="text-xs gap-1" onClick={() => markAsPaid.mutate(payment.id)}>
                      <CheckCircle className="w-3 h-3" /> Marcar como Pago
                    </Button>
                    {payment.status === "pending" && (
                      <Button size="sm" variant="outline" className="text-xs gap-1 text-destructive" onClick={() => markAsOverdue.mutate(payment.id)}>
                        <AlertTriangle className="w-3 h-3" /> Marcar Atrasado
                      </Button>
                    )}
                  </div>
                )}
                {payment.paid_at && (
                  <p className="text-[10px] text-muted-foreground mt-2">
                    Pago em {new Date(payment.paid_at).toLocaleDateString("pt-BR")}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
