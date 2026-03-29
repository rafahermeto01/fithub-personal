import { useAuth } from "@/contexts/AuthContext";
import TrainerDashboard from "./TrainerDashboard";
import StudentDashboard from "./StudentDashboard";
import AppLayout from "@/components/AppLayout";
import { Navigate } from "react-router-dom";

export default function Dashboard() {
  const { profile } = useAuth();

  if (profile?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return (
    <AppLayout>
      {profile?.role === "trainer" ? <TrainerDashboard /> : <StudentDashboard />}
    </AppLayout>
  );
}

