import { Link, useLocation } from "react-router-dom";
import { Home, Activity, PlusSquare, Users, Settings, LogOut, Calendar, Trophy, Library, DollarSign, CreditCard, Smartphone, ClipboardList, ShieldCheck } from "lucide-react";
import logo from "@/assets/logo.png";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { ThemeToggle } from "./ThemeToggle";

const SUPER_ADMIN_EMAIL = "rafahermeto@hotmail.com";

const trainerItems = [
  { icon: Home, label: "Dashboard", path: "/dashboard" },
  { icon: Users, label: "Alunos", path: "/students" },
  { icon: ClipboardList, label: "Anamnese", path: "/anamnesis" },
  { icon: DollarSign, label: "Financeiro", path: "/financial" },
  { icon: Calendar, label: "Calendário", path: "/calendar" },
  { icon: Trophy, label: "Comunidade", path: "/community" },
  
  { icon: Settings, label: "Configurações", path: "/settings" },
  { icon: Smartphone, label: "Baixar APP", path: "/install" },
];

const studentItems = [
  { icon: Home, label: "Dashboard", path: "/dashboard" },
  { icon: Activity, label: "Meus Treinos", path: "/workouts" },
  { icon: CreditCard, label: "Meu Plano", path: "/financial" },
  { icon: Calendar, label: "Calendário", path: "/calendar" },
  { icon: Trophy, label: "Comunidade", path: "/community" },
  { icon: PlusSquare, label: "Check-in", path: "/checkin" },
  { icon: Settings, label: "Configurações", path: "/settings" },
  { icon: Smartphone, label: "Baixar APP", path: "/install" },
];

export default function DesktopSidebar() {
  const location = useLocation();
  const { profile, user, signOut } = useAuth();
  const isSuperAdmin = user?.email === SUPER_ADMIN_EMAIL;
  const baseItems = profile?.role === "trainer" ? trainerItems : studentItems;
  const items = isSuperAdmin
    ? [...baseItems, { icon: Library, label: "Biblioteca", path: "/admin/exercises" }, { icon: ShieldCheck, label: "Admin", path: "/admin" }]
    : baseItems;

  return (
    <aside className="hidden lg:flex flex-col w-60 min-h-screen bg-card border-r border-border p-4">
      {/* Logo */}
      <div className="flex items-center justify-between mb-8 px-2">
        <div className="flex items-center gap-3">
          <img src={logo} alt="FitHub logo" className="w-9 h-9 rounded-lg object-cover" />
          <span className="text-lg font-display font-bold text-foreground tracking-tight">FitHub</span>
        </div>
        <ThemeToggle />
      </div>

      {/* Role Badge */}
      <div className="px-2 mb-6">
        <span className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground">
          {profile?.role === "trainer" ? "Personal Trainer" : "Aluno"}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {items.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-secondary text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User & Logout */}
      <div className="border-t border-border pt-4 mt-4">
        <div className="px-2 mb-3">
          <p className="text-sm font-medium text-foreground truncate">{profile?.full_name || "Usuário"}</p>
          <p className="text-xs text-muted-foreground truncate">{profile?.role === "trainer" ? "Treinador" : "Aluno"}</p>
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={signOut}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-secondary/50 transition-colors w-full"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair</span>
        </motion.button>
      </div>
    </aside>
  );
}
