import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
import { Sparkles } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ContentGenerationRequest } from "@shared/schema";

interface ContentGenerationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const contentTypes = [
  { value: "motivational_quote", label: "Motivational Quote" },
  { value: "daily_tip", label: "Daily Tip" },
  { value: "personal_story", label: "Personal Story" },
  { value: "educational_carousel", label: "Educational Carousel" },
  { value: "engagement_question", label: "Engagement Question" },
];

const tones = [
  { value: "inspirational", label: "Inspirational" },
  { value: "empowering", label: "Empowering" },
  { value: "gentle_nurturing", label: "Gentle & Nurturing" },
  { value: "motivational", label: "Motivational" },
  { value: "educational", label: "Educational" },
];

export default function ContentGenerationModal({ 
  open, 
  onOpenChange 
}: ContentGenerationModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState<ContentGenerationRequest>({
    contentType: "",
    topic: "",
    tone: "",
    instructions: "",
  });

  const generateMutation = useMutation({
    mutationFn: (data: ContentGenerationRequest) => 
      apiRequest("POST", "/api/generate-content", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/content-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
      toast({
        title: "Content generated!",
        description: "Your new content has been created and saved as a draft.",
      });
      onOpenChange(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Generation failed",
        description: error.message || "Failed to generate content. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      contentType: "",
      topic: "",
      tone: "",
      instructions: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.contentType || !formData.topic || !formData.tone) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    generateMutation.mutate(formData);
  };

  const handleClose = () => {
    onOpenChange(false);
    resetForm();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="content-generation-modal">
        <DialogHeader>
          <DialogTitle data-testid="modal-title">Generate New Content</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="content-type" className="block text-sm font-medium text-foreground mb-2">
              Content Type
            </Label>
            <Select 
              value={formData.contentType} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, contentType: value }))}
            >
              <SelectTrigger data-testid="select-content-type">
                <SelectValue placeholder="Select content type" />
              </SelectTrigger>
              <SelectContent>
                {contentTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="topic" className="block text-sm font-medium text-foreground mb-2">
              Topic/Theme
            </Label>
            <Input
              id="topic"
              placeholder="e.g., Self-worth, confidence, mindfulness..."
              value={formData.topic}
              onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
              data-testid="input-topic"
            />
          </div>

          <div>
            <Label htmlFor="tone" className="block text-sm font-medium text-foreground mb-2">
              Tone
            </Label>
            <Select 
              value={formData.tone} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, tone: value }))}
            >
              <SelectTrigger data-testid="select-tone">
                <SelectValue placeholder="Select tone" />
              </SelectTrigger>
              <SelectContent>
                {tones.map((tone) => (
                  <SelectItem key={tone.value} value={tone.value}>
                    {tone.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="instructions" className="block text-sm font-medium text-foreground mb-2">
              Additional Instructions
            </Label>
            <Textarea
              id="instructions"
              rows={3}
              placeholder="Any specific requirements or details..."
              value={formData.instructions}
              onChange={(e) => setFormData(prev => ({ ...prev, instructions: e.target.value }))}
              className="resize-none"
              data-testid="textarea-instructions"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-border">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={handleClose}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={generateMutation.isPending}
              data-testid="button-generate"
            >
              <Sparkles className="mr-2" size={16} />
              {generateMutation.isPending ? "Generating..." : "Generate Content"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
