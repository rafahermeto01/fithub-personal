import { ReactNode } from "react";
import BottomNav from "./BottomNav";
import DesktopSidebar from "./DesktopSidebar";
import MobileDrawer from "./MobileDrawer";
import InstallBanner from "./InstallBanner";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex w-full overflow-x-hidden bg-background">
      <InstallBanner />
      <DesktopSidebar />
      <main className="flex-1 min-h-screen w-full max-w-full overflow-x-hidden pb-24 lg:pb-0">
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
