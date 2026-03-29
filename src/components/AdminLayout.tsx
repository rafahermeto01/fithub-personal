import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, UserCog, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
  { icon: UserCog, label: "Personais", href: "/admin/trainers" },
  { icon: Users, label: "Alunos", href: "/admin/students" },
];

export function AdminLayout() {
  const location = useLocation();
  const { signOut, profile } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin"
      ? location.pathname === "/admin"
      : location.pathname.startsWith(href);

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="p-6 border-b border-[#2A2A2A]">
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#AAFF00] to-green-400">
          FitHub Admin
        </h2>
        <p className="text-[#8A8A8A] text-xs mt-1">{profile?.full_name || "Administrador"}</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 space-y-1 mt-4">
        {menuItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                active
                  ? "bg-[#AAFF00] text-black font-semibold shadow-[0_0_15px_rgba(170,255,0,0.25)]"
                  : "text-[#8A8A8A] hover:bg-[#2A2A2A] hover:text-white"
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-[#2A2A2A]">
        <button
          onClick={signOut}
          className="flex items-center space-x-3 px-4 py-3 rounded-xl text-[#FF4444] hover:bg-[#2A2A2A] transition-colors w-full"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sair do Painel</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white flex">

      {/* ── Desktop Sidebar ── */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#141414] border-r border-[#2A2A2A] flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* ── Mobile: overlay drawer ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed top-0 left-0 h-full w-72 z-50 bg-[#141414] border-r border-[#2A2A2A] flex flex-col transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="absolute top-4 right-4">
          <button
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-lg text-[#8A8A8A] hover:bg-[#2A2A2A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <SidebarContent />
      </aside>

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">

        {/* Mobile Header */}
        <header className="lg:hidden flex items-center gap-4 px-4 py-4 bg-[#141414] border-b border-[#2A2A2A] sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-[#8A8A8A] hover:bg-[#2A2A2A] transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-base bg-clip-text text-transparent bg-gradient-to-r from-[#AAFF00] to-green-400">
            FitHub Admin
          </span>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
