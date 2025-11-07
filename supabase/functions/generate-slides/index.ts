import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { streamText } from "npm:ai@5.0.89";
import { openai } from "npm:@ai-sdk/openai@2.0.64";
import { anthropic } from "npm:@ai-sdk/anthropic@2.0.41";
import { google } from "npm:@ai-sdk/google@2.0.28";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface GenerateRequest {
  provider: 'openai' | 'anthropic' | 'google';
  model: string;
  apiKey: string;
  presentationRequest: {
    topic: string;
    targetAudience: string;
    numberOfSlides: number;
    keyPoints: string[];
    tone?: string;
    includeExamples?: boolean;
  };
}

interface RefineRequest {
  provider: 'openai' | 'anthropic' | 'google';
  model: string;
  apiKey: string;
  currentContent: string;
  refinementPrompt: string;
}

function validateRequest(data: any): { valid: boolean; error?: string } {
  if (!data.action) {
    return { valid: false, error: 'Missing action field. Must be "generate" or "refine"' };
  }

  if (data.action !== 'generate' && data.action !== 'refine') {
    return { valid: false, error: 'Invalid action. Must be "generate" or "refine"' };
  }

  if (!data.provider) {
    return { valid: false, error: 'Missing provider field' };
  }

  if (!['openai', 'anthropic', 'google'].includes(data.provider)) {
    return { valid: false, error: 'Invalid provider. Must be openai, anthropic, or google' };
  }

  if (!data.model || typeof data.model !== 'string' || data.model.trim() === '') {
    return { valid: false, error: 'Missing or invalid model field' };
  }

  if (!data.apiKey || typeof data.apiKey !== 'string' || data.apiKey.trim() === '') {
    return { valid: false, error: 'Missing or invalid API key' };
  }

  if (data.action === 'generate') {
    const req = data.presentationRequest;
    if (!req) {
      return { valid: false, error: 'Missing presentationRequest field' };
    }
    if (!req.topic || typeof req.topic !== 'string' || req.topic.trim() === '') {
      return { valid: false, error: 'Missing or invalid topic' };
    }
    if (!req.targetAudience || typeof req.targetAudience !== 'string') {
      return { valid: false, error: 'Missing or invalid targetAudience' };
    }
    if (!req.numberOfSlides || typeof req.numberOfSlides !== 'number' || req.numberOfSlides < 1) {
      return { valid: false, error: 'Invalid numberOfSlides. Must be a positive number' };
    }
    if (!Array.isArray(req.keyPoints) || req.keyPoints.length === 0) {
      return { valid: false, error: 'keyPoints must be a non-empty array' };
    }
  }

  if (data.action === 'refine') {
    if (!data.currentContent || typeof data.currentContent !== 'string' || data.currentContent.trim() === '') {
      return { valid: false, error: 'Missing or invalid currentContent' };
    }
    if (!data.refinementPrompt || typeof data.refinementPrompt !== 'string' || data.refinementPrompt.trim() === '') {
      return { valid: false, error: 'Missing or invalid refinementPrompt' };
    }
  }

  return { valid: true };
}

function getModel(provider: string, modelId: string, apiKey: string) {
  try {
    console.log(`[getModel] Creating ${provider} model with ID: ${modelId}`);
    switch (provider) {
      case 'openai':
        return openai(modelId, { apiKey });
      case 'anthropic':
        return anthropic(modelId, { apiKey });
      case 'google':
        return google(modelId, { apiKey });
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  } catch (error) {
    console.error(`[getModel] Error creating model instance for ${provider}:`, error);
    throw new Error(`Failed to initialize ${provider} model: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function buildGenerationPrompt(request: GenerateRequest['presentationRequest']): string {
  const { topic, targetAudience, numberOfSlides, keyPoints, tone, includeExamples } = request;

  return `Create a professional presentation with exactly ${numberOfSlides} slides about: ${topic}

Target Audience: ${targetAudience}
Tone: ${tone || 'professional'}

Key Points to Cover:
${keyPoints.filter(p => p.trim()).map((p, i) => `${i + 1}. ${p}`).join('\n')}

IMPORTANT FORMATTING RULES:
1. Format each slide using this EXACT structure:
   - Use "# Slide Title" for the slide title (single # only)
   - Use bullet points or paragraphs for content
   - Add speaker notes at the end with "**Speaker Notes:**"
   - Separate each slide with exactly three dashes: "---"

2. Start with a title slide that includes:
   - The presentation title
   - A subtitle or brief description in italics

3. End with a conclusion or call-to-action slide

4. ${includeExamples ? 'Include relevant examples and case studies' : 'Focus on key concepts without extensive examples'}

5. Make the content engaging, well-structured, and appropriate for the target audience

6. Each slide should be complete and standalone

Generate the presentation now in markdown format:`;
}

function buildRefinementPrompt(currentContent: string, refinementPrompt: string): string {
  return `You are refining an existing presentation. Here is the current content:

${currentContent}

The user has requested the following refinement:
"${refinementPrompt}"

Please modify the presentation according to these instructions while maintaining the overall structure and format.

IMPORTANT FORMATTING RULES:
- Keep the markdown format with "---" separating slides
- Keep "**Speaker Notes:**" for presenter notes
- Use "# Slide Title" for slide titles
- Maintain the professional structure
- Make sure all slides remain complete and well-formatted

Apply the refinement and return the complete updated presentation:`;
}

function getProviderErrorMessage(error: any, provider: string): string {
  const errorMessage = error?.message || String(error);

  if (errorMessage.includes('401') || errorMessage.includes('authentication') || errorMessage.includes('unauthorized')) {
    return `Invalid API key for ${provider}. Please check your API key and try again.`;
  }

  if (errorMessage.includes('429') || errorMessage.includes('rate limit') || errorMessage.includes('quota')) {
    return `Rate limit exceeded for ${provider}. Please wait a moment and try again.`;
  }

  if (errorMessage.includes('404') || errorMessage.includes('not found')) {
    return `Model not found. The selected model may not be available for your ${provider} account.`;
  }

  if (errorMessage.includes('timeout') || errorMessage.includes('ETIMEDOUT')) {
    return `Request timed out. The AI service is taking too long to respond. Please try again.`;
  }

  if (errorMessage.includes('ECONNREFUSED') || errorMessage.includes('network')) {
    return `Network error. Unable to connect to ${provider}. Please check your internet connection.`;
  }

  return `AI generation failed: ${errorMessage}`;
}

Deno.serve(async (req: Request) => {
  const requestId = crypto.randomUUID().substring(0, 8);
  console.log(`\n========== [${requestId}] New Request ==========`);
  console.log(`[${requestId}] Method: ${req.method}`);
  console.log(`[${requestId}] URL: ${req.url}`);
  console.log(`[${requestId}] Timestamp: ${new Date().toISOString()}`);

  if (req.method === "OPTIONS") {
    console.log(`[${requestId}] Responding to OPTIONS preflight`);
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  const startTime = Date.now();

  try {
    let data;
    try {
      const bodyText = await req.text();
      console.log(`[${requestId}] Request body length: ${bodyText.length} bytes`);
      data = JSON.parse(bodyText);
      console.log(`[${requestId}] Parsed request data:`, {
        action: data.action,
        provider: data.provider,
        model: data.model,
        hasApiKey: !!data.apiKey,
        apiKeyLength: data.apiKey?.length || 0
      });
    } catch (error) {
      console.error(`[${requestId}] Failed to parse request body:`, error);
      return new Response(
        JSON.stringify({
          error: 'Invalid request body. Expected JSON.',
          details: error instanceof Error ? error.message : 'Unknown parsing error'
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const validation = validateRequest(data);
    if (!validation.valid) {
      console.error(`[${requestId}] Validation failed:`, validation.error);
      return new Response(
        JSON.stringify({
          error: validation.error,
          code: 'VALIDATION_ERROR'
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const { action, provider, model: modelId, apiKey } = data;

    let prompt: string;
    if (action === 'generate') {
      prompt = buildGenerationPrompt(data.presentationRequest);
      console.log(`[${requestId}] Generating presentation: "${data.presentationRequest.topic}" (${data.presentationRequest.numberOfSlides} slides)`);
    } else {
      prompt = buildRefinementPrompt(data.currentContent, data.refinementPrompt);
      console.log(`[${requestId}] Refining presentation: "${data.refinementPrompt.substring(0, 50)}..."`);
    }
    console.log(`[${requestId}] Prompt length: ${prompt.length} chars`);

    let model;
    try {
      model = getModel(provider, modelId, apiKey);
      console.log(`[${requestId}] Model initialized successfully`);
    } catch (error) {
      console.error(`[${requestId}] Model initialization error:`, error);
      return new Response(
        JSON.stringify({
          error: getProviderErrorMessage(error, provider),
          code: 'MODEL_INIT_ERROR',
          provider
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    console.log(`[${requestId}] Calling ${provider} ${modelId} API...`);

    const encoder = new TextEncoder();
    let chunkCount = 0;
    let totalChars = 0;

    const stream = new ReadableStream({
      async start(controller) {
        try {
          console.log(`[${requestId}] Stream started, calling streamText...`);

          const result = await streamText({
            model,
            prompt,
            maxTokens: 4096,
            temperature: 0.7,
          });

          console.log(`[${requestId}] streamText call completed`);
          console.log(`[${requestId}] Result type: ${typeof result}`);
          console.log(`[${requestId}] Result keys: ${Object.keys(result).join(', ')}`);
          console.log(`[${requestId}] Has textStream: ${!!result.textStream}`);
          console.log(`[${requestId}] textStream type: ${typeof result.textStream}`);

          if (!result.textStream) {
            throw new Error('No textStream property in streamText result');
          }

          console.log(`[${requestId}] Beginning to iterate over textStream...`);

          for await (const chunk of result.textStream) {
            chunkCount++;
            totalChars += chunk.length;

            if (chunkCount <= 3 || chunkCount % 10 === 0) {
              console.log(`[${requestId}] Chunk #${chunkCount}: "${chunk.substring(0, 50)}..." (${chunk.length} chars, ${totalChars} total)`);
            }

            const encoded = encoder.encode(chunk);
            controller.enqueue(encoded);
          }

          const duration = Date.now() - startTime;
          console.log(`[${requestId}] ✅ Stream completed successfully!`);
          console.log(`[${requestId}] Total chunks: ${chunkCount}`);
          console.log(`[${requestId}] Total chars: ${totalChars}`);
          console.log(`[${requestId}] Duration: ${duration}ms`);
          console.log(`[${requestId}] ========================================\n`);

          controller.close();
        } catch (error) {
          console.error(`[${requestId}] ❌ Stream error occurred!`);
          console.error(`[${requestId}] Error type: ${typeof error}`);
          console.error(`[${requestId}] Error name: ${error instanceof Error ? error.name : 'Unknown'}`);
          console.error(`[${requestId}] Error message: ${error instanceof Error ? error.message : String(error)}`);
          console.error(`[${requestId}] Error stack:`, error instanceof Error ? error.stack : 'No stack');

          try {
            console.error(`[${requestId}] Error JSON:`, JSON.stringify(error, null, 2));
          } catch (e) {
            console.error(`[${requestId}] Could not stringify error`);
          }

          const errorMessage = encoder.encode(
            `[ERROR: Generation failed. ${getProviderErrorMessage(error, provider)}]\n\nDetails: ${error instanceof Error ? error.message : String(error)}`
          );
          controller.enqueue(errorMessage);
          controller.close();
        }
      },
    });

    console.log(`[${requestId}] Returning streaming response...`);
    return new Response(stream, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Provider': provider,
        'X-Model': modelId,
        'X-Request-Id': requestId,
      },
    });

  } catch (error) {
    console.error(`[${requestId}] ❌ Unexpected outer error:`, error);
    const duration = Date.now() - startTime;
    console.error(`[${requestId}] Request failed after ${duration}ms`);

    return new Response(
      JSON.stringify({
        error: 'An unexpected error occurred while processing your request',
        code: 'INTERNAL_ERROR',
        details: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});