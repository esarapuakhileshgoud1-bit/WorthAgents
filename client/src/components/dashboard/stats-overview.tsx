import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { ImageIcon, Heart, Bot, Mail } from "lucide-react";
import type { Analytics } from "@shared/schema";

export default function StatsOverview() {
  const { data: analytics, isLoading } = useQuery<Analytics>({
    queryKey: ["/api/analytics"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-6 animate-pulse">
            <div className="h-20 bg-muted rounded"></div>
          </Card>
        ))}
      </div>
    );
  }

  const stats = [
    {
      title: "Posts This Week",
      value: analytics?.postsThisWeek || 0,
      change: "+15%",
      changeText: "vs last week",
      icon: ImageIcon,
      iconColor: "text-primary",
      iconBg: "bg-primary/10",
    },
    {
      title: "Engagement Rate", 
      value: analytics?.engagementRate || "0%",
      change: "+2.1%",
      changeText: "vs last month",
      icon: Heart,
      iconColor: "text-secondary",
      iconBg: "bg-secondary/10",
    },
    {
      title: "AI Generations",
      value: analytics?.aiGenerations || 0,
      change: `+${analytics?.aiGenerations || 0}`,
      changeText: "this month",
      icon: Bot,
      iconColor: "text-accent",
      iconBg: "bg-accent/10",
    },
    {
      title: "Pending DMs",
      value: analytics?.pendingDMs || 0,
      change: null,
      changeText: "Needs attention",
      icon: Mail,
      iconColor: "text-destructive",
      iconBg: "bg-destructive/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-testid="stats-overview">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title} className="p-6 border border-border" data-testid={`stat-card-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium" data-testid={`stat-title-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-foreground" data-testid={`stat-value-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${stat.iconBg}`}>
                <Icon className={`${stat.iconColor} text-xl`} size={20} />
              </div>
            </div>
            <div className="flex items-center mt-4">
              {stat.change && (
                <span className="text-accent text-sm font-medium" data-testid={`stat-change-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.change}
                </span>
              )}
              <span className={`text-muted-foreground text-sm ${stat.change ? 'ml-2' : ''}`} data-testid={`stat-change-text-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                {stat.changeText}
              </span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
