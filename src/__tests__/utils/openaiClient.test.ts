import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  validateGenerationRequest,
  validateRefinementRequest,
  buildGenerationPrompt,
  buildRefinementPrompt,
  AIGenerationError,
  generatePresentationWithOpenAI,
  refinePresentationWithOpenAI,
  fetchAvailableModels,
} from '../../utils/openaiClient';
import { PresentationRequest } from '../../types/ai';

describe('openaiClient', () => {
  describe('validateGenerationRequest', () => {
    const validRequest = {
      topic: 'Introduction to TypeScript',
      targetAudience: 'Developers',
      numberOfSlides: 10,
      keyPoints: ['Types', 'Interfaces', 'Generics'],
    };

    it('should return valid for complete request', () => {
      const result = validateGenerationRequest(validRequest);

      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject empty topic', () => {
      const result = validateGenerationRequest({
        ...validRequest,
        topic: '',
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('topic');
    });

    it('should reject whitespace-only topic', () => {
      const result = validateGenerationRequest({
        ...validRequest,
        topic: '   ',
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('topic');
    });

    it('should reject missing targetAudience', () => {
      const result = validateGenerationRequest({
        ...validRequest,
        targetAudience: '',
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('targetAudience');
    });

    it('should reject zero numberOfSlides', () => {
      const result = validateGenerationRequest({
        ...validRequest,
        numberOfSlides: 0,
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('numberOfSlides');
    });

    it('should reject negative numberOfSlides', () => {
      const result = validateGenerationRequest({
        ...validRequest,
        numberOfSlides: -5,
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('numberOfSlides');
    });

    it('should reject empty keyPoints array', () => {
      const result = validateGenerationRequest({
        ...validRequest,
        keyPoints: [],
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('keyPoints');
    });

    it('should reject non-array keyPoints', () => {
      const result = validateGenerationRequest({
        ...validRequest,
        // @ts-expect-error Testing invalid input
        keyPoints: 'not an array',
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('keyPoints');
    });
  });

  describe('validateRefinementRequest', () => {
    it('should return valid for complete request', () => {
      const result = validateRefinementRequest({
        currentContent: '# Slide 1\nContent here',
        refinementPrompt: 'Add more details',
      });

      expect(result.valid).toBe(true);
    });

    it('should reject empty currentContent', () => {
      const result = validateRefinementRequest({
        currentContent: '',
        refinementPrompt: 'Add more details',
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('currentContent');
    });

    it('should reject whitespace-only currentContent', () => {
      const result = validateRefinementRequest({
        currentContent: '   ',
        refinementPrompt: 'Add more details',
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('currentContent');
    });

    it('should reject empty refinementPrompt', () => {
      const result = validateRefinementRequest({
        currentContent: '# Content',
        refinementPrompt: '',
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('refinementPrompt');
    });

    it('should reject whitespace-only refinementPrompt', () => {
      const result = validateRefinementRequest({
        currentContent: '# Content',
        refinementPrompt: '   ',
      });

      expect(result.valid).toBe(false);
      expect(result.error).toContain('refinementPrompt');
    });
  });

  describe('buildGenerationPrompt', () => {
    const request: PresentationRequest = {
      topic: 'Machine Learning Basics',
      targetAudience: 'Business Executives',
      numberOfSlides: 5,
      keyPoints: ['What is ML', 'Use cases', 'Implementation'],
      tone: 'professional',
      includeExamples: true,
      includeSpeakerNotes: true,
    };

    it('should include topic in prompt', () => {
      const prompt = buildGenerationPrompt(request);

      expect(prompt).toContain('Machine Learning Basics');
    });

    it('should include target audience', () => {
      const prompt = buildGenerationPrompt(request);

      expect(prompt).toContain('Business Executives');
    });

    it('should include number of slides', () => {
      const prompt = buildGenerationPrompt(request);

      expect(prompt).toContain('5 slides');
    });

    it('should include all key points', () => {
      const prompt = buildGenerationPrompt(request);

      expect(prompt).toContain('What is ML');
      expect(prompt).toContain('Use cases');
      expect(prompt).toContain('Implementation');
    });

    it('should include tone', () => {
      const prompt = buildGenerationPrompt(request);

      expect(prompt).toContain('professional');
    });

    it('should include speaker notes instruction when enabled', () => {
      const prompt = buildGenerationPrompt(request);

      expect(prompt).toContain('Speaker Notes');
    });

    it('should exclude speaker notes instruction when disabled', () => {
      const prompt = buildGenerationPrompt({
        ...request,
        includeSpeakerNotes: false,
      });

      // Should not mention speaker notes in the format rules
      expect(prompt).not.toMatch(/Add speaker notes.*"Speaker Notes:"/i);
    });

    it('should include examples instruction when enabled', () => {
      const prompt = buildGenerationPrompt(request);

      expect(prompt).toContain('examples');
    });

    it('should mention slide separator format', () => {
      const prompt = buildGenerationPrompt(request);

      expect(prompt).toContain('---');
    });
  });

  describe('buildRefinementPrompt', () => {
    const currentContent = `# Slide 1
Introduction

---

# Slide 2
Content`;

    it('should include current content', () => {
      const prompt = buildRefinementPrompt(currentContent, 'Add more details', true);

      expect(prompt).toContain('# Slide 1');
      expect(prompt).toContain('# Slide 2');
    });

    it('should include refinement instructions', () => {
      const prompt = buildRefinementPrompt(currentContent, 'Make it more concise', true);

      expect(prompt).toContain('Make it more concise');
    });

    it('should mention keeping speaker notes when enabled', () => {
      const prompt = buildRefinementPrompt(currentContent, 'Refine', true);

      expect(prompt).toContain('Speaker Notes');
    });

    it('should mention removing speaker notes when disabled', () => {
      const prompt = buildRefinementPrompt(currentContent, 'Refine', false);

      expect(prompt).toContain('Remove');
    });

    it('should include formatting guidelines', () => {
      const prompt = buildRefinementPrompt(currentContent, 'Refine', true);

      expect(prompt).toContain('---');
      expect(prompt).toContain('markdown');
    });
  });

  describe('AIGenerationError', () => {
    it('should create error with all properties', () => {
      const error = new AIGenerationError({
        message: 'API key invalid',
        code: 'INVALID_API_KEY',
        isRetryable: false,
        suggestedAction: 'Check your API key',
      });

      expect(error.message).toBe('API key invalid');
      expect(error.code).toBe('INVALID_API_KEY');
      expect(error.isRetryable).toBe(false);
      expect(error.suggestedAction).toBe('Check your API key');
    });

    it('should be instance of Error', () => {
      const error = new AIGenerationError({
        message: 'Test error',
        code: 'TEST',
        isRetryable: true,
      });

      expect(error).toBeInstanceOf(Error);
    });

    it('should have correct name', () => {
      const error = new AIGenerationError({
        message: 'Test',
        code: 'TEST',
        isRetryable: false,
      });

      expect(error.name).toBe('AIGenerationError');
    });
  });

  describe('generatePresentationWithOpenAI', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    const validRequest: PresentationRequest = {
      topic: 'Test Topic',
      targetAudience: 'Developers',
      numberOfSlides: 5,
      keyPoints: ['Point 1', 'Point 2'],
      tone: 'professional',
    };

    it('should throw error when API key is missing', async () => {
      await expect(
        generatePresentationWithOpenAI('', 'gpt-4o', validRequest)
      ).rejects.toThrow(AIGenerationError);

      await expect(
        generatePresentationWithOpenAI('', 'gpt-4o', validRequest)
      ).rejects.toMatchObject({
        code: 'MISSING_API_KEY',
      });
    });

    it('should throw validation error for invalid request', async () => {
      const invalidRequest = {
        ...validRequest,
        topic: '',
      };

      await expect(
        generatePresentationWithOpenAI('test-key', 'gpt-4o', invalidRequest)
      ).rejects.toThrow(AIGenerationError);

      await expect(
        generatePresentationWithOpenAI('test-key', 'gpt-4o', invalidRequest)
      ).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
      });
    });

    it('should call OpenAI API with correct parameters', async () => {
      const mockResponse = {
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: '# Test Presentation\n\nContent' } }],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const result = await generatePresentationWithOpenAI('test-key', 'gpt-4o', validRequest);

      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-key',
          }),
        })
      );

      expect(result).toContain('# Test Presentation');
    });

    it('should handle API 401 error (invalid key)', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ error: { message: 'Invalid API key' } }),
      });

      await expect(
        generatePresentationWithOpenAI('bad-key', 'gpt-4o', validRequest)
      ).rejects.toMatchObject({
        code: 'INVALID_API_KEY',
        isRetryable: false,
      });
    });

    it('should handle API 429 error (rate limit)', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        json: () => Promise.resolve({ error: { message: 'Rate limit exceeded' } }),
      });

      await expect(
        generatePresentationWithOpenAI('test-key', 'gpt-4o', validRequest)
      ).rejects.toMatchObject({
        code: 'RATE_LIMIT',
        isRetryable: true,
      });
    });

    it('should handle empty response', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: '' } }],
        }),
      });

      await expect(
        generatePresentationWithOpenAI('test-key', 'gpt-4o', validRequest)
      ).rejects.toMatchObject({
        code: 'EMPTY_RESPONSE',
      });
    });

    it('should call onProgress callback', async () => {
      const mockResponse = {
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: '# Generated Content' } }],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);
      const onProgress = vi.fn();

      await generatePresentationWithOpenAI('test-key', 'gpt-4o', validRequest, onProgress);

      expect(onProgress).toHaveBeenCalledWith('# Generated Content');
    });

    it('should use max_completion_tokens for newer models', async () => {
      const mockResponse = {
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: 'Content' } }],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      await generatePresentationWithOpenAI('test-key', 'gpt-4o', validRequest);

      const callBody = JSON.parse((global.fetch as any).mock.calls[0][1].body);
      expect(callBody.max_completion_tokens).toBe(4096);
      expect(callBody.max_tokens).toBeUndefined();
    });

    it('should use max_tokens for older models', async () => {
      const mockResponse = {
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: 'Content' } }],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      await generatePresentationWithOpenAI('test-key', 'gpt-3.5-turbo', validRequest);

      const callBody = JSON.parse((global.fetch as any).mock.calls[0][1].body);
      expect(callBody.max_tokens).toBe(4096);
      expect(callBody.max_completion_tokens).toBeUndefined();
    });
  });

  describe('refinePresentationWithOpenAI', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should throw validation error for empty content', async () => {
      await expect(
        refinePresentationWithOpenAI('test-key', 'gpt-4o', '', 'Add more slides')
      ).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
      });
    });

    it('should throw validation error for empty refinement prompt', async () => {
      await expect(
        refinePresentationWithOpenAI('test-key', 'gpt-4o', '# Content', '')
      ).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
      });
    });

    it('should call API with refinement prompt', async () => {
      const mockResponse = {
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: '# Refined Content' } }],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const result = await refinePresentationWithOpenAI(
        'test-key',
        'gpt-4o',
        '# Original',
        'Make it better'
      );

      expect(result).toContain('# Refined Content');
      expect(global.fetch).toHaveBeenCalled();
    });
  });

  describe('fetchAvailableModels', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should throw error when API key is missing', async () => {
      await expect(fetchAvailableModels('')).rejects.toMatchObject({
        code: 'MISSING_API_KEY',
      });
    });

    it('should return filtered GPT models', async () => {
      const mockModels = {
        data: [
          { id: 'gpt-4o', object: 'model', created: 1, owned_by: 'openai' },
          { id: 'gpt-3.5-turbo', object: 'model', created: 1, owned_by: 'openai' },
          { id: 'text-davinci-003', object: 'model', created: 1, owned_by: 'openai' },
          { id: 'gpt-4-vision', object: 'model', created: 1, owned_by: 'openai' },
        ],
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockModels),
      });

      const result = await fetchAvailableModels('test-key');

      expect(result).toHaveLength(2);
      expect(result.map(m => m.id)).toContain('gpt-4o');
      expect(result.map(m => m.id)).toContain('gpt-3.5-turbo');
      // Should filter out non-GPT and vision models
      expect(result.map(m => m.id)).not.toContain('text-davinci-003');
      expect(result.map(m => m.id)).not.toContain('gpt-4-vision');
    });

    it('should handle API error', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ error: { message: 'Unauthorized' } }),
      });

      await expect(fetchAvailableModels('bad-key')).rejects.toThrow(AIGenerationError);
    });
  });

  describe('error parsing', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    const validRequest: PresentationRequest = {
      topic: 'Test',
      targetAudience: 'Test',
      numberOfSlides: 5,
      keyPoints: ['Point'],
    };

    it('should parse quota exceeded error', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ error: { message: 'You have exceeded your quota' } }),
      });

      await expect(
        generatePresentationWithOpenAI('test-key', 'gpt-4o', validRequest)
      ).rejects.toMatchObject({
        code: 'QUOTA_EXCEEDED',
        isRetryable: false,
      });
    });

    it('should parse model not found error', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ error: { message: 'Model not found' } }),
      });

      await expect(
        generatePresentationWithOpenAI('test-key', 'nonexistent-model', validRequest)
      ).rejects.toMatchObject({
        code: 'MODEL_NOT_FOUND',
      });
    });

    it('should parse network error', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('fetch failed'));

      await expect(
        generatePresentationWithOpenAI('test-key', 'gpt-4o', validRequest)
      ).rejects.toMatchObject({
        code: 'NETWORK_ERROR',
        isRetryable: true,
      });
    });

    it('should parse timeout error', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Request timed out'));

      await expect(
        generatePresentationWithOpenAI('test-key', 'gpt-4o', validRequest)
      ).rejects.toMatchObject({
        code: 'TIMEOUT',
        isRetryable: true,
      });
    });

    it('should handle unknown errors gracefully', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({ error: { message: 'Internal server error' } }),
      });

      await expect(
        generatePresentationWithOpenAI('test-key', 'gpt-4o', validRequest)
      ).rejects.toMatchObject({
        code: 'UNKNOWN_ERROR',
        isRetryable: true,
      });
    });
  });
});

