import { ReactNode } from "react";
import BottomNav from "./BottomNav";
import DesktopSidebar from "./DesktopSidebar";
import MobileDrawer from "./MobileDrawer";
import InstallBanner from "./InstallBanner";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function AppLayout({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  
  const { data: trainerBlocked } = useQuery({
    queryKey: ["trainer-blocked-status", profile?.trainer_id],
    enabled: profile?.role === "student" && !!profile?.trainer_id,
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from("profiles")
        .select("blocked")
        .eq("id", profile!.trainer_id)
        .single();
      return (data as any)?.blocked || false;
    }
  });

  return (
    <div className="min-h-screen flex w-full overflow-x-hidden bg-background">
      <InstallBanner />
      {trainerBlocked && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-[#FF4444] text-white p-3 text-center text-sm font-medium shadow-lg">
          Seu personal está temporariamente indisponível. Seus treinos continuam acessíveis.
        </div>
      )}
      <DesktopSidebar />
      <main className={`flex-1 min-h-screen w-full max-w-full overflow-x-hidden pb-24 lg:pb-0 ${trainerBlocked ? "pt-12" : ""}`}>
        {/* Mobile top bar with hamburger */}
        <div className="lg:hidden flex items-center gap-3 px-4 pt-4">
          <MobileDrawer />
        </div>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
