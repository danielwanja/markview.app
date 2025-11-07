export type AIProvider = 'openai' | 'anthropic' | 'google' | 'cohere';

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
      id: 'gpt-4-turbo-preview',
      name: 'GPT-4 Turbo',
      provider: 'openai',
      description: 'Most capable, best for complex presentations',
      maxTokens: 128000,
      costPer1kTokens: 0.01,
    },
    {
      id: 'gpt-4',
      name: 'GPT-4',
      provider: 'openai',
      description: 'High quality, reliable results',
      maxTokens: 8192,
      costPer1kTokens: 0.03,
    },
    {
      id: 'gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      provider: 'openai',
      description: 'Fast and cost-effective',
      maxTokens: 16384,
      costPer1kTokens: 0.001,
    },
  ],
  anthropic: [
    {
      id: 'claude-3-opus-20240229',
      name: 'Claude 3 Opus',
      provider: 'anthropic',
      description: 'Most capable, best for complex content',
      maxTokens: 200000,
      costPer1kTokens: 0.015,
    },
    {
      id: 'claude-3-sonnet-20240229',
      name: 'Claude 3 Sonnet',
      provider: 'anthropic',
      description: 'Balanced performance and speed',
      maxTokens: 200000,
      costPer1kTokens: 0.003,
    },
    {
      id: 'claude-3-haiku-20240307',
      name: 'Claude 3 Haiku',
      provider: 'anthropic',
      description: 'Fast and efficient',
      maxTokens: 200000,
      costPer1kTokens: 0.00025,
    },
  ],
  google: [
    {
      id: 'gemini-pro',
      name: 'Gemini Pro',
      provider: 'google',
      description: 'Google\'s most capable model',
      maxTokens: 30720,
      costPer1kTokens: 0.00025,
    },
    {
      id: 'gemini-pro-vision',
      name: 'Gemini Pro Vision',
      provider: 'google',
      description: 'Multimodal capabilities',
      maxTokens: 30720,
      costPer1kTokens: 0.00025,
    },
  ],
  cohere: [
    {
      id: 'command',
      name: 'Command',
      provider: 'cohere',
      description: 'Best for business content',
      maxTokens: 4096,
      costPer1kTokens: 0.001,
    },
    {
      id: 'command-light',
      name: 'Command Light',
      provider: 'cohere',
      description: 'Fast and cost-effective',
      maxTokens: 4096,
      costPer1kTokens: 0.0005,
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
}

export interface GenerationResponse {
  slides: SlideContent[];
  presentationTitle: string;
  presentationDescription: string;
  tokensUsed: number;
}
