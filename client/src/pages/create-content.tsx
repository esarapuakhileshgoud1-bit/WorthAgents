import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Sparkles, 
  Save, 
  Calendar,
  Copy,
  Eye,
  Hash,
  Image,
  Type,
  Palette,
  BarChart,
  Clock,
  Send,
  RefreshCw
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ContentGenerationRequest, Template, ContentItem } from "@shared/schema";

const contentTypes = [
  { value: "motivational_quote", label: "Motivational Quote", icon: "✨" },
  { value: "daily_tip", label: "Daily Tip", icon: "💡" },
  { value: "personal_story", label: "Personal Story", icon: "📖" },
  { value: "educational_carousel", label: "Educational Carousel", icon: "📚" },
  { value: "engagement_question", label: "Engagement Question", icon: "❓" },
  { value: "behind_the_scenes", label: "Behind the Scenes", icon: "🎬" },
];

const tones = [
  { value: "inspirational", label: "Inspirational" },
  { value: "empowering", label: "Empowering" },
  { value: "gentle_nurturing", label: "Gentle & Nurturing" },
  { value: "motivational", label: "Motivational" },
  { value: "educational", label: "Educational" },
  { value: "conversational", label: "Conversational" },
];

export default function CreateContent() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState("manual");
  const [formData, setFormData] = useState<ContentGenerationRequest>({
    contentType: "",
    topic: "",
    tone: "",
    instructions: "",
  });
  
  const [manualContent, setManualContent] = useState({
    title: "",
    content: "",
    hashtags: [] as string[],
    contentType: "",
    tone: "",
    topic: "",
    scheduledFor: "",
  });

  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [hashtagInput, setHashtagInput] = useState("");

  // Fetch templates
  const { data: templates } = useQuery<Template[]>({
    queryKey: ["/api/templates"],
  });

  // Generate content mutation
  const generateMutation = useMutation({
    mutationFn: (data: ContentGenerationRequest) => 
      apiRequest("POST", "/api/generate-content", data),
    onSuccess: (data) => {
      setGeneratedContent(data);
      // Pre-fill manual form with generated content
      setManualContent({
        title: data.generatedContent.title,
        content: data.generatedContent.content,
        hashtags: data.generatedContent.hashtags || [],
        contentType: formData.contentType,
        tone: formData.tone,
        topic: formData.topic,
        scheduledFor: "",
      });
      toast({
        title: "Content generated!",
        description: "Your AI-generated content is ready for review and editing.",
      });
      setActiveTab("manual"); // Switch to manual tab for editing
    },
    onError: (error: any) => {
      toast({
        title: "Generation failed",
        description: error.message || "Failed to generate content. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Save content mutation
  const saveMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/content-items", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/content-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "Content saved!",
        description: "Your content has been saved successfully.",
      });
      resetForms();
    },
    onError: () => {
      toast({
        title: "Save failed",
        description: "Failed to save content. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Generate hashtags mutation
  const hashtagMutation = useMutation({
    mutationFn: (topic: string) => apiRequest("POST", "/api/generate-hashtags", { topic }),
    onSuccess: (data: { hashtags: string[] }) => {
      setManualContent(prev => ({
        ...prev,
        hashtags: [...prev.hashtags, ...data.hashtags.slice(0, 10)] // Add first 10 hashtags
      }));
      toast({
        title: "Hashtags generated!",
        description: "Added relevant hashtags to your content.",
      });
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "Failed to generate hashtags.",
        variant: "destructive",
      });
    },
  });

  const resetForms = () => {
    setFormData({
      contentType: "",
      topic: "",
      tone: "",
      instructions: "",
    });
    setManualContent({
      title: "",
      content: "",
      hashtags: [],
      contentType: "",
      tone: "",
      topic: "",
      scheduledFor: "",
    });
    setGeneratedContent(null);
  };

  const handleGenerate = (e: React.FormEvent) => {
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

  const handleSaveContent = () => {
    if (!manualContent.title || !manualContent.content) {
      toast({
        title: "Missing content",
        description: "Please add a title and content before saving.",
        variant: "destructive",
      });
      return;
    }

    const saveData = {
      title: manualContent.title,
      content: manualContent.content,
      contentType: manualContent.contentType || "custom",
      tone: manualContent.tone,
      topic: manualContent.topic,
      status: "draft",
      scheduledFor: manualContent.scheduledFor ? new Date(manualContent.scheduledFor) : null,
    };

    saveMutation.mutate(saveData);
  };

  const addHashtag = () => {
    if (hashtagInput && !manualContent.hashtags.includes(hashtagInput)) {
      setManualContent(prev => ({
        ...prev,
        hashtags: [...prev.hashtags, hashtagInput.replace('#', '')]
      }));
      setHashtagInput("");
    }
  };

  const removeHashtag = (index: number) => {
    setManualContent(prev => ({
      ...prev,
      hashtags: prev.hashtags.filter((_, i) => i !== index)
    }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Content copied to clipboard.",
    });
  };

  const loadTemplate = (template: Template) => {
    setManualContent(prev => ({
      ...prev,
      content: template.template,
      contentType: template.type,
      title: template.name,
    }));
    toast({
      title: "Template loaded",
      description: "Template content has been loaded for editing.",
    });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header 
        title="Create Content"
        subtitle="Design and create new Instagram content"
      />
      
      <main className="flex-1 p-6 overflow-y-auto" data-testid="create-content-main">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="ai" data-testid="tab-ai-generator">AI Generator</TabsTrigger>
            <TabsTrigger value="manual" data-testid="tab-manual-editor">Manual Editor</TabsTrigger>
            <TabsTrigger value="templates" data-testid="tab-templates">Templates</TabsTrigger>
          </TabsList>

          {/* AI Generator Tab */}
          <TabsContent value="ai" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Sparkles className="text-primary" size={20} />
                  <h3 className="text-lg font-semibold text-foreground">AI Content Generator</h3>
                </div>
                <p className="text-muted-foreground">
                  Generate Instagram content using AI based on your preferences
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleGenerate} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="content-type">Content Type</Label>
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
                              <div className="flex items-center space-x-2">
                                <span>{type.icon}</span>
                                <span>{type.label}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="tone">Tone</Label>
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
                  </div>

                  <div>
                    <Label htmlFor="topic">Topic/Theme</Label>
                    <Input
                      id="topic"
                      placeholder="e.g., Self-worth, confidence, mindfulness..."
                      value={formData.topic}
                      onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
                      data-testid="input-topic"
                    />
                  </div>

                  <div>
                    <Label htmlFor="instructions">Additional Instructions</Label>
                    <Textarea
                      id="instructions"
                      rows={3}
                      placeholder="Any specific requirements or details..."
                      value={formData.instructions}
                      onChange={(e) => setFormData(prev => ({ ...prev, instructions: e.target.value }))}
                      data-testid="textarea-instructions"
                    />
                  </div>

                  <Button 
                    type="submit"
                    disabled={generateMutation.isPending}
                    className="w-full"
                    data-testid="button-generate-content"
                  >
                    <Sparkles className="mr-2" size={16} />
                    {generateMutation.isPending ? "Generating..." : "Generate Content"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Generated Content Preview */}
            {generatedContent && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-foreground">Generated Content</h4>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => copyToClipboard(generatedContent.generatedContent.content)}
                      data-testid="button-copy-generated"
                    >
                      <Copy size={14} className="mr-2" />
                      Copy
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Title</Label>
                    <p className="font-medium text-foreground">{generatedContent.generatedContent.title}</p>
                  </div>
                  <div>
                    <Label>Content</Label>
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-foreground whitespace-pre-wrap">{generatedContent.generatedContent.content}</p>
                    </div>
                  </div>
                  <div>
                    <Label>Hashtags</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {generatedContent.generatedContent.hashtags?.map((hashtag: string, index: number) => (
                        <Badge key={index} variant="secondary">
                          #{hashtag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Button 
                    onClick={() => setActiveTab("manual")}
                    className="w-full"
                    data-testid="button-edit-generated"
                  >
                    <Type className="mr-2" size={16} />
                    Edit Content
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Manual Editor Tab */}
          <TabsContent value="manual" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Editor */}
              <Card>
                <CardHeader>
                  <div className="flex items-center space-x-2">
                    <Type className="text-primary" size={20} />
                    <h3 className="text-lg font-semibold text-foreground">Content Editor</h3>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="manual-title">Title</Label>
                    <Input
                      id="manual-title"
                      placeholder="Enter content title..."
                      value={manualContent.title}
                      onChange={(e) => setManualContent(prev => ({ ...prev, title: e.target.value }))}
                      data-testid="input-manual-title"
                    />
                  </div>

                  <div>
                    <Label htmlFor="manual-content">Content</Label>
                    <Textarea
                      id="manual-content"
                      rows={8}
                      placeholder="Write your Instagram caption..."
                      value={manualContent.content}
                      onChange={(e) => setManualContent(prev => ({ ...prev, content: e.target.value }))}
                      data-testid="textarea-manual-content"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      {manualContent.content.length} characters
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Content Type</Label>
                      <Select 
                        value={manualContent.contentType} 
                        onValueChange={(value) => setManualContent(prev => ({ ...prev, contentType: value }))}
                      >
                        <SelectTrigger data-testid="select-manual-content-type">
                          <SelectValue placeholder="Select type" />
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
                      <Label>Tone</Label>
                      <Select 
                        value={manualContent.tone} 
                        onValueChange={(value) => setManualContent(prev => ({ ...prev, tone: value }))}
                      >
                        <SelectTrigger data-testid="select-manual-tone">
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
                  </div>

                  <div>
                    <Label htmlFor="manual-topic">Topic</Label>
                    <Input
                      id="manual-topic"
                      placeholder="Main topic or theme..."
                      value={manualContent.topic}
                      onChange={(e) => setManualContent(prev => ({ ...prev, topic: e.target.value }))}
                      data-testid="input-manual-topic"
                    />
                  </div>

                  <div>
                    <Label htmlFor="schedule">Schedule For (Optional)</Label>
                    <Input
                      id="schedule"
                      type="datetime-local"
                      value={manualContent.scheduledFor}
                      onChange={(e) => setManualContent(prev => ({ ...prev, scheduledFor: e.target.value }))}
                      data-testid="input-schedule"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Hashtags & Preview */}
              <div className="space-y-6">
                {/* Hashtags */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Hash className="text-secondary" size={18} />
                        <h4 className="font-semibold text-foreground">Hashtags</h4>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => hashtagMutation.mutate(manualContent.topic || "self-worth")}
                        disabled={hashtagMutation.isPending}
                        data-testid="button-generate-hashtags"
                      >
                        <RefreshCw className="mr-2" size={14} />
                        {hashtagMutation.isPending ? "Generating..." : "AI Suggest"}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Add hashtag..."
                        value={hashtagInput}
                        onChange={(e) => setHashtagInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addHashtag()}
                        data-testid="input-hashtag"
                      />
                      <Button 
                        onClick={addHashtag}
                        disabled={!hashtagInput}
                        data-testid="button-add-hashtag"
                      >
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {manualContent.hashtags.map((hashtag, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="cursor-pointer"
                          onClick={() => removeHashtag(index)}
                          data-testid={`hashtag-${index}`}
                        >
                          #{hashtag} ×
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {manualContent.hashtags.length} hashtags • Click to remove
                    </p>
                  </CardContent>
                </Card>

                {/* Preview */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Eye className="text-accent" size={18} />
                      <h4 className="font-semibold text-foreground">Preview</h4>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="p-4 bg-muted rounded-lg space-y-3">
                      {manualContent.title && (
                        <h5 className="font-medium text-foreground">{manualContent.title}</h5>
                      )}
                      {manualContent.content && (
                        <p className="text-foreground whitespace-pre-wrap text-sm">
                          {manualContent.content}
                        </p>
                      )}
                      {manualContent.hashtags.length > 0 && (
                        <p className="text-sm text-muted-foreground">
                          {manualContent.hashtags.map(tag => `#${tag}`).join(' ')}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Actions */}
                <div className="space-y-3">
                  <Button 
                    onClick={handleSaveContent}
                    disabled={saveMutation.isPending}
                    className="w-full"
                    data-testid="button-save-content"
                  >
                    <Save className="mr-2" size={16} />
                    {saveMutation.isPending ? "Saving..." : "Save as Draft"}
                  </Button>
                  
                  <Button 
                    variant="outline"
                    onClick={() => copyToClipboard(manualContent.content)}
                    disabled={!manualContent.content}
                    className="w-full"
                    data-testid="button-copy-content"
                  >
                    <Copy className="mr-2" size={16} />
                    Copy Content
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Palette className="text-primary" size={20} />
                  <h3 className="text-lg font-semibold text-foreground">Content Templates</h3>
                </div>
                <p className="text-muted-foreground">
                  Use pre-designed templates to speed up your content creation
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {templates?.map((template) => (
                    <Card key={template.id} className="cursor-pointer hover:bg-muted transition-colors">
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-foreground">{template.name}</h4>
                            <Badge variant="outline">{template.type}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {template.description}
                          </p>
                          <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                            {template.template.substring(0, 100)}...
                          </div>
                          <Button 
                            size="sm" 
                            className="w-full"
                            onClick={() => loadTemplate(template)}
                            data-testid={`button-use-template-${template.id}`}
                          >
                            Use Template
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                {(!templates || templates.length === 0) && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No templates available yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
