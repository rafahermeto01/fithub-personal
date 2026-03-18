import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import AppLayout from "@/components/AppLayout";
import { Trophy, Flame, Users, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import ChallengesTab from "@/components/community/ChallengesTab";
import ClubsTab from "@/components/community/ClubsTab";

const tabs = [
  { id: "challenges", label: "Desafios", icon: Flame },
  { id: "clubs", label: "Clubes", icon: Users },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState<TabId>("challenges");

  return (
    <AppLayout>
      <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Trophy className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Comunidade</h1>
              <p className="text-muted-foreground text-sm">Desafios, rankings e clubes.</p>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-card border border-border rounded-xl mb-4">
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

        {activeTab === "challenges" && <ChallengesTab />}
        {activeTab === "clubs" && <ClubsTab />}
      </div>
    </AppLayout>
  );
}
