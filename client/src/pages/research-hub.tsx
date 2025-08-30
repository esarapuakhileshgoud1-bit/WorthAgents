import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  TrendingUp, 
  Hash, 
  Lightbulb, 
  Copy,
  ExternalLink,
  Sparkles,
  Target,
  Users,
  Calendar
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ResearchInsights {
  insights: string[];
  trendingTopics: string[];
  contentIdeas: string[];
}

interface HashtagData {
  hashtags: string[];
}

export default function ResearchHub() {
  const { toast } = useToast();
  const [searchTopic, setSearchTopic] = useState("");
  const [hashtagTopic, setHashtagTopic] = useState("");
  const [researchResults, setResearchResults] = useState<ResearchInsights | null>(null);
  const [hashtagResults, setHashtagResults] = useState<HashtagData | null>(null);

  const researchMutation = useMutation({
    mutationFn: (topic: string) => apiRequest("POST", "/api/research-insights", { topic }),
    onSuccess: (data: ResearchInsights) => {
      setResearchResults(data);
      toast({
        title: "Research completed",
        description: "Found new insights and trending topics for your content.",
      });
    },
    onError: () => {
      toast({
        title: "Research failed",
        description: "Failed to complete research. Please try again.",
        variant: "destructive",
      });
    },
  });

  const hashtagMutation = useMutation({
    mutationFn: (topic: string) => apiRequest("POST", "/api/generate-hashtags", { topic }),
    onSuccess: (data: HashtagData) => {
      setHashtagResults(data);
      toast({
        title: "Hashtags generated",
        description: "Found relevant hashtags for your topic.",
      });
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "Failed to generate hashtags. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleResearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTopic.trim()) {
      toast({
        title: "Enter a topic",
        description: "Please enter a topic to research.",
        variant: "destructive",
      });
      return;
    }
    researchMutation.mutate(searchTopic);
  };

  const handleHashtagGeneration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hashtagTopic.trim()) {
      toast({
        title: "Enter a topic",
        description: "Please enter a topic for hashtag generation.",
        variant: "destructive",
      });
      return;
    }
    hashtagMutation.mutate(hashtagTopic);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Text copied to clipboard.",
    });
  };

  const copyAllHashtags = () => {
    if (hashtagResults?.hashtags) {
      const hashtagText = hashtagResults.hashtags.map(tag => `#${tag}`).join(' ');
      copyToClipboard(hashtagText);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header 
        title="Research Hub"
        subtitle="Discover trending topics and content insights"
      />
      
      <main className="flex-1 p-6 overflow-y-auto" data-testid="research-hub-main">
        <Tabs defaultValue="research" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="research" data-testid="tab-research">Topic Research</TabsTrigger>
            <TabsTrigger value="hashtags" data-testid="tab-hashtags">Hashtag Generator</TabsTrigger>
            <TabsTrigger value="trends" data-testid="tab-trends">Trending Topics</TabsTrigger>
          </TabsList>

          {/* Topic Research Tab */}
          <TabsContent value="research" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Search className="text-primary" size={20} />
                  <h3 className="text-lg font-semibold text-foreground">AI Research Assistant</h3>
                </div>
                <p className="text-muted-foreground">
                  Get insights, trending topics, and content ideas for any subject
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleResearch} className="flex space-x-4">
                  <Input
                    placeholder="Enter a topic to research (e.g., self-confidence, mindfulness)"
                    value={searchTopic}
                    onChange={(e) => setSearchTopic(e.target.value)}
                    className="flex-1"
                    data-testid="input-research-topic"
                  />
                  <Button 
                    type="submit" 
                    disabled={researchMutation.isPending}
                    data-testid="button-start-research"
                  >
                    <Sparkles className="mr-2" size={16} />
                    {researchMutation.isPending ? "Researching..." : "Research"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {researchResults && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Key Insights */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Target className="text-secondary" size={18} />
                      <h4 className="font-semibold text-foreground">Key Insights</h4>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {researchResults.insights.map((insight, index) => (
                      <div 
                        key={index} 
                        className="p-3 bg-muted rounded-lg"
                        data-testid={`insight-${index}`}
                      >
                        <p className="text-sm text-foreground">{insight}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Trending Topics */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="text-accent" size={18} />
                      <h4 className="font-semibold text-foreground">Trending Topics</h4>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {researchResults.trendingTopics.map((topic, index) => (
                      <Badge 
                        key={index} 
                        variant="secondary" 
                        className="mr-2 mb-2"
                        data-testid={`trending-topic-${index}`}
                      >
                        {topic}
                      </Badge>
                    ))}
                  </CardContent>
                </Card>

                {/* Content Ideas */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Lightbulb className="text-primary" size={18} />
                      <h4 className="font-semibold text-foreground">Content Ideas</h4>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {researchResults.contentIdeas.map((idea, index) => (
                      <div 
                        key={index} 
                        className="p-3 bg-muted rounded-lg group relative"
                        data-testid={`content-idea-${index}`}
                      >
                        <p className="text-sm text-foreground pr-8">{idea}</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => copyToClipboard(idea)}
                          data-testid={`button-copy-idea-${index}`}
                        >
                          <Copy size={14} />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Hashtag Generator Tab */}
          <TabsContent value="hashtags" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Hash className="text-primary" size={20} />
                  <h3 className="text-lg font-semibold text-foreground">Hashtag Generator</h3>
                </div>
                <p className="text-muted-foreground">
                  Generate relevant hashtags to boost your content reach
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleHashtagGeneration} className="flex space-x-4">
                  <Input
                    placeholder="Enter topic for hashtag generation"
                    value={hashtagTopic}
                    onChange={(e) => setHashtagTopic(e.target.value)}
                    className="flex-1"
                    data-testid="input-hashtag-topic"
                  />
                  <Button 
                    type="submit" 
                    disabled={hashtagMutation.isPending}
                    data-testid="button-generate-hashtags"
                  >
                    <Hash className="mr-2" size={16} />
                    {hashtagMutation.isPending ? "Generating..." : "Generate"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {hashtagResults && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-foreground">Generated Hashtags</h4>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={copyAllHashtags}
                      data-testid="button-copy-all-hashtags"
                    >
                      <Copy className="mr-2" size={14} />
                      Copy All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {hashtagResults.hashtags.map((hashtag, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="cursor-pointer hover:bg-muted transition-colors"
                        onClick={() => copyToClipboard(`#${hashtag}`)}
                        data-testid={`hashtag-${index}`}
                      >
                        #{hashtag}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    Click any hashtag to copy it individually
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Trending Topics Tab */}
          <TabsContent value="trends" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Instagram Trends */}
              <Card>
                <CardHeader>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="text-primary" size={18} />
                    <h4 className="font-semibold text-foreground">Instagram Trends</h4>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    "Mental Health Awareness",
                    "Sustainable Living",
                    "Personal Growth Journey",
                    "Mindful Morning Routines",
                    "Self-Care Practices"
                  ].map((trend, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between p-2 hover:bg-muted rounded transition-colors"
                      data-testid={`instagram-trend-${index}`}
                    >
                      <span className="text-sm text-foreground">{trend}</span>
                      <Button variant="ghost" size="sm">
                        <ExternalLink size={14} />
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Self-Worth Niche */}
              <Card>
                <CardHeader>
                  <div className="flex items-center space-x-2">
                    <Users className="text-secondary" size={18} />
                    <h4 className="font-semibold text-foreground">Self-Worth Niche</h4>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    "Inner Child Healing",
                    "Boundary Setting",
                    "Confidence Building",
                    "Self-Compassion",
                    "Authenticity"
                  ].map((trend, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between p-2 hover:bg-muted rounded transition-colors"
                      data-testid={`self-worth-trend-${index}`}
                    >
                      <span className="text-sm text-foreground">{trend}</span>
                      <Badge variant="secondary" className="text-xs">Hot</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Content Calendar Ideas */}
              <Card>
                <CardHeader>
                  <div className="flex items-center space-x-2">
                    <Calendar className="text-accent" size={18} />
                    <h4 className="font-semibold text-foreground">This Week's Focus</h4>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { day: "Monday", theme: "Motivation Monday" },
                    { day: "Tuesday", theme: "Truth Tuesday" },
                    { day: "Wednesday", theme: "Wellness Wednesday" },
                    { day: "Thursday", theme: "Thankful Thursday" },
                    { day: "Friday", theme: "Freedom Friday" }
                  ].map((item, index) => (
                    <div 
                      key={index} 
                      className="p-2 border border-border rounded"
                      data-testid={`weekly-theme-${index}`}
                    >
                      <p className="text-sm font-medium text-foreground">{item.day}</p>
                      <p className="text-xs text-muted-foreground">{item.theme}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
