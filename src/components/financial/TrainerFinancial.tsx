import { useState } from "react";
import { motion } from "framer-motion";
import { DollarSign, AlertTriangle, TrendingUp, CreditCard } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardCard from "@/components/DashboardCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PlansManager from "./PlansManager";
import BillingManager from "./BillingManager";
import RevenueChart from "./RevenueChart";

export default function TrainerFinancial() {
  const { user } = useAuth();

  const { data: payments = [] } = useQuery({
    queryKey: ["financial-payments", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("*")
        .eq("trainer_id", user!.id);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthPayments = payments.filter((p: any) => {
    const d = new Date(p.due_date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const receitaMes = payments
    .filter((p: any) => {
      if (p.status !== "paid" || !p.paid_at) return false;
      const d = new Date(p.paid_at);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((acc: number, p: any) => acc + Number(p.amount), 0);

  const inadimplentes = payments.filter(
    (p: any) => p.status !== "paid" && new Date(p.due_date) < now
  ).length;

  const previsao = monthPayments.reduce((acc: number, p: any) => acc + Number(p.amount), 0);

  return (
    <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Financeiro</h1>
        <p className="text-muted-foreground text-sm mt-1">Gerencie planos, cobranças e receita.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <DashboardCard
          title="Receita do Mês"
          value={`R$ ${receitaMes.toFixed(2)}`}
          icon={<DollarSign className="w-4 h-4 text-primary" />}
          accent
        />
        <DashboardCard
          title="Inadimplência"
          value={String(inadimplentes)}
          icon={<AlertTriangle className="w-4 h-4 text-destructive" />}
        />
        <DashboardCard
          title="Previsão Mês"
          value={`R$ ${previsao.toFixed(2)}`}
          icon={<TrendingUp className="w-4 h-4 text-muted-foreground" />}
        />
        <DashboardCard
          title="Cobranças do Mês"
          value={String(monthPayments.length)}
          icon={<CreditCard className="w-4 h-4 text-muted-foreground" />}
        />
      </div>

      {/* Revenue Chart */}
      <div className="bg-card border border-border rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-foreground mb-4">Receita Mensal (últimos 6 meses)</h2>
        <RevenueChart payments={payments} />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="billing" className="space-y-4">
        <TabsList className="w-full">
          <TabsTrigger value="billing" className="flex-1">Cobranças</TabsTrigger>
          <TabsTrigger value="plans" className="flex-1">Planos</TabsTrigger>
        </TabsList>
        <TabsContent value="billing">
          <BillingManager />
        </TabsContent>
        <TabsContent value="plans">
          <PlansManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}
