import AppLayout from "@/components/AppLayout";
import { useLocation } from "react-router-dom";

export default function Placeholder() {
  const location = useLocation();
  const name = location.pathname.slice(1).charAt(0).toUpperCase() + location.pathname.slice(2);

  return (
    <AppLayout>
      <div className="p-4 lg:p-8 max-w-5xl mx-auto">
        <h1 className="text-2xl font-display font-bold text-foreground mb-2">{name}</h1>
        <p className="text-muted-foreground text-sm">Esta página será implementada em breve.</p>
        <div className="mt-8 bg-card border border-border rounded-xl p-12 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Conteúdo em desenvolvimento</p>
        </div>
      </div>
    </AppLayout>
  );
}
