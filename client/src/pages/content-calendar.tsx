import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight,
  Plus,
  Edit,
  Trash2,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  MoreHorizontal,
  Grid,
  List,
  Filter
} from "lucide-react";
import { format, startOfWeek, addDays, isSameDay, isToday, addWeeks, subWeeks, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ContentItem } from "@shared/schema";

const statusColors = {
  draft: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  scheduled: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  published: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  pending_review: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
};

const statusIcons = {
  draft: AlertCircle,
  scheduled: Clock,
  published: CheckCircle,
  pending_review: Eye,
};

export default function ContentCalendar() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<"week" | "month" | "list">("week");
  const [filterStatus, setFilterStatus] = useState("all");

  const { data: contentItems, isLoading } = useQuery<ContentItem[]>({
    queryKey: ["/api/content-items"],
  });

  // Mock scheduled content data
  const mockScheduledContent: ContentItem[] = [
    {
      id: "scheduled-1",
      title: "Morning Motivation Monday",
      content: "✨ Start your week with intention and self-love ✨\n\nRemember: You are worthy of all the good things coming your way. Let this Monday be a fresh start to pursue your dreams with confidence.\n\n#MondayMotivation #SelfWorth #TrueWorthWithin",
      contentType: "motivational_quote",
      status: "scheduled",
      tone: "inspirational",
      topic: "monday motivation",
      scheduledFor: new Date(2024, 11, 23, 9, 0), // Next Monday 9 AM
      imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop",
      createdAt: new Date(),
    },
    {
      id: "scheduled-2", 
      title: "Wellness Wednesday Tips",
      content: "💡 Wellness Wednesday Tip: Take 5 minutes for deep breathing\n\nIn our busy lives, we often forget to pause and breathe. Today, set a reminder to take 5 deep breaths and notice how your body relaxes.\n\n#WellnessWednesday #Mindfulness #SelfCare",
      contentType: "daily_tip",
      status: "scheduled",
      tone: "gentle_nurturing",
      topic: "wellness",
      scheduledFor: new Date(2024, 11, 25, 14, 0), // Wednesday 2 PM
      imageUrl: "https://images.unsplash.com/photo-1545389336-cf090694435e?w=300&h=300&fit=crop",
      createdAt: new Date(),
    },
    {
      id: "scheduled-3",
      title: "Friday Reflection",
      content: "🌟 Friday Reflection: What made you proud this week?\n\nTake a moment to acknowledge your wins, no matter how small. Celebrating progress builds momentum for the weeks ahead.\n\n#FridayReflection #Progress #SelfAppreciation",
      contentType: "engagement_question",
      status: "scheduled", 
      tone: "empowering",
      topic: "reflection",
      scheduledFor: new Date(2024, 11, 27, 17, 0), // Friday 5 PM
      imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop",
      createdAt: new Date(),
    },
  ];

  // Combine real and mock data
  const allContent = useMemo(() => {
    const real = contentItems || [];
    return [...real, ...mockScheduledContent];
  }, [contentItems]);

  // Filter content based on status
  const filteredContent = useMemo(() => {
    if (filterStatus === "all") return allContent;
    return allContent.filter(item => item.status === filterStatus);
  }, [allContent, filterStatus]);

  // Get content for a specific date
  const getContentForDate = (date: Date) => {
    return filteredContent.filter(item => 
      item.scheduledFor && isSameDay(new Date(item.scheduledFor), date)
    );
  };

  // Generate calendar days for current view
  const getCalendarDays = () => {
    if (viewMode === "week") {
      const start = startOfWeek(currentDate);
      return Array.from({ length: 7 }, (_, i) => addDays(start, i));
    } else {
      const start = startOfMonth(currentDate);
      const end = endOfMonth(currentDate);
      return eachDayOfInterval({ start, end });
    }
  };

  const calendarDays = getCalendarDays();

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<ContentItem> }) => 
      apiRequest("PATCH", `/api/content-items/${id}`, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/content-items"] });
      toast({
        title: "Content updated",
        description: "Content status has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to update content.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/content-items/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/content-items"] });
      toast({
        title: "Content deleted",
        description: "Content has been removed from the calendar.",
      });
    },
    onError: () => {
      toast({
        title: "Delete failed",
        description: "Failed to delete content.",
        variant: "destructive",
      });
    },
  });

  const navigateWeek = (direction: "prev" | "next") => {
    if (direction === "prev") {
      setCurrentDate(subWeeks(currentDate, 1));
    } else {
      setCurrentDate(addWeeks(currentDate, 1));
    }
  };

  const updateContentStatus = (id: string, status: string) => {
    updateMutation.mutate({ id, updates: { status } });
  };

  const getStatusIcon = (status: string) => {
    const Icon = statusIcons[status as keyof typeof statusIcons] || AlertCircle;
    return <Icon size={14} />;
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Content Calendar" subtitle="Schedule and manage your content timeline" />
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="grid gap-6">
            <Card className="h-32 animate-pulse">
              <CardContent className="p-6">
                <div className="h-full bg-muted rounded"></div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header 
        title="Content Calendar"
        subtitle="Schedule and manage your content timeline"
      />
      
      <main className="flex-1 p-6 overflow-y-auto" data-testid="content-calendar-main">
        {/* Calendar Controls */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigateWeek("prev")}
                    data-testid="button-prev-week"
                  >
                    <ChevronLeft size={16} />
                  </Button>
                  <h3 className="text-lg font-semibold text-foreground">
                    {format(currentDate, "MMMM yyyy")}
                  </h3>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigateWeek("next")}
                    data-testid="button-next-week"
                  >
                    <ChevronRight size={16} />
                  </Button>
                </div>
                
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setCurrentDate(new Date())}
                  data-testid="button-today"
                >
                  Today
                </Button>
              </div>

              <div className="flex items-center space-x-2">
                {/* Status Filter */}
                <div className="flex space-x-1">
                  <Button 
                    variant={filterStatus === "all" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setFilterStatus("all")}
                    data-testid="filter-all-status"
                  >
                    All
                  </Button>
                  <Button 
                    variant={filterStatus === "scheduled" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setFilterStatus("scheduled")}
                    data-testid="filter-scheduled"
                  >
                    Scheduled
                  </Button>
                  <Button 
                    variant={filterStatus === "draft" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setFilterStatus("draft")}
                    data-testid="filter-draft"
                  >
                    Drafts
                  </Button>
                </div>

                {/* View Mode Toggle */}
                <div className="flex space-x-1">
                  <Button 
                    variant={viewMode === "week" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setViewMode("week")}
                    data-testid="view-week"
                  >
                    <CalendarIcon size={14} className="mr-1" />
                    Week
                  </Button>
                  <Button 
                    variant={viewMode === "month" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setViewMode("month")}
                    data-testid="view-month"
                  >
                    <Grid size={14} className="mr-1" />
                    Month
                  </Button>
                  <Button 
                    variant={viewMode === "list" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setViewMode("list")}
                    data-testid="view-list"
                  >
                    <List size={14} className="mr-1" />
                    List
                  </Button>
                </div>

                <Button data-testid="button-add-content">
                  <Plus size={16} className="mr-2" />
                  Add Content
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as any)}>
          {/* Week/Month Calendar View */}
          <TabsContent value="week">
            <Card>
              <CardContent className="p-0">
                <div className="grid grid-cols-7 border-b border-border">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div key={day} className="p-4 text-center font-medium text-muted-foreground border-r border-border last:border-r-0">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 min-h-[600px]">
                  {calendarDays.map((day, index) => {
                    const dayContent = getContentForDate(day);
                    const isCurrentDay = isToday(day);
                    
                    return (
                      <div 
                        key={index} 
                        className={`p-4 border-r border-b border-border last:border-r-0 ${
                          isCurrentDay ? "bg-primary/5" : ""
                        }`}
                        data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
                      >
                        <div className={`text-sm font-medium mb-2 ${
                          isCurrentDay ? "text-primary" : "text-foreground"
                        }`}>
                          {format(day, "d")}
                        </div>
                        <div className="space-y-1">
                          {dayContent.map((item) => {
                            const StatusIcon = statusIcons[item.status as keyof typeof statusIcons];
                            return (
                              <div
                                key={item.id}
                                className="p-2 rounded text-xs bg-muted hover:bg-muted/80 cursor-pointer transition-colors"
                                data-testid={`content-item-${item.id}`}
                              >
                                <div className="flex items-center space-x-1 mb-1">
                                  <StatusIcon size={10} className="text-muted-foreground" />
                                  <span className="font-medium text-foreground truncate">
                                    {item.title}
                                  </span>
                                </div>
                                <Badge 
                                  className={`${statusColors[item.status as keyof typeof statusColors]} text-xs`}
                                >
                                  {item.status}
                                </Badge>
                                {item.scheduledFor && (
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {format(new Date(item.scheduledFor), "h:mm a")}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="month">
            <Card>
              <CardContent className="p-6">
                <div className="text-center text-muted-foreground">
                  <CalendarIcon size={48} className="mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Month View</h3>
                  <p>Month view with full calendar grid coming soon.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="list">
            <div className="space-y-4">
              {filteredContent
                .filter(item => item.scheduledFor)
                .sort((a, b) => new Date(a.scheduledFor!).getTime() - new Date(b.scheduledFor!).getTime())
                .map((item) => {
                  const StatusIcon = statusIcons[item.status as keyof typeof statusIcons];
                  return (
                    <Card key={item.id} data-testid={`list-item-${item.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 flex-1">
                            <div className="flex items-center space-x-2">
                              <StatusIcon size={16} className="text-muted-foreground" />
                              <Badge className={statusColors[item.status as keyof typeof statusColors]}>
                                {item.status}
                              </Badge>
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium text-foreground">{item.title}</h4>
                              <p className="text-sm text-muted-foreground truncate">
                                {item.content.substring(0, 100)}...
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-foreground">
                                {format(new Date(item.scheduledFor!), "MMM d, yyyy")}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(item.scheduledFor!), "h:mm a")}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => updateContentStatus(item.id, item.status === "scheduled" ? "draft" : "scheduled")}
                              disabled={updateMutation.isPending}
                              data-testid={`button-toggle-status-${item.id}`}
                            >
                              <Edit size={14} />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => deleteMutation.mutate(item.id)}
                              disabled={deleteMutation.isPending}
                              data-testid={`button-delete-${item.id}`}
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              
              {filteredContent.filter(item => item.scheduledFor).length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <CalendarIcon size={48} className="mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">No scheduled content</h3>
                    <p className="text-muted-foreground">Start by creating and scheduling your first post.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Quick Stats */}
        <Card className="mt-6">
          <CardHeader>
            <h3 className="font-semibold text-foreground">Scheduling Overview</h3>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">
                  {filteredContent.filter(item => item.status === "scheduled").length}
                </p>
                <p className="text-sm text-muted-foreground">Scheduled</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">
                  {filteredContent.filter(item => item.status === "draft").length}
                </p>
                <p className="text-sm text-muted-foreground">Drafts</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">
                  {filteredContent.filter(item => item.status === "published").length}
                </p>
                <p className="text-sm text-muted-foreground">Published</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">
                  {filteredContent.filter(item => 
                    item.scheduledFor && 
                    isSameDay(new Date(item.scheduledFor), new Date())
                  ).length}
                </p>
                <p className="text-sm text-muted-foreground">Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
