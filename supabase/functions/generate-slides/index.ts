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
    console.error(`Error creating model instance for ${provider}:`, error);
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
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  const startTime = Date.now();
  console.log(`[${new Date().toISOString()}] Request received`);

  try {
    let data;
    try {
      data = await req.json();
    } catch (error) {
      console.error('Failed to parse request body:', error);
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

    console.log(`Request data:`, { action: data.action, provider: data.provider, model: data.model });

    const validation = validateRequest(data);
    if (!validation.valid) {
      console.error('Validation failed:', validation.error);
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
      console.log(`Generating presentation: ${data.presentationRequest.topic} (${data.presentationRequest.numberOfSlides} slides)`);
    } else {
      prompt = buildRefinementPrompt(data.currentContent, data.refinementPrompt);
      console.log(`Refining presentation with prompt: ${data.refinementPrompt.substring(0, 50)}...`);
    }

    let model;
    try {
      model = getModel(provider, modelId, apiKey);
    } catch (error) {
      console.error('Model initialization error:', error);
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

    console.log(`Calling ${provider} ${modelId}...`);

    let result;
    try {
      result = streamText({
        model,
        prompt,
        maxTokens: 4096,
        temperature: 0.7,
      });
    } catch (error) {
      console.error(`Error calling ${provider} API:`, error);
      return new Response(
        JSON.stringify({
          error: getProviderErrorMessage(error, provider),
          code: 'API_CALL_ERROR',
          provider,
          details: error instanceof Error ? error.message : 'Unknown error'
        }),
        {
          status: 502,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const encoder = new TextEncoder();
    let chunkCount = 0;
    let totalBytes = 0;

    const stream = new ReadableStream({
      async start(controller) {
        try {
          console.log('Starting stream...');

          // Send a test message immediately to verify stream is working
          const testMsg = encoder.encode('');
          controller.enqueue(testMsg);
          console.log('Test message sent');

          console.log('Awaiting stream result...');
          const streamResult = await result;
          console.log('Stream result obtained, type:', typeof streamResult);
          console.log('Has textStream:', !!streamResult.textStream);

          if (!streamResult.textStream) {
            throw new Error('No textStream in result');
          }

          console.log('Starting to iterate textStream...');
          for await (const chunk of streamResult.textStream) {
            chunkCount++;
            const encoded = encoder.encode(chunk);
            totalBytes += encoded.length;
            console.log(`Chunk ${chunkCount}: ${chunk.length} chars, ${encoded.length} bytes`);
            controller.enqueue(encoded);
          }

          const duration = Date.now() - startTime;
          console.log(`Stream completed: ${chunkCount} chunks, ${totalBytes} bytes, ${duration}ms`);
          controller.close();
        } catch (error) {
          console.error('Stream error:', error);
          console.error('Error type:', typeof error);
          console.error('Error details:', JSON.stringify(error, null, 2));

          const errorMessage = encoder.encode(
            `[ERROR: Generation was interrupted. ${getProviderErrorMessage(error, provider)}]\n\nDetails: ${error instanceof Error ? error.message : String(error)}`
          );
          controller.enqueue(errorMessage);
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Provider': provider,
        'X-Model': modelId,
      },
    });

  } catch (error) {
    console.error('Unexpected error:', error);
    const duration = Date.now() - startTime;
    console.error(`Request failed after ${duration}ms`);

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
