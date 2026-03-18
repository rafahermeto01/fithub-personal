import { useAuth } from "@/contexts/AuthContext";
import AppLayout from "@/components/AppLayout";
import TrainerFinancial from "@/components/financial/TrainerFinancial";
import StudentPlanView from "@/components/financial/StudentPlanView";

export default function FinancialPage() {
  const { profile } = useAuth();

  return (
    <AppLayout>
      {profile?.role === "trainer" ? <TrainerFinancial /> : <StudentPlanView />}
    </AppLayout>
  );
}
