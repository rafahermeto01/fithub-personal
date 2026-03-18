import AppLayout from "@/components/AppLayout";
import PageTransition from "@/components/PageTransition";
import { useLocation } from "react-router-dom";
import { Construction } from "lucide-react";

export default function Placeholder() {
  const location = useLocation();
  const name = location.pathname.slice(1).charAt(0).toUpperCase() + location.pathname.slice(2);

  return (
    <AppLayout>
      <PageTransition>
        <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
          <h1 className="text-2xl font-display font-bold text-foreground mb-2">{name}</h1>
          <p className="text-muted-foreground text-sm">Esta página será implementada em breve.</p>
          <div className="mt-8 bg-card border border-border rounded-xl p-12 flex flex-col items-center justify-center">
            <Construction className="w-10 h-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground font-medium">Em construção</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Esta funcionalidade está sendo desenvolvida.</p>
          </div>
        </div>
      </PageTransition>
    </AppLayout>
  );
}
