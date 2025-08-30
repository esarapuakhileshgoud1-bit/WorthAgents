import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ContentItem } from "@shared/schema";

const statusColors = {
  draft: "bg-muted text-muted-foreground",
  scheduled: "bg-accent/10 text-accent", 
  published: "bg-primary/10 text-primary",
  pending_review: "bg-primary/10 text-primary",
};

export default function ContentPipelineCard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: contentItems, isLoading } = useQuery<ContentItem[]>({
    queryKey: ["/api/content-items"],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/content-items/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/content-items"] });
      toast({
        title: "Content deleted",
        description: "Content item has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete content item.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="h-6 bg-muted rounded animate-pulse"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-muted rounded animate-pulse"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Default content items if none exist
  const defaultItems = [
    {
      id: "1",
      title: "Self-Worth Affirmation Post",
      description: "AI-generated motivational content",
      status: "scheduled" as const,
      scheduledFor: new Date(Date.now() + 6 * 60 * 60 * 1000), // 6 hours from now
      contentType: "motivational_quote",
      content: "✨ Daily Reminder: You are worthy of love and respect just as you are ✨",
      imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80",
      createdAt: new Date(),
    },
    {
      id: "2",
      title: "Wellness Wednesday Tips", 
      description: "Research-based wellness content",
      status: "draft" as const,
      scheduledFor: new Date(Date.now() + 15 * 60 * 60 * 1000), // 15 hours from now
      contentType: "daily_tip",
      content: "💡 Wellness Wednesday: Take 5 minutes today to practice deep breathing",
      imageUrl: "https://images.unsplash.com/photo-1545389336-cf090694435e?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80",
      createdAt: new Date(),
    },
    {
      id: "3",
      title: "Building Inner Confidence",
      description: "Educational carousel post", 
      status: "pending_review" as const,
      scheduledFor: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      contentType: "educational_carousel",
      content: "🌟 Building Inner Confidence: 5 daily practices that transform your self-talk",
      imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80",
      createdAt: new Date(),
    },
  ];

  const displayItems = contentItems && contentItems.length > 0 ? contentItems : defaultItems;

  return (
    <Card className="lg:col-span-2" data-testid="content-pipeline-card">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground" data-testid="content-pipeline-title">Content Pipeline</h3>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" data-testid="button-view-week">Week</Button>
            <Button variant="ghost" size="sm" className="text-primary bg-primary/10" data-testid="button-view-month">Month</Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {displayItems.map((item) => (
            <div 
              key={item.id} 
              className="flex items-center justify-between p-4 border border-border rounded-lg"
              data-testid={`content-item-${item.id}`}
            >
              <div className="flex items-center space-x-4">
                <img 
                  src={item.imageUrl || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80"} 
                  alt="Content preview" 
                  className="w-16 h-16 rounded-lg object-cover"
                  data-testid={`content-image-${item.id}`}
                />
                <div>
                  <p className="font-medium text-foreground" data-testid={`content-title-${item.id}`}>{item.title}</p>
                  <p className="text-sm text-muted-foreground" data-testid={`content-description-${item.id}`}>{item.description}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <Badge 
                      className={statusColors[item.status as keyof typeof statusColors]}
                      data-testid={`content-status-${item.id}`}
                    >
                      {item.status.replace('_', ' ')}
                    </Badge>
                    {item.scheduledFor && (
                      <span className="text-xs text-muted-foreground" data-testid={`content-schedule-${item.id}`}>
                        {format(new Date(item.scheduledFor), "MMM d, h:mm a")}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  data-testid={`button-edit-${item.id}`}
                >
                  <Edit size={16} />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => deleteMutation.mutate(item.id)}
                  disabled={deleteMutation.isPending}
                  data-testid={`button-delete-${item.id}`}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
