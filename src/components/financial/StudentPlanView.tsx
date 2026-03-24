import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { CreditCard, CheckCircle, Clock, AlertTriangle, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { addMonths } from "date-fns";

const PERIODICITY_LABELS: Record<string, string> = {
  monthly: "Mensal",
  quarterly: "Trimestral",
  semiannual: "Semestral",
  annual: "Anual",
};

const getMonthsToAdd = (periodicity: string | undefined): number => {
  switch (periodicity) {
    case 'annual': return 12;
    case 'semiannual': return 6;
    case 'quarterly': return 3;
    case 'monthly':
    default: return 1;
  }
};

const statusConfig: Record<string, { label: string; icon: any; className: string }> = {
  paid: { label: "Pago", icon: CheckCircle, className: "bg-primary/10 text-primary" },
  pending: { label: "Pendente", icon: Clock, className: "bg-yellow-500/10 text-yellow-600" },
  overdue: { label: "Atrasado", icon: AlertTriangle, className: "bg-destructive/10 text-destructive" },
};

export default function StudentPlanView() {
  const { user } = useAuth();

  const { data: studentPlan, isLoading: loadingPlan } = useQuery({
    queryKey: ["my-plan", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("student_plans")
        .select("*, plans(*)")
        .eq("student_id", user!.id)
        .eq("status", "active")
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: payments = [], isLoading: loadingPayments } = useQuery({
    queryKey: ["my-payments", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("*")
        .eq("student_id", user!.id)
        .order("due_date", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const isLoading = loadingPlan || loadingPayments;

  const planData = studentPlan ? (Array.isArray(studentPlan.plans) ? studentPlan.plans[0] : studentPlan.plans) : null;
  const priceValue = Number(planData?.price);
  const formattedPrice = !isNaN(priceValue) ? priceValue.toFixed(2) : "0.00";

  let validUntilDate: Date | null = null;
  if (studentPlan) {
    const latestPaidPayment = payments.find((p: any) => p.status === 'paid');
    if (latestPaidPayment) {
      const monthsToAdd = getMonthsToAdd(planData?.periodicity);
      validUntilDate = addMonths(new Date(latestPaidPayment.due_date), monthsToAdd);
    } else if (payments.length > 0) {
      const oldestPayment = payments[payments.length - 1];
      validUntilDate = new Date(oldestPayment.due_date);
    } else {
      validUntilDate = new Date(studentPlan.start_date);
    }
  }

  return (
    <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Meu Plano</h1>
        <p className="text-muted-foreground text-sm mt-1">Veja seu plano e histórico de pagamentos.</p>
      </motion.div>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 bg-muted rounded-lg animate-pulse" />)}</div>
      ) : !studentPlan ? (
        <div className="bg-card border border-border rounded-xl p-8 flex flex-col items-center justify-center">
          <Package className="w-8 h-8 text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">Nenhum plano ativo. Fale com seu personal.</p>
        </div>
      ) : (
        <>
          {/* Plan Card */}
          <div className="bg-card border border-primary/30 rounded-xl p-5 mb-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Plano Ativo</p>
                <h2 className="text-xl font-display font-bold text-foreground mt-1">
                  {planData?.name || "Plano"}
                </h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-lg font-bold text-primary">R$ {formattedPrice}</span>
                  {planData?.periodicity && (
                    <Badge variant="secondary" className="text-[10px]">
                      {PERIODICITY_LABELS[planData.periodicity] || planData.periodicity}
                    </Badge>
                  )}
                </div>
                {planData?.description && (
                  <p className="text-xs text-muted-foreground mt-2">{planData.description}</p>
                )}
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center justify-between mt-3">
              <p className="text-[10px] text-muted-foreground">
                Desde {new Date(studentPlan.start_date).toLocaleDateString("pt-BR")}
              </p>
              {validUntilDate && (
                <p className="text-[10px] font-medium text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  Validade: {validUntilDate.toLocaleDateString("pt-BR")}
                </p>
              )}
            </div>
          </div>

          {/* Payment History */}
          <h3 className="text-sm font-semibold text-foreground mb-3">Histórico de Pagamentos</h3>
          {payments.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-sm text-muted-foreground">Nenhum pagamento registrado.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {payments.map((p: any) => {
                const cfg = statusConfig[p.status] || statusConfig.pending;
                const StatusIcon = cfg.icon;
                return (
                  <div key={p.id} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground tabular-nums">R$ {Number(p.amount).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        Venc. {new Date(p.due_date).toLocaleDateString("pt-BR")}
                        {p.paid_at && ` · Pago em ${new Date(p.paid_at).toLocaleDateString("pt-BR")}`}
                      </p>
                    </div>
                    <Badge variant="secondary" className={cn("text-[10px] gap-1", cfg.className)}>
                      <StatusIcon className="w-3 h-3" />
                      {cfg.label}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
