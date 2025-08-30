import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  MessageCircle, 
  Send, 
  Sparkles, 
  Clock, 
  Star,
  Reply,
  Archive,
  MoreHorizontal,
  Filter,
  Search,
  Bot,
  User,
  CheckCircle
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface DMConversation {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  lastMessage: string;
  timestamp: Date;
  unread: boolean;
  priority: "high" | "medium" | "low";
  tags: string[];
}

interface Message {
  id: string;
  text: string;
  timestamp: Date;
  isFromUser: boolean;
  isAIGenerated?: boolean;
}

interface SuggestedResponse {
  id: string;
  text: string;
  tone: string;
  category: string;
}

export default function DMManagement() {
  const { toast } = useToast();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [suggestedResponses, setSuggestedResponses] = useState<SuggestedResponse[]>([]);

  // Mock conversations data
  const conversations: DMConversation[] = [
    {
      id: "1",
      username: "@sarah_wellness",
      displayName: "Sarah Martinez",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b19c?w=40&h=40&fit=crop&crop=face",
      lastMessage: "Thank you for the amazing content! It really helped me today 💕",
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      unread: true,
      priority: "high",
      tags: ["grateful", "support"]
    },
    {
      id: "2", 
      username: "@mindful_jane",
      displayName: "Jane Cooper",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face",
      lastMessage: "Could you share more about setting boundaries with family?",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      unread: true,
      priority: "medium",
      tags: ["question", "boundaries"]
    },
    {
      id: "3",
      username: "@growth_seeker",
      displayName: "Alex Johnson",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
      lastMessage: "Your post about self-compassion really resonated with me",
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
      unread: false,
      priority: "low",
      tags: ["feedback", "self-compassion"]
    }
  ];

  // Mock messages for selected conversation
  const getMessages = (conversationId: string): Message[] => {
    if (conversationId === "1") {
      return [
        {
          id: "1",
          text: "Hi! I saw your post about morning affirmations and wanted to thank you. It's been helping me start my days with more positivity.",
          timestamp: new Date(Date.now() - 10 * 60 * 1000),
          isFromUser: true
        },
        {
          id: "2",
          text: "Thank you so much for sharing that with me! It truly warms my heart to hear that the affirmations are making a positive difference in your mornings. Starting the day with intention and self-love is such a powerful practice. 💕",
          timestamp: new Date(Date.now() - 8 * 60 * 1000),
          isFromUser: false,
          isAIGenerated: true
        },
        {
          id: "3",
          text: "Thank you for the amazing content! It really helped me today 💕",
          timestamp: new Date(Date.now() - 5 * 60 * 1000),
          isFromUser: true
        }
      ];
    }
    return [];
  };

  const generateResponseMutation = useMutation({
    mutationFn: (messageText: string) => apiRequest("POST", "/api/analyze-sentiment", { text: messageText }),
    onSuccess: () => {
      // Generate mock AI responses
      const responses: SuggestedResponse[] = [
        {
          id: "1",
          text: "Thank you so much for sharing this with me! Your words truly warm my heart. Remember that you have everything within you to create the positive changes you're seeking. You're doing amazing! 💕",
          tone: "warm & encouraging",
          category: "gratitude"
        },
        {
          id: "2", 
          text: "I'm so grateful that the content resonated with you! It's wonderful to hear about your progress. Keep trusting in your journey - you're exactly where you need to be. ✨",
          tone: "supportive & nurturing",
          category: "encouragement"
        },
        {
          id: "3",
          text: "Your message made my day! Thank you for taking the time to share your experience. Sending you so much love and positive energy! 🌟",
          tone: "enthusiastic & loving",
          category: "appreciation"
        }
      ];
      setSuggestedResponses(responses);
      toast({
        title: "AI responses generated",
        description: "Generated 3 response suggestions based on the message tone.",
      });
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "Failed to generate response suggestions.",
        variant: "destructive",
      });
    },
  });

  const handleGenerateResponses = () => {
    const conversation = conversations.find(c => c.id === selectedConversation);
    if (conversation) {
      generateResponseMutation.mutate(conversation.lastMessage);
    }
  };

  const handleUseResponse = (response: SuggestedResponse) => {
    setMessageText(response.text);
    toast({
      title: "Response selected",
      description: "You can edit the message before sending.",
    });
  };

  const handleSendMessage = () => {
    if (!messageText.trim()) return;
    
    toast({
      title: "Message sent",
      description: "Your response has been sent successfully.",
    });
    setMessageText("");
    setSuggestedResponses([]);
  };

  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === "all" || 
                         (filterStatus === "unread" && conv.unread) ||
                         (filterStatus === "priority" && conv.priority === "high");
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header 
        title="DM Management"
        subtitle="Respond to and manage Instagram direct messages"
      />
      
      <main className="flex-1 p-6 overflow-hidden" data-testid="dm-management-main">
        <div className="h-full grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Conversations List */}
          <div className="lg:col-span-1 flex flex-col space-y-4">
            {/* Search and Filters */}
            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                  <Input
                    placeholder="Search conversations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-conversations"
                  />
                </div>
                <div className="flex space-x-2">
                  <Button 
                    variant={filterStatus === "all" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setFilterStatus("all")}
                    data-testid="filter-all"
                  >
                    All
                  </Button>
                  <Button 
                    variant={filterStatus === "unread" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setFilterStatus("unread")}
                    data-testid="filter-unread"
                  >
                    Unread
                  </Button>
                  <Button 
                    variant={filterStatus === "priority" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setFilterStatus("priority")}
                    data-testid="filter-priority"
                  >
                    Priority
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Conversations */}
            <Card className="flex-1">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Conversations</h3>
                  <Badge variant="secondary">{filteredConversations.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-96">
                  {filteredConversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className={`p-4 border-b border-border cursor-pointer hover:bg-muted transition-colors ${
                        selectedConversation === conversation.id ? "bg-muted" : ""
                      }`}
                      onClick={() => setSelectedConversation(conversation.id)}
                      data-testid={`conversation-${conversation.id}`}
                    >
                      <div className="flex items-start space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={conversation.avatar} />
                          <AvatarFallback>{conversation.displayName[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-foreground truncate">
                              {conversation.displayName}
                            </p>
                            <div className="flex items-center space-x-1">
                              {conversation.unread && (
                                <div className="w-2 h-2 bg-primary rounded-full"></div>
                              )}
                              <Badge 
                                variant={conversation.priority === "high" ? "destructive" : 
                                       conversation.priority === "medium" ? "default" : "secondary"}
                                className="text-xs"
                              >
                                {conversation.priority}
                              </Badge>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{conversation.username}</p>
                          <p className="text-sm text-foreground truncate mt-1">
                            {conversation.lastMessage}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-xs text-muted-foreground">
                              {format(conversation.timestamp, "MMM d, h:mm a")}
                            </p>
                            <div className="flex space-x-1">
                              {conversation.tags.map((tag, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2 flex flex-col space-y-4">
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarImage src={conversations.find(c => c.id === selectedConversation)?.avatar} />
                          <AvatarFallback>
                            {conversations.find(c => c.id === selectedConversation)?.displayName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold">
                            {conversations.find(c => c.id === selectedConversation)?.displayName}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {conversations.find(c => c.id === selectedConversation)?.username}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={handleGenerateResponses}
                          disabled={generateResponseMutation.isPending}
                          data-testid="button-generate-responses"
                        >
                          <Bot className="mr-2" size={14} />
                          {generateResponseMutation.isPending ? "Generating..." : "AI Suggest"}
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Archive size={16} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Messages */}
                <Card className="flex-1">
                  <CardContent className="p-0">
                    <ScrollArea className="h-96 p-4">
                      <div className="space-y-4">
                        {getMessages(selectedConversation).map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${message.isFromUser ? "justify-start" : "justify-end"}`}
                            data-testid={`message-${message.id}`}
                          >
                            <div
                              className={`max-w-[80%] p-3 rounded-lg ${
                                message.isFromUser
                                  ? "bg-muted text-foreground"
                                  : "bg-primary text-primary-foreground"
                              }`}
                            >
                              <p className="text-sm">{message.text}</p>
                              <div className="flex items-center justify-between mt-2">
                                <p className="text-xs opacity-70">
                                  {format(message.timestamp, "h:mm a")}
                                </p>
                                {message.isAIGenerated && (
                                  <Badge variant="secondary" className="text-xs">
                                    <Sparkles size={10} className="mr-1" />
                                    AI
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>

                {/* AI Suggestions */}
                {suggestedResponses.length > 0 && (
                  <Card>
                    <CardHeader>
                      <h4 className="font-semibold text-foreground">AI Response Suggestions</h4>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {suggestedResponses.map((response) => (
                          <div
                            key={response.id}
                            className="p-3 border border-border rounded-lg hover:bg-muted transition-colors cursor-pointer"
                            onClick={() => handleUseResponse(response)}
                            data-testid={`suggested-response-${response.id}`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="outline" className="text-xs">
                                {response.tone}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {response.category}
                              </Badge>
                            </div>
                            <p className="text-sm text-foreground">{response.text}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Message Input */}
                <Card>
                  <CardContent className="p-4">
                    <div className="flex space-x-4">
                      <Textarea
                        placeholder="Type your response..."
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        rows={3}
                        className="flex-1 resize-none"
                        data-testid="textarea-message-input"
                      />
                      <div className="flex flex-col justify-between">
                        <Button
                          onClick={handleSendMessage}
                          disabled={!messageText.trim()}
                          data-testid="button-send-message"
                        >
                          <Send size={16} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="flex-1 flex items-center justify-center">
                <CardContent className="text-center">
                  <MessageCircle className="mx-auto mb-4 text-muted-foreground" size={48} />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Select a conversation</h3>
                  <p className="text-muted-foreground">
                    Choose a conversation from the list to start responding
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
