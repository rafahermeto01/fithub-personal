import { Link, useLocation } from "react-router-dom";
import {
  Home, Activity, Users, Settings, Calendar, Trophy,
  DollarSign, CreditCard, ClipboardList, Library, Menu, X, LogOut, Smartphone, ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "./ThemeToggle";
import logo from "@/assets/logo.png";
import { useState } from "react";

const SUPER_ADMIN_EMAIL = "rafahermeto@hotmail.com";

const trainerItems = [
  { icon: Home, label: "Dashboard", path: "/dashboard" },
  { icon: Users, label: "Alunos", path: "/students" },
  { icon: ClipboardList, label: "Anamnese", path: "/anamnesis" },
  { icon: DollarSign, label: "Financeiro", path: "/financial" },
  { icon: Calendar, label: "Calendário", path: "/calendar" },
  { icon: Trophy, label: "Comunidade", path: "/community" },
  { icon: ClipboardList, label: "Check-in / Anamnese", path: "/checkin" },
  { icon: Settings, label: "Configurações", path: "/settings" },
  { icon: Smartphone, label: "Baixar APP", path: "/install" },
];

const studentItems = [
  { icon: Home, label: "Dashboard", path: "/dashboard" },
  { icon: Activity, label: "Meus Treinos", path: "/workouts" },
  { icon: CreditCard, label: "Meu Plano", path: "/financial" },
  { icon: Calendar, label: "Calendário", path: "/calendar" },
  { icon: Trophy, label: "Comunidade", path: "/community" },
  { icon: ClipboardList, label: "Check-in", path: "/checkin" },
  { icon: Settings, label: "Configurações", path: "/settings" },
  { icon: Smartphone, label: "Baixar APP", path: "/install" },
];

export default function MobileDrawer() {
  const location = useLocation();
  const { profile, user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const isSuperAdmin = user?.email === SUPER_ADMIN_EMAIL;
  const baseItems = profile?.role === "trainer" ? trainerItems : studentItems;
  const items = isSuperAdmin
    ? [...baseItems, { icon: Library, label: "Biblioteca", path: "/admin/exercises" }, { icon: ShieldCheck, label: "Admin", path: "/admin" }]
    : baseItems;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="lg:hidden p-2 rounded-lg hover:bg-secondary transition-colors">
          <Menu className="w-5 h-5 text-foreground" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0 bg-card border-r border-border">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <img src={logo} alt="FitHub logo" className="w-8 h-8 rounded-lg object-cover" />
            <span className="text-lg font-display font-bold text-foreground tracking-tight">FitHub</span>
          </div>
          <ThemeToggle />
        </div>

        {/* Role Badge */}
        <div className="px-4 py-3">
          <span className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground">
            {profile?.role === "trainer" ? "Personal Trainer" : "Aluno"}
          </span>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-3 space-y-1">
          {items.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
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
        <div className="absolute bottom-0 left-0 right-0 border-t border-border p-4">
          <div className="mb-3">
            <p className="text-sm font-medium text-foreground truncate">{profile?.full_name || "Usuário"}</p>
            <p className="text-xs text-muted-foreground truncate">{profile?.role === "trainer" ? "Treinador" : "Aluno"}</p>
          </div>
          <button
            onClick={() => { setOpen(false); signOut(); }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-secondary/50 transition-colors w-full"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
