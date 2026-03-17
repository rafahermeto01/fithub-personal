import { useAuth } from "@/contexts/AuthContext";
import TrainerDashboard from "./TrainerDashboard";
import StudentDashboard from "./StudentDashboard";
import AppLayout from "@/components/AppLayout";

export default function Dashboard() {
  const { profile } = useAuth();

  return (
    <AppLayout>
      {profile?.role === "trainer" ? <TrainerDashboard /> : <StudentDashboard />}
    </AppLayout>
  );
}
