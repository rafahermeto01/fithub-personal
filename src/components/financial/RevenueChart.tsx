import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

interface Props {
  payments: any[];
}

export default function RevenueChart({ payments }: Props) {
  const data = useMemo(() => {
    const now = new Date();
    const months: { name: string; receita: number }[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = d.getMonth();
      const year = d.getFullYear();
      const label = d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");

      const total = payments
        .filter((p: any) => {
          if (p.status !== "paid" || !p.paid_at) return false;
          const pd = new Date(p.paid_at);
          return pd.getMonth() === month && pd.getFullYear() === year;
        })
        .reduce((acc: number, p: any) => acc + Number(p.amount), 0);

      months.push({ name: label, receita: total });
    }

    return months;
  }, [payments]);

  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis dataKey="name" className="text-xs fill-muted-foreground" />
          <YAxis className="text-xs fill-muted-foreground" />
          <Tooltip
            formatter={(value: number) => [`R$ ${value.toFixed(2)}`, "Receita"]}
            contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
            labelStyle={{ color: "hsl(var(--foreground))" }}
          />
          <Bar dataKey="receita" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
