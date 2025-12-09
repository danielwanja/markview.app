export type AIProvider = 'openai';

export interface AIModel {
  id: string;
  name: string;
  provider: AIProvider;
  description: string;
  maxTokens: number;
  costPer1kTokens?: number;
}

export const AI_MODELS: Record<AIProvider, AIModel[]> = {
  openai: [
    {
      id: 'gpt-4o',
      name: 'GPT-4o',
      provider: 'openai',
      description: 'Most capable, best for complex presentations',
      maxTokens: 128000,
      costPer1kTokens: 0.0025,
    },
    {
      id: 'gpt-4o-mini',
      name: 'GPT-4o Mini',
      provider: 'openai',
      description: 'Fast and cost-effective',
      maxTokens: 128000,
      costPer1kTokens: 0.00015,
    },
    {
      id: 'gpt-4-turbo',
      name: 'GPT-4 Turbo',
      provider: 'openai',
      description: 'High quality, reliable results',
      maxTokens: 128000,
      costPer1kTokens: 0.01,
    },
  ],
};

export interface SlideContent {
  title: string;
  content: string;
  speakerNotes: string;
}

export interface PresentationRequest {
  topic: string;
  targetAudience: string;
  numberOfSlides: number;
  keyPoints: string[];
  tone?: 'professional' | 'casual' | 'academic' | 'creative';
  includeExamples?: boolean;
  includeSpeakerNotes?: boolean;
}

export interface GenerationResponse {
  slides: SlideContent[];
  presentationTitle: string;
  presentationDescription: string;
  tokensUsed: number;
}
