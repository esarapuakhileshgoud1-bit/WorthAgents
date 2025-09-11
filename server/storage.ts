import { 
  type User, type InsertUser,
  type AIAgent, type InsertAIAgent,
  type ContentItem, type InsertContentItem,
  type Activity, type InsertActivity,
  type Analytics, type InsertAnalytics,
  type Template, type InsertTemplate
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // AI Agents
  getAIAgents(): Promise<AIAgent[]>;
  getAIAgent(id: string): Promise<AIAgent | undefined>;
  createAIAgent(agent: InsertAIAgent): Promise<AIAgent>;
  updateAIAgent(id: string, updates: Partial<AIAgent>): Promise<AIAgent | undefined>;

  // Content Items
  getContentItems(): Promise<ContentItem[]>;
  getContentItem(id: string): Promise<ContentItem | undefined>;
  createContentItem(item: InsertContentItem): Promise<ContentItem>;
  updateContentItem(id: string, updates: Partial<ContentItem>): Promise<ContentItem | undefined>;
  deleteContentItem(id: string): Promise<boolean>;

  // Activities
  getActivities(limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;

  // Analytics
  getAnalytics(): Promise<Analytics>;
  updateAnalytics(updates: Partial<Analytics>): Promise<Analytics>;

  // Templates
  getTemplates(): Promise<Template[]>;
  getTemplate(id: string): Promise<Template | undefined>;
  createTemplate(template: InsertTemplate): Promise<Template>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private aiAgents: Map<string, AIAgent>;
  private contentItems: Map<string, ContentItem>;
  private activities: Map<string, Activity>;
  private analytics: Analytics;
  private templates: Map<string, Template>;

  constructor() {
    this.users = new Map();
    this.aiAgents = new Map();
    this.contentItems = new Map();
    this.activities = new Map();
    this.templates = new Map();

    // Initialize with default user and data
    this.initializeDefaultData();
  }

  private async initializeDefaultData() {
    // Create default user
    const defaultUser: User = {
      id: randomUUID(),
      username: "Akhilesh.esarapu",
      password: "password123",
      name: "Akhilesh esarapu",
      role: "creator"
    };
    this.users.set(defaultUser.id, defaultUser);

    // Create default AI agents
    const contentCreator: AIAgent = {
      id: randomUUID(),
      name: "Content Creator",
      type: "content_creator",
      status: "active",
      description: "Active • 5 posts generated",
      config: {},
      createdAt: new Date()
    };

    const researchAssistant: AIAgent = {
      id: randomUUID(),
      name: "Research Assistant", 
      type: "research_assistant",
      status: "active",
      description: "Active • 12 insights found",
      config: {},
      createdAt: new Date()
    };

    const dmResponder: AIAgent = {
      id: randomUUID(),
      name: "DM Responder",
      type: "dm_responder", 
      status: "active",
      description: "Active • 8 responses sent",
      config: {},
      createdAt: new Date()
    };

    this.aiAgents.set(contentCreator.id, contentCreator);
    this.aiAgents.set(researchAssistant.id, researchAssistant);
    this.aiAgents.set(dmResponder.id, dmResponder);

    // Initialize analytics
    this.analytics = {
      id: randomUUID(),
      postsThisWeek: 12,
      engagementRate: "8.4%",
      aiGenerations: 47,
      pendingDMs: 3,
      lastUpdated: new Date()
    };

    // Create default templates
    const motivationalTemplate: Template = {
      id: randomUUID(),
      name: "Motivational Quote",
      type: "motivational_quote",
      template: "✨ Daily Reminder: {{quote}} ✨\n\n{{message}}\n\n#TrueWorthWithin #SelfLove #Motivation #InnerStrength",
      description: "Inspirational quote template for daily motivation",
      createdAt: new Date()
    };

    this.templates.set(motivationalTemplate.id, motivationalTemplate);
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // AI Agents
  async getAIAgents(): Promise<AIAgent[]> {
    return Array.from(this.aiAgents.values());
  }

  async getAIAgent(id: string): Promise<AIAgent | undefined> {
    return this.aiAgents.get(id);
  }

  async createAIAgent(insertAgent: InsertAIAgent): Promise<AIAgent> {
    const id = randomUUID();
    const agent: AIAgent = { 
      ...insertAgent, 
      id, 
      createdAt: new Date() 
    };
    this.aiAgents.set(id, agent);
    return agent;
  }

  async updateAIAgent(id: string, updates: Partial<AIAgent>): Promise<AIAgent | undefined> {
    const agent = this.aiAgents.get(id);
    if (!agent) return undefined;
    
    const updatedAgent = { ...agent, ...updates };
    this.aiAgents.set(id, updatedAgent);
    return updatedAgent;
  }

  // Content Items
  async getContentItems(): Promise<ContentItem[]> {
    return Array.from(this.contentItems.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getContentItem(id: string): Promise<ContentItem | undefined> {
    return this.contentItems.get(id);
  }

  async createContentItem(insertItem: InsertContentItem): Promise<ContentItem> {
    const id = randomUUID();
    const item: ContentItem = { 
      ...insertItem, 
      id, 
      createdAt: new Date() 
    };
    this.contentItems.set(id, item);
    
    // Update analytics
    this.analytics.aiGenerations += 1;
    
    return item;
  }

  async updateContentItem(id: string, updates: Partial<ContentItem>): Promise<ContentItem | undefined> {
    const item = this.contentItems.get(id);
    if (!item) return undefined;
    
    const updatedItem = { ...item, ...updates };
    this.contentItems.set(id, updatedItem);
    return updatedItem;
  }

  async deleteContentItem(id: string): Promise<boolean> {
    return this.contentItems.delete(id);
  }

  // Activities
  async getActivities(limit: number = 10): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = { 
      ...insertActivity, 
      id, 
      createdAt: new Date() 
    };
    this.activities.set(id, activity);
    return activity;
  }

  // Analytics
  async getAnalytics(): Promise<Analytics> {
    return this.analytics;
  }

  async updateAnalytics(updates: Partial<Analytics>): Promise<Analytics> {
    this.analytics = { 
      ...this.analytics, 
      ...updates, 
      lastUpdated: new Date() 
    };
    return this.analytics;
  }

  // Templates
  async getTemplates(): Promise<Template[]> {
    return Array.from(this.templates.values());
  }

  async getTemplate(id: string): Promise<Template | undefined> {
    return this.templates.get(id);
  }

  async createTemplate(insertTemplate: InsertTemplate): Promise<Template> {
    const id = randomUUID();
    const template: Template = { 
      ...insertTemplate, 
      id, 
      createdAt: new Date() 
    };
    this.templates.set(id, template);
    return template;
  }
}

export const storage = new MemStorage();
