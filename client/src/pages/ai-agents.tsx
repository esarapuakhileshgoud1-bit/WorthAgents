import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  PenTool, 
  Search, 
  MessageCircle, 
  Plus,
  Settings,
  Activity,
  Pause,
  Play,
  BarChart3,
  Zap
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { AIAgent, InsertAIAgent } from "@shared/schema";

const agentTypes = [
  { 
    value: "content_creator", 
    label: "Content Creator", 
    icon: PenTool,
    description: "Generates Instagram posts, captions, and hashtags",
    color: "text-primary"
  },
  { 
    value: "research_assistant", 
    label: "Research Assistant", 
    icon: Search,
    description: "Finds trending topics, analyzes competitors, and suggests content ideas",
    color: "text-secondary"
  },
  { 
    value: "dm_responder", 
    label: "DM Responder", 
    icon: MessageCircle,
    description: "Automatically responds to direct messages with brand voice",
    color: "text-accent"
  },
];

const statusColors = {
  active: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  inactive: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  running: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
};

export default function AIAgents() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState<InsertAIAgent>({
    name: "",
    type: "",
    description: "",
    config: {},
    status: "active"
  });

  const { data: agents, isLoading } = useQuery<AIAgent[]>({
    queryKey: ["/api/ai-agents"],
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertAIAgent) => apiRequest("POST", "/api/ai-agents", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-agents"] });
      toast({
        title: "Agent created",
        description: "Your new AI agent has been created successfully.",
      });
      setShowCreateModal(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create AI agent.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<AIAgent> }) => 
      apiRequest("PATCH", `/api/ai-agents/${id}`, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-agents"] });
      toast({
        title: "Agent updated",
        description: "Agent status has been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update agent.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      type: "",
      description: "",
      config: {},
      status: "active"
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.type) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(formData);
  };

  const toggleAgentStatus = (agent: AIAgent) => {
    const newStatus = agent.status === "active" ? "inactive" : "active";
    updateMutation.mutate({ 
      id: agent.id, 
      updates: { status: newStatus } 
    });
  };

  const getAgentTypeInfo = (type: string) => {
    return agentTypes.find(t => t.value === type) || agentTypes[0];
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="AI Agents" subtitle="Manage and configure your AI assistants" />
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="h-64 animate-pulse">
                <CardContent className="p-6">
                  <div className="h-full bg-muted rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header 
        title="AI Agents"
        subtitle="Manage and configure your AI assistants"
      />
      
      <main className="flex-1 p-6 overflow-y-auto" data-testid="ai-agents-main">
        {/* Header Actions */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Your AI Team</h2>
            <p className="text-muted-foreground">Create and manage AI agents to automate your Instagram workflow</p>
          </div>
          <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-agent">
                <Plus className="mr-2" size={16} />
                Create Agent
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl" data-testid="create-agent-modal">
              <DialogHeader>
                <DialogTitle>Create New AI Agent</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="agent-type">Agent Type</Label>
                  <Select 
                    value={formData.type} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger data-testid="select-agent-type">
                      <SelectValue placeholder="Select agent type" />
                    </SelectTrigger>
                    <SelectContent>
                      {agentTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center space-x-2">
                            <type.icon size={16} />
                            <span>{type.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formData.type && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {getAgentTypeInfo(formData.type).description}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="agent-name">Agent Name</Label>
                  <Input
                    id="agent-name"
                    placeholder="e.g., Creative Content Bot"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    data-testid="input-agent-name"
                  />
                </div>

                <div>
                  <Label htmlFor="agent-description">Description (Optional)</Label>
                  <Textarea
                    id="agent-description"
                    placeholder="Describe what this agent will do..."
                    value={formData.description || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    data-testid="textarea-agent-description"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={() => setShowCreateModal(false)}
                    data-testid="button-cancel-create"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    disabled={createMutation.isPending}
                    data-testid="button-submit-create"
                  >
                    {createMutation.isPending ? "Creating..." : "Create Agent"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Agent Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents?.map((agent) => {
            const typeInfo = getAgentTypeInfo(agent.type);
            const Icon = typeInfo.icon;
            
            return (
              <Card key={agent.id} className="relative" data-testid={`agent-card-${agent.id}`}>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-12 h-12 bg-muted rounded-lg flex items-center justify-center`}>
                        <Icon className={typeInfo.color} size={20} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground" data-testid={`agent-name-${agent.id}`}>
                          {agent.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">{typeInfo.label}</p>
                      </div>
                    </div>
                    <Badge 
                      className={statusColors[agent.status as keyof typeof statusColors]}
                      data-testid={`agent-status-${agent.id}`}
                    >
                      {agent.status}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground" data-testid={`agent-description-${agent.id}`}>
                    {agent.description || typeInfo.description}
                  </p>
                  
                  {/* Agent Stats */}
                  <div className="grid grid-cols-2 gap-4 py-4 border-t border-border">
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <Activity size={14} className="text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium">15</p>
                      <p className="text-xs text-muted-foreground">Actions Today</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <BarChart3 size={14} className="text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium">98%</p>
                      <p className="text-xs text-muted-foreground">Success Rate</p>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={agent.status === "active"}
                        onCheckedChange={() => toggleAgentStatus(agent)}
                        disabled={updateMutation.isPending}
                        data-testid={`switch-agent-status-${agent.id}`}
                      />
                      <span className="text-sm text-muted-foreground">
                        {agent.status === "active" ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      data-testid={`button-agent-settings-${agent.id}`}
                    >
                      <Settings size={16} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Performance Overview */}
        {agents && agents.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <h3 className="text-lg font-semibold text-foreground">Team Performance</h3>
              <p className="text-sm text-muted-foreground">Overview of your AI agents' activity</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Zap className="text-primary" size={24} />
                  </div>
                  <p className="text-2xl font-bold text-foreground">47</p>
                  <p className="text-sm text-muted-foreground">Total Actions Today</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <PenTool className="text-secondary" size={24} />
                  </div>
                  <p className="text-2xl font-bold text-foreground">12</p>
                  <p className="text-sm text-muted-foreground">Posts Generated</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <MessageCircle className="text-accent" size={24} />
                  </div>
                  <p className="text-2xl font-bold text-foreground">8</p>
                  <p className="text-sm text-muted-foreground">DMs Responded</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Search className="text-primary" size={24} />
                  </div>
                  <p className="text-2xl font-bold text-foreground">5</p>
                  <p className="text-sm text-muted-foreground">Research Tasks</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
