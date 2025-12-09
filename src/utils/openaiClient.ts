import { PresentationRequest } from '../types/ai';

// Feature flag to control model selection
export const allowModelSelection = false;

export interface AIError {
  message: string;
  code: string;
  isRetryable: boolean;
  suggestedAction?: string;
}

export class AIGenerationError extends Error {
  code: string;
  isRetryable: boolean;
  suggestedAction?: string;

  constructor(error: AIError) {
    super(error.message);
    this.name = 'AIGenerationError';
    this.code = error.code;
    this.isRetryable = error.isRetryable;
    this.suggestedAction = error.suggestedAction;
  }
}

interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates a presentation generation request
 */
export function validateGenerationRequest(data: {
  topic: string;
  targetAudience: string;
  numberOfSlides: number;
  keyPoints: string[];
}): ValidationResult {
  if (!data.topic || typeof data.topic !== 'string' || data.topic.trim() === '') {
    return { valid: false, error: 'Missing or invalid topic' };
  }
  if (!data.targetAudience || typeof data.targetAudience !== 'string') {
    return { valid: false, error: 'Missing or invalid targetAudience' };
  }
  if (!data.numberOfSlides || typeof data.numberOfSlides !== 'number' || data.numberOfSlides < 1) {
    return { valid: false, error: 'Invalid numberOfSlides. Must be a positive number' };
  }
  if (!Array.isArray(data.keyPoints) || data.keyPoints.length === 0) {
    return { valid: false, error: 'keyPoints must be a non-empty array' };
  }
  return { valid: true };
}

/**
 * Validates a presentation refinement request
 */
export function validateRefinementRequest(data: {
  currentContent: string;
  refinementPrompt: string;
}): ValidationResult {
  if (!data.currentContent || typeof data.currentContent !== 'string' || data.currentContent.trim() === '') {
    return { valid: false, error: 'Missing or invalid currentContent' };
  }
  if (!data.refinementPrompt || typeof data.refinementPrompt !== 'string' || data.refinementPrompt.trim() === '') {
    return { valid: false, error: 'Missing or invalid refinementPrompt' };
  }
  return { valid: true };
}

/**
 * Builds the prompt for initial presentation generation
 */
export function buildGenerationPrompt(request: PresentationRequest): string {
  const { topic, targetAudience, numberOfSlides, keyPoints, tone, includeExamples, includeSpeakerNotes } = request;

  return `Create a professional presentation with exactly ${numberOfSlides} slides about: ${topic}

Target Audience: ${targetAudience}
Tone: ${tone || 'professional'}

Key Points to Cover:
${keyPoints.filter((p: string) => p.trim()).map((p: string, i: number) => `${i + 1}. ${p}`).join('\n')}

IMPORTANT FORMATTING RULES:
1. Format each slide using this EXACT structure:
   - Use "# Slide Title" for the slide title (single # only)
   - Use bullet points and one paragraph of relevant information for each bullet point for content${includeSpeakerNotes !== false ? `
   - Add speaker notes at the end with "**Speaker Notes:**"` : ''}
   - Separate each slide with exactly three dashes: "---"

2. Start with a title slide that includes:
   - The presentation title
   - A subtitle or brief description in italics

3. End with a conclusion or call-to-action slide, followed by a slide with relevant links, references and sources used.

4. ${includeExamples ? 'Include relevant examples and case studies' : 'Focus on key concepts without extensive examples'}

5. Make the content engaging, well-structured, and appropriate for the target audience

6. Each slide should be complete and standalone

7. IMAGES: You can include images in presentations using standard markdown format
   - Format: ![descriptive alt text](image_source)
   - Image sources can be external URLs or local file paths
   - Example with URL: ![Sales chart](https://example.com/charts/sales.png)
   - Example with local file: ![Product photo](product.jpg)
   - Always provide descriptive alt text for accessibility
   - Images enhance presentations but are optional

Generate the presentation now in markdown format:`;
}

/**
 * Builds the prompt for presentation refinement
 */
export function buildRefinementPrompt(currentContent: string, refinementPrompt: string, includeSpeakerNotes: boolean = true): string {
  return `You are refining an existing presentation. Here is the current content:

${currentContent}

The user has requested the following refinement:
"${refinementPrompt}"

Please modify the presentation according to these instructions while maintaining the overall structure and format.

IMPORTANT FORMATTING RULES:
- Keep the markdown format with "---" separating slides${includeSpeakerNotes ? `
- Keep "**Speaker Notes:**" for presenter notes` : `
- Remove any "**Speaker Notes:**" sections if present`}
- Use "# Slide Title" for slide titles
- Maintain the professional structure
- Make sure all slides remain complete and well-formatted

IMAGES: You can add or modify images using standard markdown format
- Format: ![descriptive alt text](image_source)
- Image sources can be external URLs or local file paths
- Example with URL: ![Updated chart](https://example.com/charts/revised.png)
- Example with local file: ![New diagram](workflow_v2.svg)
- Always provide descriptive alt text for accessibility

Apply the refinement and return the complete updated presentation:`;
}

/**
 * Parse OpenAI API error responses
 */
function parseOpenAIError(error: any): AIError {
  const errorMessage = error?.error?.message || error?.message || String(error);
  const errorType = error?.error?.type || '';
  const statusCode = error?.status || error?.statusCode || 0;

  // Authentication errors
  if (statusCode === 401 || errorMessage.includes('Incorrect API key') || errorMessage.includes('invalid_api_key')) {
    return {
      message: 'Invalid OpenAI API key. Please check your API key and try again.',
      code: 'INVALID_API_KEY',
      isRetryable: false,
      suggestedAction: 'Get a valid API key from https://platform.openai.com/api-keys',
    };
  }

  // Rate limit errors
  if (statusCode === 429 || errorMessage.includes('rate limit') || errorType === 'rate_limit_exceeded') {
    return {
      message: "You've exceeded the rate limit for OpenAI. Please wait a moment before trying again.",
      code: 'RATE_LIMIT',
      isRetryable: true,
      suggestedAction: 'Wait 30-60 seconds and try again, or upgrade your API plan.',
    };
  }

  // Quota/billing errors
  if (errorMessage.includes('quota') || errorMessage.includes('insufficient_quota') || errorMessage.includes('billing')) {
    return {
      message: "You've reached your quota limit or have billing issues with OpenAI.",
      code: 'QUOTA_EXCEEDED',
      isRetryable: false,
      suggestedAction: 'Check your API usage dashboard at https://platform.openai.com/usage',
    };
  }

  // Model not found
  if (statusCode === 404 || errorMessage.includes('model') || errorType === 'invalid_request_error') {
    return {
      message: 'The selected model is not available. It may not be supported by your OpenAI account.',
      code: 'MODEL_NOT_FOUND',
      isRetryable: false,
      suggestedAction: 'Try selecting a different model or check your API access level.',
    };
  }

  // Network errors
  if (errorMessage.includes('fetch') || errorMessage.includes('network') || errorMessage.includes('ECONNREFUSED')) {
    return {
      message: 'Unable to connect to OpenAI. Please check your internet connection.',
      code: 'NETWORK_ERROR',
      isRetryable: true,
      suggestedAction: 'Check your internet connection and try again.',
    };
  }

  // Timeout errors
  if (errorMessage.includes('timeout') || errorMessage.includes('timed out')) {
    return {
      message: 'The request timed out. OpenAI is taking too long to respond.',
      code: 'TIMEOUT',
      isRetryable: true,
      suggestedAction: 'Try again with fewer slides or simpler content.',
    };
  }

  // Generic error
  return {
    message: `Generation failed: ${errorMessage}`,
    code: 'UNKNOWN_ERROR',
    isRetryable: true,
    suggestedAction: 'Try again or contact support if the issue persists.',
  };
}

/**
 * Makes a direct call to OpenAI Chat Completions API
 */
async function callOpenAI(
  apiKey: string,
  model: string,
  prompt: string,
  onProgress?: (content: string) => void
): Promise<string> {
  if (!apiKey || apiKey.trim() === '') {
    throw new AIGenerationError({
      message: 'Please enter your OpenAI API key to generate presentations.',
      code: 'MISSING_API_KEY',
      isRetryable: false,
      suggestedAction: 'Get an API key from https://platform.openai.com/api-keys',
    });
  }

  try {
    // Newer models (gpt-4o, gpt-4-turbo, etc.) use max_completion_tokens
    // Older models use max_tokens
    const isNewerModel = model.includes('gpt-4o') || 
                         model.includes('gpt-4-turbo') || 
                         model.includes('gpt-5') ||
                         model.includes('o1') ||
                         model.includes('o3');
    
    const requestBody: any = {
      model: model,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.2,
      stream: false,
    };
    
    // Use the appropriate token limit parameter based on model
    if (isNewerModel) {
      requestBody.max_completion_tokens = 4096;
    } else {
      requestBody.max_tokens = 4096;
    }
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const aiError = parseOpenAIError({ ...errorData, status: response.status });
      throw new AIGenerationError(aiError);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content || content.trim() === '') {
      throw new AIGenerationError({
        message: 'OpenAI returned an empty response. Please try again.',
        code: 'EMPTY_RESPONSE',
        isRetryable: true,
        suggestedAction: 'Try rephrasing your request or adding more details.',
      });
    }

    // Call onProgress with the final content
    if (onProgress) {
      onProgress(content);
    }

    return content;
  } catch (error) {
    if (error instanceof AIGenerationError) {
      throw error;
    }

    // Handle network or other errors
    const aiError = parseOpenAIError(error);
    throw new AIGenerationError(aiError);
  }
}

/**
 * Generates a presentation using OpenAI
 */
export async function generatePresentationWithOpenAI(
  apiKey: string,
  model: string,
  presentationRequest: PresentationRequest,
  onProgress?: (content: string) => void
): Promise<string> {
  // Validate request
  const validation = validateGenerationRequest(presentationRequest);
  if (!validation.valid) {
    throw new AIGenerationError({
      message: validation.error || 'Invalid request',
      code: 'VALIDATION_ERROR',
      isRetryable: false,
    });
  }

  // Build prompt
  const prompt = buildGenerationPrompt(presentationRequest);

  // Call OpenAI
  return await callOpenAI(apiKey, model, prompt, onProgress);
}

/**
 * Refines an existing presentation using OpenAI
 */
export async function refinePresentationWithOpenAI(
  apiKey: string,
  model: string,
  currentContent: string,
  refinementPrompt: string,
  includeSpeakerNotes: boolean = true,
  onProgress?: (content: string) => void
): Promise<string> {
  // Validate request
  const validation = validateRefinementRequest({ currentContent, refinementPrompt });
  if (!validation.valid) {
    throw new AIGenerationError({
      message: validation.error || 'Invalid request',
      code: 'VALIDATION_ERROR',
      isRetryable: false,
    });
  }

  // Build prompt
  const prompt = buildRefinementPrompt(currentContent, refinementPrompt, includeSpeakerNotes);

  // Call OpenAI
  return await callOpenAI(apiKey, model, prompt, onProgress);
}

export interface OpenAIModel {
  id: string;
  object: string;
  created: number;
  owned_by: string;
}

/**
 * Fetches the list of available models from OpenAI API
 */
export async function fetchAvailableModels(apiKey: string): Promise<OpenAIModel[]> {
  if (!apiKey || apiKey.trim() === '') {
    throw new AIGenerationError({
      message: 'API key is required to fetch models',
      code: 'MISSING_API_KEY',
      isRetryable: false,
    });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const aiError = parseOpenAIError({ ...errorData, status: response.status });
      throw new AIGenerationError(aiError);
    }

    const data = await response.json();
    
    // Filter for GPT models that are suitable for chat completions
    // Prioritize GPT-4 and GPT-3.5 models
    const models = data.data || [];
    const chatModels = models.filter((model: OpenAIModel) => {
      const id = model.id.toLowerCase();
      return (
        id.includes('gpt-5') || 
        id.includes('gpt-4') || 
        id.includes('gpt-3.5') ||
        id.includes('o1') ||
        id.includes('o3')
      ) && !id.includes('instruct') && !id.includes('vision');
    });

    // Sort models alphabetically
    chatModels.sort((a: OpenAIModel, b: OpenAIModel) => {
      return a.id.localeCompare(b.id);
    });

    return chatModels;
  } catch (error) {
    if (error instanceof AIGenerationError) {
      throw error;
    }

    const aiError = parseOpenAIError(error);
    throw new AIGenerationError(aiError);
  }
}

