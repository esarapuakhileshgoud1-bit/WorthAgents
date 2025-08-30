import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Sparkles, Calendar, Reply, Search } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Activity } from "@shared/schema";

const activityIcons = {
  content_generated: Sparkles,
  post_scheduled: Calendar,
  dm_replied: Reply,
  research_completed: Search,
};

const activityColors = {
  content_generated: {
    icon: "text-primary",
    bg: "bg-primary/10",
  },
  post_scheduled: {
    icon: "text-secondary",
    bg: "bg-secondary/10",
  },
  dm_replied: {
    icon: "text-accent",
    bg: "bg-accent/10",
  },
  research_completed: {
    icon: "text-muted-foreground",
    bg: "bg-muted",
  },
};

export default function RecentActivityCard() {
  const { data: activities, isLoading } = useQuery<Activity[]>({
    queryKey: ["/api/activities"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-6 bg-muted rounded animate-pulse"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex space-x-3">
                <div className="w-8 h-8 bg-muted rounded-full animate-pulse"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded animate-pulse"></div>
                  <div className="h-3 bg-muted rounded w-20 animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Default activities if none exist
  const defaultActivities = [
    {
      id: "1",
      description: "AI generated motivational quote post",
      type: "content_generated",
      createdAt: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
    },
    {
      id: "2", 
      description: "Scheduled post for tomorrow at 9 AM",
      type: "post_scheduled",
      createdAt: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
    },
    {
      id: "3",
      description: "Auto-replied to 3 DMs with brand voice",
      type: "dm_replied", 
      createdAt: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
    },
    {
      id: "4",
      description: "Research agent found 5 trending topics",
      type: "research_completed",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    },
  ];

  const displayActivities = activities && activities.length > 0 ? activities : defaultActivities;

  return (
    <Card data-testid="recent-activity-card">
      <CardHeader className="border-b border-border">
        <h3 className="text-lg font-semibold text-foreground" data-testid="recent-activity-title">Recent Activity</h3>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {displayActivities.map((activity) => {
          const Icon = activityIcons[activity.type as keyof typeof activityIcons] || Sparkles;
          const colors = activityColors[activity.type as keyof typeof activityColors] || activityColors.content_generated;
          
          return (
            <div key={activity.id} className="flex items-start space-x-3" data-testid={`activity-item-${activity.id}`}>
              <div className={`w-8 h-8 ${colors.bg} rounded-full flex items-center justify-center`}>
                <Icon className={`${colors.icon} text-sm`} size={14} />
              </div>
              <div className="flex-1">
                <p className="text-sm text-foreground" data-testid={`activity-description-${activity.id}`}>
                  {activity.description}
                </p>
                <p className="text-xs text-muted-foreground" data-testid={`activity-time-${activity.id}`}>
                  {formatDistanceToNow(new Date(activity.createdAt!), { addSuffix: true })}
                </p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
