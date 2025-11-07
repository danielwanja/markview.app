import { AIProvider, PresentationRequest } from '../types/ai';

export interface GenerateOptions {
  provider: AIProvider;
  model: string;
  apiKey: string;
  presentationRequest: PresentationRequest;
  onProgress?: (content: string) => void;
  onError?: (error: AIError) => void;
}

export interface RefineOptions {
  provider: AIProvider;
  model: string;
  apiKey: string;
  currentContent: string;
  refinementPrompt: string;
  onProgress?: (content: string) => void;
  onError?: (error: AIError) => void;
}

export interface AIError {
  message: string;
  code: string;
  provider?: string;
  isRetryable: boolean;
  suggestedAction?: string;
}

export class AIGenerationError extends Error {
  code: string;
  provider?: string;
  isRetryable: boolean;
  suggestedAction?: string;

  constructor(error: AIError) {
    super(error.message);
    this.name = 'AIGenerationError';
    this.code = error.code;
    this.provider = error.provider;
    this.isRetryable = error.isRetryable;
    this.suggestedAction = error.suggestedAction;
  }
}

function parseErrorResponse(error: any, provider: string): AIError {
  if (error instanceof AIGenerationError) {
    return {
      message: error.message,
      code: error.code,
      provider: error.provider,
      isRetryable: error.isRetryable,
      suggestedAction: error.suggestedAction,
    };
  }

  const message = error?.error || error?.message || String(error);
  const code = error?.code || 'UNKNOWN_ERROR';

  if (message.includes('API key') || message.includes('authentication') || code === 'VALIDATION_ERROR') {
    return {
      message: message.includes('Missing') ?
        `Please enter your ${provider} API key to continue.` :
        `Invalid API key. Please check your ${provider} API key and try again.`,
      code: 'INVALID_API_KEY',
      provider,
      isRetryable: false,
      suggestedAction: `Get a valid API key from ${getProviderURL(provider)}`,
    };
  }

  if (message.includes('rate limit') || message.includes('429')) {
    return {
      message: `You've exceeded the rate limit for ${provider}. Please wait a moment before trying again.`,
      code: 'RATE_LIMIT',
      provider,
      isRetryable: true,
      suggestedAction: 'Wait 30-60 seconds and try again, or upgrade your API plan.',
    };
  }

  if (message.includes('quota') || message.includes('insufficient')) {
    return {
      message: `You've reached your quota limit for ${provider}.`,
      code: 'QUOTA_EXCEEDED',
      provider,
      isRetryable: false,
      suggestedAction: 'Check your API usage dashboard or upgrade your plan.',
    };
  }

  if (message.includes('Model not found') || message.includes('404')) {
    return {
      message: `The selected model is not available. It may not be supported by your ${provider} account.`,
      code: 'MODEL_NOT_FOUND',
      provider,
      isRetryable: false,
      suggestedAction: 'Try selecting a different model or check your API access level.',
    };
  }

  if (message.includes('timeout') || message.includes('ETIMEDOUT')) {
    return {
      message: 'The request timed out. The AI service is taking too long to respond.',
      code: 'TIMEOUT',
      provider,
      isRetryable: true,
      suggestedAction: 'Try again with a shorter presentation or fewer slides.',
    };
  }

  if (message.includes('network') || message.includes('ECONNREFUSED') || message.includes('Failed to fetch')) {
    return {
      message: 'Unable to connect to the AI service. Please check your internet connection.',
      code: 'NETWORK_ERROR',
      provider,
      isRetryable: true,
      suggestedAction: 'Check your internet connection and try again.',
    };
  }

  if (message.includes('empty') || message.includes('no content')) {
    return {
      message: 'The AI service returned an empty response. This may be a temporary issue.',
      code: 'EMPTY_RESPONSE',
      provider,
      isRetryable: true,
      suggestedAction: 'Try again or rephrase your request.',
    };
  }

  return {
    message: `Generation failed: ${message}`,
    code: code || 'UNKNOWN_ERROR',
    provider,
    isRetryable: true,
    suggestedAction: 'Try again or contact support if the issue persists.',
  };
}

function getProviderURL(provider: string): string {
  switch (provider) {
    case 'openai':
      return 'https://platform.openai.com/api-keys';
    case 'anthropic':
      return 'https://console.anthropic.com/settings/keys';
    case 'google':
      return 'https://ai.google.dev';
    default:
      return '';
  }
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries: number = 3,
  provider: string
): Promise<Response> {
  let lastError: any;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      console.log(`[AIClient] Attempt ${attempt + 1}/${maxRetries}`);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log(`[AIClient] Response received: status=${response.status}, ok=${response.ok}`);
      console.log(`[AIClient] Response content-type:`, response.headers.get('content-type'));

      if (response.ok) {
        return response;
      }

      let errorData;
      try {
        const text = await response.text();
        console.log(`[AIClient] Error response body:`, text);
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = { error: text || `HTTP ${response.status}: ${response.statusText}` };
        }
      } catch {
        errorData = { error: `HTTP ${response.status}: ${response.statusText}` };
      }

      console.log(`[AIClient] Parsed error data:`, errorData);

      const aiError = parseErrorResponse(errorData, provider);

      if (!aiError.isRetryable || attempt === maxRetries - 1) {
        throw new AIGenerationError(aiError);
      }

      const backoffDelay = Math.min(1000 * Math.pow(2, attempt), 10000);
      console.log(`[AIClient] Retrying after ${backoffDelay}ms...`);
      await sleep(backoffDelay);
      lastError = aiError;

    } catch (error) {
      if (error instanceof AIGenerationError) {
        if (!error.isRetryable || attempt === maxRetries - 1) {
          throw error;
        }
        lastError = error;
      } else if (error instanceof Error && error.name === 'AbortError') {
        const timeoutError: AIError = {
          message: 'Request timed out after 60 seconds',
          code: 'TIMEOUT',
          provider,
          isRetryable: true,
          suggestedAction: 'Try again with fewer slides or simpler content.',
        };
        if (attempt === maxRetries - 1) {
          throw new AIGenerationError(timeoutError);
        }
        lastError = timeoutError;
      } else {
        const networkError = parseErrorResponse(error, provider);
        if (!networkError.isRetryable || attempt === maxRetries - 1) {
          throw new AIGenerationError(networkError);
        }
        lastError = networkError;
      }

      const backoffDelay = Math.min(1000 * Math.pow(2, attempt), 10000);
      console.log(`[AIClient] Retrying after ${backoffDelay}ms...`);
      await sleep(backoffDelay);
    }
  }

  throw new AIGenerationError(lastError || {
    message: 'Failed after multiple retries',
    code: 'MAX_RETRIES_EXCEEDED',
    provider,
    isRetryable: false,
  });
}

export async function generatePresentation(options: GenerateOptions): Promise<string> {
  const { provider, model, apiKey, presentationRequest, onProgress, onError } = options;

  console.log(`[AIClient] Generating presentation: ${presentationRequest.topic}`);

  if (!apiKey || apiKey.trim() === '') {
    const error: AIError = {
      message: `Please enter your ${provider} API key to generate presentations.`,
      code: 'MISSING_API_KEY',
      provider,
      isRetryable: false,
      suggestedAction: `Get an API key from ${getProviderURL(provider)}`,
    };
    if (onError) onError(error);
    throw new AIGenerationError(error);
  }

  try {
    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-slides`;

    console.log('[AIClient] Request URL:', apiUrl);
    console.log('[AIClient] Request body:', { action: 'generate', provider, model, apiKey: '***', presentationRequest });

    const response = await fetchWithRetry(
      apiUrl,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          action: 'generate',
          provider,
          model,
          apiKey,
          presentationRequest,
        }),
      },
      3,
      provider
    );

    console.log('[AIClient] Response status:', response.status);
    console.log('[AIClient] Response headers:', Object.fromEntries(response.headers.entries()));
    console.log('[AIClient] Response body exists:', !!response.body);

    const reader = response.body?.getReader();
    console.log('[AIClient] Reader obtained:', !!reader);

    if (!reader) {
      const error: AIError = {
        message: 'Unable to read response from AI service',
        code: 'NO_READER',
        provider,
        isRetryable: true,
      };
      if (onError) onError(error);
      throw new AIGenerationError(error);
    }

    const decoder = new TextDecoder();
    let content = '';
    let lastUpdateTime = Date.now();
    let chunkCount = 0;

    console.log('[AIClient] Starting to read stream...');

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        console.log('[AIClient] Stream done. Total chunks:', chunkCount, 'Total length:', content.length);
        break;
      }

      const chunk = decoder.decode(value, { stream: true });
      chunkCount++;
      content += chunk;

      console.log(`[AIClient] Chunk ${chunkCount}: ${chunk.length} chars (total: ${content.length})`);

      const now = Date.now();
      if (onProgress && (now - lastUpdateTime > 100 || done)) {
        onProgress(content);
        lastUpdateTime = now;
      }
    }

    console.log('[AIClient] Final content length:', content.length);
    console.log('[AIClient] Content preview:', content.substring(0, 200));

    if (!content || content.trim() === '') {
      const error: AIError = {
        message: 'The AI returned an empty presentation. Please try again.',
        code: 'EMPTY_RESPONSE',
        provider,
        isRetryable: true,
        suggestedAction: 'Try rephrasing your topic or adding more specific key points.',
      };
      if (onError) onError(error);
      throw new AIGenerationError(error);
    }

    console.log(`[AIClient] Successfully generated ${content.length} characters`);
    return content;

  } catch (error) {
    console.error('[AIClient] Generation error:', error);

    if (error instanceof AIGenerationError) {
      if (onError) {
        onError({
          message: error.message,
          code: error.code,
          provider: error.provider,
          isRetryable: error.isRetryable,
          suggestedAction: error.suggestedAction,
        });
      }
      throw error;
    }

    const aiError = parseErrorResponse(error, provider);
    if (onError) onError(aiError);
    throw new AIGenerationError(aiError);
  }
}

export async function refinePresentation(options: RefineOptions): Promise<string> {
  const { provider, model, apiKey, currentContent, refinementPrompt, onProgress, onError } = options;

  console.log(`[AIClient] Refining presentation: ${refinementPrompt.substring(0, 50)}...`);

  if (!apiKey || apiKey.trim() === '') {
    const error: AIError = {
      message: `Please enter your ${provider} API key to refine presentations.`,
      code: 'MISSING_API_KEY',
      provider,
      isRetryable: false,
      suggestedAction: `Get an API key from ${getProviderURL(provider)}`,
    };
    if (onError) onError(error);
    throw new AIGenerationError(error);
  }

  if (!currentContent || currentContent.trim() === '') {
    const error: AIError = {
      message: 'No content to refine. Please generate a presentation first.',
      code: 'MISSING_CONTENT',
      provider,
      isRetryable: false,
    };
    if (onError) onError(error);
    throw new AIGenerationError(error);
  }

  try {
    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-slides`;

    const response = await fetchWithRetry(
      apiUrl,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          action: 'refine',
          provider,
          model,
          apiKey,
          currentContent,
          refinementPrompt,
        }),
      },
      3,
      provider
    );

    const reader = response.body?.getReader();
    if (!reader) {
      const error: AIError = {
        message: 'Unable to read response from AI service',
        code: 'NO_READER',
        provider,
        isRetryable: true,
      };
      if (onError) onError(error);
      throw new AIGenerationError(error);
    }

    const decoder = new TextDecoder();
    let content = '';
    let lastUpdateTime = Date.now();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      content += chunk;

      const now = Date.now();
      if (onProgress && (now - lastUpdateTime > 100 || done)) {
        onProgress(content);
        lastUpdateTime = now;
      }
    }

    if (!content || content.trim() === '') {
      const error: AIError = {
        message: 'The AI returned an empty refinement. Please try again.',
        code: 'EMPTY_RESPONSE',
        provider,
        isRetryable: true,
        suggestedAction: 'Try rephrasing your refinement request.',
      };
      if (onError) onError(error);
      throw new AIGenerationError(error);
    }

    console.log(`[AIClient] Successfully refined to ${content.length} characters`);
    return content;

  } catch (error) {
    console.error('[AIClient] Refinement error:', error);

    if (error instanceof AIGenerationError) {
      if (onError) {
        onError({
          message: error.message,
          code: error.code,
          provider: error.provider,
          isRetryable: error.isRetryable,
          suggestedAction: error.suggestedAction,
        });
      }
      throw error;
    }

    const aiError = parseErrorResponse(error, provider);
    if (onError) onError(aiError);
    throw new AIGenerationError(aiError);
  }
}
