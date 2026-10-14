import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import AppLayout from "@/components/AppLayout";
import PageTransition from "@/components/PageTransition";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { User, Lock, Info, LogOut, Camera, Shield, Bell, ChevronRight, Languages } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import ExerciseTranslationManager from "@/components/ExerciseTranslationManager";

const SUPER_ADMIN_EMAIL = "rafahermeto@hotmail.com";

const baseTabs = [
  { id: "profile" as const, label: "Perfil", icon: User },
  { id: "security" as const, label: "Segurança", icon: Shield },
  { id: "about" as const, label: "Sobre", icon: Info },
];

const translationsTab = { id: "translations" as const, label: "Traduções", icon: Languages };

type TabId = "profile" | "security" | "about" | "translations";

export default function SettingsPage() {
  const { profile, user, signOut } = useAuth();
  const isSuperAdmin = user?.email === SUPER_ADMIN_EMAIL;
  const tabs = isSuperAdmin ? [...baseTabs, translationsTab] : baseTabs;
  const [activeTab, setActiveTab] = useState<TabId>("profile");

  return (
    <AppLayout>
      <PageTransition>
        <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-6"
          >
            <div>
              <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Configurações</h1>
              <p className="text-muted-foreground text-sm mt-1">Gerencie seu perfil e preferências.</p>
            </div>
            <ThemeToggle />
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-card border border-border rounded-xl mb-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium rounded-lg transition-all duration-200",
                  activeTab === tab.id ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="bg-card border border-border rounded-xl p-5">
            {activeTab === "profile" && <ProfileTab />}
            {activeTab === "security" && <SecurityTab />}
            {activeTab === "translations" && <ExerciseTranslationManager />}
            {activeTab === "about" && <AboutTab />}
          </div>

          {/* Logout Button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={signOut}
            className="w-full mt-4 flex items-center justify-center gap-2 h-12 bg-destructive/10 text-destructive font-semibold text-sm rounded-xl hover:bg-destructive/20 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair da Conta
          </motion.button>
        </div>
      </PageTransition>
    </AppLayout>
  );
}

function ProfileTab() {
  const { profile, user } = useAuth();
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ 
          full_name: fullName,
          whatsapp: whatsapp ? whatsapp.trim() : null,
        })
        .eq("id", user.id);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Perfil atualizado!");
    } catch {
      toast.error("Erro ao salvar perfil.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Avatar */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center overflow-hidden relative">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <User className="w-7 h-7 text-muted-foreground" />
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">{profile?.full_name || "Sem nome"}</p>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Nome completo</label>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Seu nome" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">WhatsApp</label>
          <Input 
            value={whatsapp} 
            onChange={(e) => setWhatsapp(e.target.value)} 
            placeholder="(11) 99999-9999" 
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Email</label>
          <Input value={user?.email || ""} disabled className="opacity-60" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Função</label>
          <Input value={profile?.role === "trainer" ? "Personal Trainer" : "Aluno"} disabled className="opacity-60" />
        </div>
        <Button onClick={handleSave} disabled={saving} className="w-full">
          {saving ? "Salvando..." : "Salvar Alterações"}
        </Button>
      </div>
    </div>
  );
}

function SecurityTab() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error("As senhas não coincidem.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast.success("Senha alterada com sucesso!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e: any) {
      toast.error(e.message || "Erro ao alterar senha.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Alterar Senha</h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Nova senha</label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Confirmar nova senha</label>
            <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <Button onClick={handleChangePassword} disabled={saving || !newPassword} className="w-full">
            {saving ? "Alterando..." : "Alterar Senha"}
          </Button>
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Bell className="w-4 h-4" /> Notificações
        </h3>
        <p className="text-xs text-muted-foreground">Notificações push serão implementadas em breve.</p>
      </div>
    </div>
  );
}

function AboutTab() {
  return (
    <div className="space-y-4">
      <div className="text-center py-4">
        <h3 className="text-xl font-display font-bold text-foreground">FitHub Personal</h3>
        <p className="text-xs text-muted-foreground mt-1">Versão 1.0.0</p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between py-3 border-b border-border">
          <span className="text-sm text-foreground">Desenvolvido por</span>
          <span className="text-sm text-muted-foreground">FitHub Team</span>
        </div>
        <div className="flex items-center justify-between py-3 border-b border-border">
          <span className="text-sm text-foreground">Plataforma</span>
          <span className="text-sm text-muted-foreground">FitHub 1.01</span>
        </div>
      </div>

      <p className="text-[10px] text-muted-foreground text-center pt-2">
        © 2025 FitHub. Todos os direitos reservados.
      </p>
    </div>
  );
}
