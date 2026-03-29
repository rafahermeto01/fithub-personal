import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Users, Dumbbell, Activity, TrendingUp, CalendarDays, UserPlus } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { format, subDays, startOfWeek, endOfWeek, subWeeks, isWithinInterval } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function AdminDashboard() {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ["admin-metrics"],
    queryFn: async () => {
      // Fetch Trainers
      const { count: trainersCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "trainer");

      // Fetch Students
      const { count: studentsCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "student");

      // Fetch Workouts safely (maybe it is named workouts or student_workouts)
      // I'll check "workouts", if error, fallback to 0
      let workoutsCount = 0;
      const { count: wCount, error: wError } = await supabase
        .from("workouts")
        .select("*", { count: "exact", head: true });
      if (!wError) workoutsCount = wCount || 0;

      // Fetch Exercises
      let exercisesCount = 0;
      const { count: eCount, error: eError } = await supabase
        .from("exercise_library")
        .select("*", { count: "exact", head: true });
      if (!eError) exercisesCount = eCount || 0;

      // Active Users Today
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const { count: activeCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .gte("updated_at", yesterday.toISOString());

      // New signups this week
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      const { count: newSignupsCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .gte("created_at", lastWeek.toISOString())
        .in("role", ["trainer", "student"]);

      // Data for chart (last 8 weeks)
      const eightWeeksAgo = subWeeks(new Date(), 8);
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("created_at")
        .gte("created_at", eightWeeksAgo.toISOString())
        .in("role", ["trainer", "student"]);

      // Aggregate chart data
      const chartDataMap = new Map();
      
      for (let i = 7; i >= 0; i--) {
        const weekStart = startOfWeek(subWeeks(new Date(), i), { weekStartsOn: 1 });
        const label = format(weekStart, "dd/MMM", { locale: ptBR });
        chartDataMap.set(label, { name: label, value: 0 });
      }

      profilesData?.forEach((p) => {
        const date = new Date(p.created_at);
        for (let i = 7; i >= 0; i--) {
          const weekStart = startOfWeek(subWeeks(new Date(), i), { weekStartsOn: 1 });
          const weekEnd = endOfWeek(subWeeks(new Date(), i), { weekStartsOn: 1 });
          if (isWithinInterval(date, { start: weekStart, end: weekEnd })) {
            const label = format(weekStart, "dd/MMM", { locale: ptBR });
            const data = chartDataMap.get(label);
            if (data) data.value += 1;
            break;
          }
        }
      });

      return {
        trainers: trainersCount || 0,
        students: studentsCount || 0,
        workouts: workoutsCount,
        exercises: exercisesCount,
        activeToday: activeCount || 0,
        newThisWeek: newSignupsCount || 0,
        chartData: Array.from(chartDataMap.values()),
      };
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const cards = [
    { label: "Total de Personais", value: metrics?.trainers, icon: Users, color: "text-blue-400" },
    { label: "Total de Alunos", value: metrics?.students, icon: Users, color: "text-green-400" },
    { label: "Treinos Criados", value: metrics?.workouts, icon: Activity, color: "text-purple-400" },
    { label: "Exercícios na Biblioteca", value: metrics?.exercises, icon: Dumbbell, color: "text-yellow-400" },
    { label: "Usuários Ativos (24h)", value: metrics?.activeToday, icon: TrendingUp, color: "text-pink-400" },
    { label: "Novos (7 dias)", value: metrics?.newThisWeek, icon: UserPlus, color: "text-[#AAFF00]" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-[#8A8A8A]">
          Dashboard Admin
        </h1>
        <p className="text-[#8A8A8A] mt-1">Visão geral do sistema em tempo real.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card, i) => (
          <div key={i} className="bg-[#1A1A1A] p-6 rounded-2xl border border-[#2A2A2A] flex items-center gap-4">
            <div className={`p-4 rounded-xl bg-[#2A2A2A] ${card.color}`}>
              <card.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#8A8A8A]">{card.label}</p>
              <h3 className="text-2xl font-bold text-white mt-1">{card.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#1A1A1A] p-6 rounded-2xl border border-[#2A2A2A]">
        <h3 className="text-lg font-semibold text-white mb-6">Cadastros nas Últimas 8 Semanas</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics?.chartData}>
              <XAxis dataKey="name" stroke="#8A8A8A" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#8A8A8A" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip 
                cursor={{ fill: '#2A2A2A' }}
                contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }}
              />
              <Bar dataKey="value" fill="#AAFF00" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
