import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PenTool, Search, MessageCircle } from "lucide-react";
import type { AIAgent } from "@shared/schema";

const agentIcons = {
  content_creator: PenTool,
  research_assistant: Search,
  dm_responder: MessageCircle,
};

const agentColors = {
  content_creator: {
    icon: "text-primary-foreground",
    bg: "bg-primary",
  },
  research_assistant: {
    icon: "text-secondary-foreground", 
    bg: "bg-secondary",
  },
  dm_responder: {
    icon: "text-accent-foreground",
    bg: "bg-accent",
  },
};

export default function AIAgentsCard() {
  const { data: agents, isLoading } = useQuery<AIAgent[]>({
    queryKey: ["/api/ai-agents"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-6 bg-muted rounded animate-pulse"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded animate-pulse"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="ai-agents-card">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground" data-testid="ai-agents-title">AI Agents</h3>
          <Button variant="ghost" size="sm" data-testid="button-manage-all-agents">
            Manage All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {agents?.map((agent) => {
          const Icon = agentIcons[agent.type as keyof typeof agentIcons] || PenTool;
          const colors = agentColors[agent.type as keyof typeof agentColors] || agentColors.content_creator;
          
          return (
            <div 
              key={agent.id} 
              className="flex items-center justify-between p-4 bg-muted rounded-lg"
              data-testid={`agent-card-${agent.id}`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 ${colors.bg} rounded-lg flex items-center justify-center`}>
                  <Icon className={colors.icon} size={16} />
                </div>
                <div>
                  <p className="font-medium text-foreground" data-testid={`agent-name-${agent.id}`}>{agent.name}</p>
                  <p className="text-sm text-muted-foreground" data-testid={`agent-description-${agent.id}`}>{agent.description}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-accent rounded-full"></div>
                <span className="text-xs text-muted-foreground" data-testid={`agent-status-${agent.id}`}>Running</span>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
