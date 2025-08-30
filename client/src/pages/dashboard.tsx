import Header from "@/components/layout/header";
import StatsOverview from "@/components/dashboard/stats-overview";
import AIAgentsCard from "@/components/dashboard/ai-agents-card";
import RecentActivityCard from "@/components/dashboard/recent-activity-card";
import ContentPipelineCard from "@/components/dashboard/content-pipeline-card";
import QuickActionsCard from "@/components/dashboard/quick-actions-card";

export default function Dashboard() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header 
        title="Dashboard"
        subtitle="Manage your AI-powered Instagram content"
      />
      
      <main className="flex-1 p-6 overflow-y-auto" data-testid="dashboard-main">
        <StatsOverview />
        
        {/* AI Agents & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <AIAgentsCard />
          <RecentActivityCard />
        </div>

        {/* Content Pipeline & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <ContentPipelineCard />
          <QuickActionsCard />
        </div>
      </main>
    </div>
  );
}
