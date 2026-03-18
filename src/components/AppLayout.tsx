import { ReactNode } from "react";
import BottomNav from "./BottomNav";
import DesktopSidebar from "./DesktopSidebar";
import MobileDrawer from "./MobileDrawer";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex w-full bg-background">
      <DesktopSidebar />
      <main className="flex-1 min-h-screen pb-20 lg:pb-0">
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
