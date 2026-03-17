import { Link, useLocation } from "react-router-dom";
import { Home, Activity, PlusSquare, Users, Settings, Calendar, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

const trainerItems = [
  { icon: Home, label: "Início", path: "/dashboard" },
  { icon: Users, label: "Alunos", path: "/students" },
  { icon: PlusSquare, label: "Novo", path: "/create", primary: true },
  { icon: Calendar, label: "Calendário", path: "/calendar" },
  { icon: Settings, label: "Perfil", path: "/settings" },
];

const studentItems = [
  { icon: Home, label: "Início", path: "/dashboard" },
  { icon: Activity, label: "Treinos", path: "/workouts" },
  { icon: PlusSquare, label: "Check-in", path: "/checkin", primary: true },
  { icon: Calendar, label: "Calendário", path: "/calendar" },
  { icon: Settings, label: "Perfil", path: "/settings" },
];

export default function BottomNav() {
  const location = useLocation();
  const { profile } = useAuth();
  const items = profile?.role === "trainer" ? trainerItems : studentItems;

  return (
    <nav className="fixed bottom-0 left-0 right-0 lg:hidden z-50 bg-background/80 backdrop-blur-xl border-t border-border">
      <div className="flex justify-between items-center h-16 px-6 pb-safe">
        {items.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className="flex flex-col items-center gap-1 relative"
            >
              {item.primary ? (
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center -mt-3"
                >
                  <item.icon className="w-5 h-5 text-primary-foreground" />
                </motion.div>
              ) : (
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className="flex flex-col items-center gap-1"
                >
                  <item.icon
                    className={cn(
                      "w-5 h-5 transition-colors duration-200",
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                  />
                  <span
                    className={cn(
                      "text-[10px] font-medium transition-colors duration-200",
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {item.label}
                  </span>
                </motion.div>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
