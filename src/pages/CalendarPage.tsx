import { useAuth } from "@/contexts/AuthContext";
import AppLayout from "@/components/AppLayout";
import StudentCalendar from "@/components/StudentCalendar";
import TrainerCalendar from "@/components/TrainerCalendar";
import { Calendar } from "lucide-react";
import { motion } from "framer-motion";

export default function CalendarPage() {
  const { profile } = useAuth();
  const isTrainer = profile?.role === "trainer";

  return (
    <AppLayout>
      <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
                Calendário
              </h1>
              <p className="text-muted-foreground text-sm">
                {isTrainer ? "Acompanhe a frequência dos seus alunos." : "Veja seu histórico de treinos."}
              </p>
            </div>
          </div>
        </motion.div>

        {isTrainer ? <TrainerCalendar /> : <StudentCalendar />}
      </div>
    </AppLayout>
  );
}
