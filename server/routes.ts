import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  contentGenerationSchema,
  insertContentItemSchema,
  insertActivitySchema,
  insertAiAgentSchema 
} from "@shared/schema";
import { 
  generateInstagramContent, 
  generateHashtagSuggestions,
  analyzeSentiment,
  generateResearchInsights 
} from "./services/openai";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Analytics endpoint
  app.get("/api/analytics", async (req, res) => {
    try {
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // AI Agents endpoints
  app.get("/api/ai-agents", async (req, res) => {
    try {
      const agents = await storage.getAIAgents();
      res.json(agents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch AI agents" });
    }
  });

  app.post("/api/ai-agents", async (req, res) => {
    try {
      const validatedData = insertAiAgentSchema.parse(req.body);
      const agent = await storage.createAIAgent(validatedData);
      
      // Create activity
      await storage.createActivity({
        description: `Created new ${agent.type.replace('_', ' ')} agent: ${agent.name}`,
        type: "agent_created",
        relatedEntityId: agent.id
      });
      
      res.json(agent);
    } catch (error) {
      res.status(400).json({ message: "Failed to create AI agent", error: error.message });
    }
  });

  app.patch("/api/ai-agents/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const agent = await storage.updateAIAgent(id, updates);
      
      if (!agent) {
        return res.status(404).json({ message: "AI agent not found" });
      }
      
      res.json(agent);
    } catch (error) {
      res.status(400).json({ message: "Failed to update AI agent", error: error.message });
    }
  });

  // Content Items endpoints
  app.get("/api/content-items", async (req, res) => {
    try {
      const items = await storage.getContentItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch content items" });
    }
  });

  app.post("/api/content-items", async (req, res) => {
    try {
      const validatedData = insertContentItemSchema.parse(req.body);
      const item = await storage.createContentItem(validatedData);
      
      // Create activity
      await storage.createActivity({
        description: `Created new ${item.contentType.replace('_', ' ')} content: ${item.title}`,
        type: "content_created",
        relatedEntityId: item.id
      });
      
      res.json(item);
    } catch (error) {
      res.status(400).json({ message: "Failed to create content item", error: error.message });
    }
  });

  app.patch("/api/content-items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const item = await storage.updateContentItem(id, updates);
      
      if (!item) {
        return res.status(404).json({ message: "Content item not found" });
      }
      
      res.json(item);
    } catch (error) {
      res.status(400).json({ message: "Failed to update content item", error: error.message });
    }
  });

  app.delete("/api/content-items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteContentItem(id);
      
      if (!success) {
        return res.status(404).json({ message: "Content item not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete content item" });
    }
  });

  // Activities endpoint
  app.get("/api/activities", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const activities = await storage.getActivities(limit);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Templates endpoint
  app.get("/api/templates", async (req, res) => {
    try {
      const templates = await storage.getTemplates();
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  // Content generation endpoint
  app.post("/api/generate-content", async (req, res) => {
    try {
      const validatedData = contentGenerationSchema.parse(req.body);
      const generatedContent = await generateInstagramContent(validatedData);
      
      // Create content item
      const contentItem = await storage.createContentItem({
        title: generatedContent.title,
        content: generatedContent.content,
        contentType: validatedData.contentType,
        tone: validatedData.tone,
        topic: validatedData.topic,
        status: "draft"
      });
      
      // Create activity
      await storage.createActivity({
        description: `AI generated ${validatedData.contentType.replace('_', ' ')} about ${validatedData.topic}`,
        type: "content_generated",
        relatedEntityId: contentItem.id
      });
      
      res.json({
        contentItem,
        generatedContent
      });
    } catch (error) {
      res.status(400).json({ message: "Failed to generate content", error: error.message });
    }
  });

  // Hashtag suggestions endpoint
  app.post("/api/generate-hashtags", async (req, res) => {
    try {
      const { topic } = req.body;
      if (!topic) {
        return res.status(400).json({ message: "Topic is required" });
      }
      
      const hashtags = await generateHashtagSuggestions(topic);
      res.json({ hashtags });
    } catch (error) {
      res.status(400).json({ message: "Failed to generate hashtags", error: error.message });
    }
  });

  // Sentiment analysis endpoint
  app.post("/api/analyze-sentiment", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ message: "Text is required" });
      }
      
      const analysis = await analyzeSentiment(text);
      res.json(analysis);
    } catch (error) {
      res.status(400).json({ message: "Failed to analyze sentiment", error: error.message });
    }
  });

  // Research insights endpoint
  app.post("/api/research-insights", async (req, res) => {
    try {
      const { topic } = req.body;
      if (!topic) {
        return res.status(400).json({ message: "Topic is required" });
      }
      
      const insights = await generateResearchInsights(topic);
      res.json(insights);
    } catch (error) {
      res.status(400).json({ message: "Failed to generate research insights", error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
