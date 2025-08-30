import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import AIAgents from "@/pages/ai-agents";
import CreateContent from "@/pages/create-content";
import ContentCalendar from "@/pages/content-calendar";
import DMManagement from "@/pages/dm-management";
import ResearchHub from "@/pages/research-hub";
import Templates from "@/pages/templates";
import Analytics from "@/pages/analytics";
import Sidebar from "@/components/layout/sidebar";

function Router() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-hidden">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/ai-agents" component={AIAgents} />
          <Route path="/create-content" component={CreateContent} />
          <Route path="/content-calendar" component={ContentCalendar} />
          <Route path="/dm-management" component={DMManagement} />
          <Route path="/research-hub" component={ResearchHub} />
          <Route path="/templates" component={Templates} />
          <Route path="/analytics" component={Analytics} />
          <Route component={NotFound} />
        </Switch>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
