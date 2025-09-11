import OpenAI from "openai";
import type { ContentGenerationRequest } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
if (!process.env.OPENAI_API_KEY) {
  throw new Error("❌ Missing OpenAI API key. Please set OPENAI_API_KEY in environment variables.");
}

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY
});

export interface GeneratedContent {
  title: string;
  content: string;
  hashtags: string[];
  imagePrompt?: string;
}

export async function generateInstagramContent(request: ContentGenerationRequest): Promise<GeneratedContent> {
  const { contentType, topic, tone, instructions } = request;

  const systemPrompt = `You are an AI content creator for "True Worth Within", an Instagram account focused on self-worth, personal growth, and inner confidence. Your mission is to create authentic, empowering content that helps people discover their true value.

Brand Voice Guidelines:
- Warm, supportive, and encouraging
- Authentic and relatable, not overly polished
- Focuses on inner growth and self-acceptance
- Uses inclusive language
- Avoids toxic positivity - acknowledges real struggles while offering hope

Content should be optimized for Instagram with:
- Engaging, scroll-stopping captions
- Relevant hashtags (mix of popular and niche)
- Clear value for the audience
- Authentic emotional connection

Respond with JSON in this format:
{
  "title": "Brief title for the content",
  "content": "Full Instagram caption with emojis and line breaks",
  "hashtags": ["array", "of", "hashtags"],
  "imagePrompt": "Detailed prompt for generating an accompanying image"
}`;

  const userPrompt = `Create a ${contentType} post about ${topic} with a ${tone} tone.
  
${instructions ? `Additional instructions: ${instructions}` : ''}

Make sure the content:
1. Aligns with True Worth Within's mission of building self-worth
2. Includes relevant emojis naturally within the text
3. Has a clear call-to-action or engagement element
4. Uses 10-15 hashtags mixing popular and niche tags
5. Provides genuine value to the audience`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      title: result.title || "Generated Content",
      content: result.content || "",
      hashtags: result.hashtags || [],
      imagePrompt: result.imagePrompt
    };
  } catch (error) {
    throw new Error(`Failed to generate content: ${error.message}`);
  }
}

export async function generateHashtagSuggestions(topic: string): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a social media expert. Generate relevant Instagram hashtags for the given topic. Mix popular and niche hashtags. Respond with JSON: { \"hashtags\": [\"array\"] }"
        },
        {
          role: "user",
          content: `Generate 15-20 relevant hashtags for a post about: ${topic}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.hashtags || [];
  } catch (error) {
    throw new Error(`Failed to generate hashtags: ${error.message}`);
  }
}

export async function analyzeSentiment(text: string): Promise<{
  rating: number;
  confidence: number;
  suggestions?: string[];
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a sentiment analysis expert. Analyze the sentiment and provide improvement suggestions for True Worth Within brand voice. Respond with JSON: { \"rating\": number, \"confidence\": number, \"suggestions\": [\"array\"] }"
        },
        {
          role: "user",
          content: `Analyze this content for brand alignment and sentiment: ${text}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      rating: Math.max(1, Math.min(5, Math.round(result.rating || 3))),
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      suggestions: result.suggestions || []
    };
  } catch (error) {
    throw new Error(`Failed to analyze sentiment: ${error.message}`);
  }
}

export async function generateResearchInsights(topic: string): Promise<{
  insights: string[];
  trendingTopics: string[];
  contentIdeas: string[];
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a social media research expert. Provide insights, trending topics, and content ideas for Instagram content creation. Respond with JSON: { \"insights\": [], \"trendingTopics\": [], \"contentIdeas\": [] }"
        },
        {
          role: "user",
          content: `Research insights for creating content about: ${topic}. Focus on self-worth and personal growth themes.`
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      insights: result.insights || [],
      trendingTopics: result.trendingTopics || [],
      contentIdeas: result.contentIdeas || []
    };
  } catch (error) {
    throw new Error(`Failed to generate research insights: ${error.message}`);
  }
}
