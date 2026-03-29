import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, UserCog, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export function AdminLayout() {
  const location = useLocation();
  const { signOut } = useAuth();

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
    { icon: UserCog, label: "Personais", href: "/admin/trainers" },
    { icon: Users, label: "Alunos", href: "/admin/students" },
    { icon: Settings, label: "Configurações", href: "/admin/settings" },
  ];

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1A1A1A] border-r border-[#2A2A2A] flex flex-col">
        <div className="p-6">
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#AAFF00] to-green-400">
            FitHub Admin
          </h2>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.href || (item.href !== "/admin" && location.pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-[#AAFF00] text-black font-medium shadow-[0_0_15px_rgba(170,255,0,0.3)]"
                    : "text-[#8A8A8A] hover:bg-[#2A2A2A] hover:text-white"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#2A2A2A]">
          <button
            onClick={signOut}
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-[#FF4444] hover:bg-[#2A2A2A] transition-colors w-full"
          >
            <LogOut className="w-5 h-5" />
            <span>Sair do Painel</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
