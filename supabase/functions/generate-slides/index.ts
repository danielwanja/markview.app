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
}

function buildGenerationPrompt(request: any): string {
  const { topic, targetAudience, numberOfSlides, keyPoints, tone, includeExamples } = request;

  return `Create a professional presentation with exactly ${numberOfSlides} slides about: ${topic}

Target Audience: ${targetAudience}
Tone: ${tone || 'professional'}

Key Points to Cover:
${keyPoints.filter((p: string) => p.trim()).map((p: string, i: number) => `${i + 1}. ${p}`).join('\n')}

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
  console.log(`\n========== [${requestId}] NEW REQUEST ==========`);

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const startTime = Date.now();

  try {
    const data = await req.json();
    console.log(`[${requestId}] Action: ${data.action}, Provider: ${data.provider}, Model: ${data.model}`);

    const validation = validateRequest(data);
    if (!validation.valid) {
      console.error(`[${requestId}] Validation error: ${validation.error}`);
      return new Response(
        JSON.stringify({ error: validation.error, code: 'VALIDATION_ERROR' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { action, provider, model: modelId, apiKey } = data;

    let prompt: string;
    if (action === 'generate') {
      prompt = buildGenerationPrompt(data.presentationRequest);
      console.log(`[${requestId}] Generating: "${data.presentationRequest.topic}"`);
    } else {
      prompt = buildRefinementPrompt(data.currentContent, data.refinementPrompt);
      console.log(`[${requestId}] Refining presentation`);
    }

    const model = getModel(provider, modelId, apiKey);
    console.log(`[${requestId}] Model created, starting generation...`);

    const result = streamText({
      model,
      prompt,
      maxTokens: 4096,
      temperature: 0.7,
    });

    console.log(`[${requestId}] streamText initiated`);

    // Convert to text stream and manually create response
    const textStream = result.textStream;
    const encoder = new TextEncoder();
    let chunkCount = 0;

    const stream = new ReadableStream({
      async start(controller) {
        try {
          console.log(`[${requestId}] Stream start() called`);

          for await (const chunk of textStream) {
            chunkCount++;
            if (chunkCount <= 5) {
              console.log(`[${requestId}] Chunk ${chunkCount}: ${chunk.substring(0, 30)}...`);
            }
            controller.enqueue(encoder.encode(chunk));
          }

          console.log(`[${requestId}] Stream complete! Total chunks: ${chunkCount}, Duration: ${Date.now() - startTime}ms`);
          controller.close();
        } catch (error) {
          console.error(`[${requestId}] Stream error:`, error);
          controller.error(error);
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
    console.error(`[${requestId}] ERROR:`, error);
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        details: error instanceof Error ? error.message : String(error),
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});