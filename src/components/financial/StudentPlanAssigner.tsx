import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, Package, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const PERIODICITY_LABELS: Record<string, string> = {
  monthly: "Mensal",
  quarterly: "Trimestral",
  semiannual: "Semestral",
  annual: "Anual",
};

interface Props {
  studentId: string;
  studentName: string;
}

export default function StudentPlanAssigner({ studentId, studentName }: Props) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedPlanId, setSelectedPlanId] = useState("");

  const { data: plans = [] } = useQuery({
    queryKey: ["plans", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("plans")
        .select("*")
        .eq("trainer_id", user!.id)
        .eq("is_active", true)
        .order("name");
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const { data: currentPlan, isLoading } = useQuery({
    queryKey: ["student-plan", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("student_plans")
        .select("*, plans(*)")
        .eq("student_id", studentId)
        .eq("trainer_id", user!.id)
        .eq("status", "active")
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const assignMutation = useMutation({
    mutationFn: async () => {
      // Deactivate current plan if exists
      if (currentPlan) {
        await supabase.from("student_plans").update({ status: "inactive" }).eq("id", currentPlan.id);
      }
      const { data: newPlan, error: insertError } = await supabase.from("student_plans").insert({
        student_id: studentId,
        plan_id: selectedPlanId,
        trainer_id: user!.id,
      }).select().single();
      if (insertError) throw insertError;

      const plan = plans.find((p: any) => p.id === selectedPlanId);
      if (plan) {
        const todayStr = new Date().toISOString().split("T")[0];
        const { error: paymentError } = await supabase.from("payments").insert({
          student_plan_id: newPlan.id,
          trainer_id: user!.id,
          student_id: studentId,
          amount: plan.price,
          due_date: todayStr,
          status: "pending"
        });
        if (paymentError) throw paymentError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-plan", studentId] });
      queryClient.invalidateQueries({ queryKey: ["student-plans-list"] });
      queryClient.invalidateQueries({ queryKey: ["billing-payments"] });
      queryClient.invalidateQueries({ queryKey: ["financial-payments"] });
      toast.success("Plano atribuído e primeira cobrança gerada!");
      setSelectedPlanId("");
    },
    onError: () => toast.error("Erro ao atribuir plano."),
  });

  if (isLoading) return <div className="h-20 bg-muted rounded-lg animate-pulse" />;

  return (
    <div>
      {currentPlan ? (
        <div className="bg-secondary/50 border border-border rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-primary" />
            <p className="text-sm font-medium text-foreground">Plano Atual</p>
          </div>
          <p className="text-sm font-bold text-foreground">{(currentPlan.plans as any)?.name}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-primary font-semibold">R$ {Number((currentPlan.plans as any)?.price).toFixed(2)}</span>
            <Badge variant="secondary" className="text-[10px]">
              {PERIODICITY_LABELS[(currentPlan.plans as any)?.periodicity] || (currentPlan.plans as any)?.periodicity}
            </Badge>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 mb-4 text-muted-foreground">
          <Package className="w-4 h-4" />
          <p className="text-sm">Nenhum plano ativo.</p>
        </div>
      )}

      <div className="flex gap-2">
        <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Selecionar plano" />
          </SelectTrigger>
          <SelectContent>
            {plans.map((plan: any) => (
              <SelectItem key={plan.id} value={plan.id}>
                {plan.name} — R$ {Number(plan.price).toFixed(2)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button size="sm" disabled={!selectedPlanId || assignMutation.isPending} onClick={() => assignMutation.mutate()}>
          <CreditCard className="w-3.5 h-3.5 mr-1" />
          Atribuir
        </Button>
      </div>

      {plans.length === 0 && (
        <p className="text-xs text-muted-foreground mt-2">Crie planos na seção Financeiro antes de atribuir.</p>
      )}
    </div>
  );
}
