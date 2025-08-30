import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, 
  Search, 
  CalendarPlus, 
  MailOpen,
  FileText,
  Lightbulb,
  BookOpen,
  HelpCircle 
} from "lucide-react";
import ContentGenerationModal from "@/components/modals/content-generation-modal";
import { useLocation } from "wouter";

const templates = [
  { id: "motivational", name: "📝 Motivational Quote", icon: "📝" },
  { id: "tip", name: "💡 Daily Tip", icon: "💡" },
  { id: "story", name: "📖 Personal Story", icon: "📖" },
  { id: "question", name: "❓ Engagement Question", icon: "❓" },
];

export default function QuickActionsCard() {
  const [showContentModal, setShowContentModal] = useState(false);
  const [, setLocation] = useLocation();

  const handleGenerateContent = () => {
    setShowContentModal(true);
  };

  const handleResearchTopics = () => {
    setLocation("/research-hub");
  };

  const handleSchedulePosts = () => {
    setLocation("/content-calendar");
  };

  const handleManageDMs = () => {
    setLocation("/dm-management");
  };

  const handleUseTemplate = (templateType: string) => {
    setLocation(`/create-content?template=${templateType}`);
  };

  return (
    <>
      <Card data-testid="quick-actions-card">
        <CardHeader className="border-b border-border">
          <h3 className="text-lg font-semibold text-foreground" data-testid="quick-actions-title">Quick Actions</h3>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <Button 
            className="w-full flex items-center space-x-3 p-4 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity" 
            onClick={handleGenerateContent}
            data-testid="button-generate-new-post"
          >
            <Sparkles size={16} />
            <span className="font-medium">Generate New Post</span>
          </Button>

          <Button 
            variant="secondary"
            className="w-full flex items-center space-x-3 p-4 bg-secondary text-secondary-foreground rounded-lg hover:opacity-90 transition-opacity"
            onClick={handleResearchTopics}
            data-testid="button-research-topics"
          >
            <Search size={16} />
            <span className="font-medium">Research Topics</span>
          </Button>

          <Button 
            variant="outline"
            className="w-full flex items-center space-x-3 p-4 bg-muted text-foreground rounded-lg hover:bg-muted/80 transition-colors"
            onClick={handleSchedulePosts}
            data-testid="button-schedule-posts"
          >
            <CalendarPlus size={16} />
            <span className="font-medium">Schedule Posts</span>
          </Button>

          <Button 
            variant="outline"
            className="w-full flex items-center justify-between space-x-3 p-4 bg-muted text-foreground rounded-lg hover:bg-muted/80 transition-colors"
            onClick={handleManageDMs}
            data-testid="button-check-dms"
          >
            <div className="flex items-center space-x-3">
              <MailOpen size={16} />
              <span className="font-medium">Check DMs</span>
            </div>
            <span className="bg-destructive text-destructive-foreground text-xs px-2 py-1 rounded-full" data-testid="dm-notification-badge">
              3
            </span>
          </Button>

          <div className="pt-4 border-t border-border">
            <h4 className="text-sm font-medium text-foreground mb-3" data-testid="templates-section-title">Templates</h4>
            <div className="space-y-2">
              {templates.map((template) => (
                <Button
                  key={template.id}
                  variant="ghost"
                  className="w-full text-left text-sm text-muted-foreground hover:text-foreground p-2 rounded hover:bg-muted transition-colors justify-start"
                  onClick={() => handleUseTemplate(template.id)}
                  data-testid={`button-template-${template.id}`}
                >
                  {template.name}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <ContentGenerationModal 
        open={showContentModal}
        onOpenChange={setShowContentModal}
      />
    </>
  );
}
