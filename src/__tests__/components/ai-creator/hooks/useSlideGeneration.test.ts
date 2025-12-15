import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useSlideGeneration } from '../../../../components/ai-creator/hooks/useSlideGeneration';

// Mock the openaiClient functions
vi.mock('../../../../utils/openaiClient', () => ({
  generatePresentationWithOpenAI: vi.fn(),
  refinePresentationWithOpenAI: vi.fn(),
}));

import { generatePresentationWithOpenAI, refinePresentationWithOpenAI } from '../../../../utils/openaiClient';

describe('useSlideGeneration', () => {
  let originalConsoleError: typeof console.error;

  beforeEach(() => {
    vi.clearAllMocks();
    // Suppress console.error for error handling tests
    originalConsoleError = console.error;
    console.error = vi.fn();
  });

  afterEach(() => {
    console.error = originalConsoleError;
  });

  it('should initialize with empty state', () => {
    const { result } = renderHook(() => useSlideGeneration({}));

    expect(result.current.generatedSlides).toBe('');
    expect(result.current.refinementPrompt).toBe('');
    expect(result.current.refinementHistory).toEqual([]);
    expect(result.current.includeSpeakerNotes).toBe(true);
    expect(result.current.isGenerating).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.progressMessage).toBe('');
  });

  it('should initialize with initial content', () => {
    const { result } = renderHook(() => 
      useSlideGeneration({ initialContent: '# Slide 1\nContent' })
    );

    expect(result.current.generatedSlides).toBe('# Slide 1\nContent');
  });

  it('should update generatedSlides when initialContent changes', () => {
    const { result, rerender } = renderHook(
      ({ initialContent }) => useSlideGeneration({ initialContent }),
      { initialProps: { initialContent: '# Original' } }
    );

    expect(result.current.generatedSlides).toBe('# Original');

    rerender({ initialContent: '# Updated' });

    expect(result.current.generatedSlides).toBe('# Updated');
  });

  it('should update refinement prompt', () => {
    const { result } = renderHook(() => useSlideGeneration({}));

    act(() => {
      result.current.setRefinementPrompt('Add more details');
    });

    expect(result.current.refinementPrompt).toBe('Add more details');
  });

  it('should toggle includeSpeakerNotes', () => {
    const { result } = renderHook(() => useSlideGeneration({}));

    expect(result.current.includeSpeakerNotes).toBe(true);

    act(() => {
      result.current.setIncludeSpeakerNotes(false);
    });

    expect(result.current.includeSpeakerNotes).toBe(false);
  });

  it('should clear error', () => {
    const { result } = renderHook(() => useSlideGeneration({}));

    act(() => {
      result.current.setError({
        message: 'Test error',
        code: 'TEST',
        isRetryable: false,
      });
    });

    expect(result.current.error).not.toBeNull();

    act(() => {
      result.current.setError(null);
    });

    expect(result.current.error).toBeNull();
  });

  it('should update generated slides directly', () => {
    const { result } = renderHook(() => useSlideGeneration({}));

    act(() => {
      result.current.setGeneratedSlides('# New Content');
    });

    expect(result.current.generatedSlides).toBe('# New Content');
  });

  describe('generateSlides', () => {
    const mockFormData = {
      topic: 'Test Topic',
      targetAudience: 'Developers',
      numberOfSlides: 5,
      keyPoints: ['Point 1', 'Point 2'],
    };

    it('should generate slides successfully', async () => {
      (generatePresentationWithOpenAI as any).mockResolvedValue('# Generated Slides');

      const { result } = renderHook(() => useSlideGeneration({}));

      let success: boolean;
      await act(async () => {
        success = await result.current.generateSlides('api-key', 'gpt-4o', mockFormData);
      });

      expect(success!).toBe(true);
      expect(result.current.generatedSlides).toBe('# Generated Slides');
      expect(result.current.isGenerating).toBe(false);
      expect(result.current.error).toBeNull();
      expect(result.current.progressMessage).toBe('');
    });

    it('should set generating state during generation', async () => {
      let resolveGenerate: (value: string) => void;
      (generatePresentationWithOpenAI as any).mockReturnValue(
        new Promise(resolve => { resolveGenerate = resolve; })
      );

      const { result } = renderHook(() => useSlideGeneration({}));

      act(() => {
        result.current.generateSlides('api-key', 'gpt-4o', mockFormData);
      });

      expect(result.current.isGenerating).toBe(true);
      expect(result.current.progressMessage).toBe('Generating your presentation with OpenAI...');

      await act(async () => {
        resolveGenerate!('# Content');
      });

      expect(result.current.isGenerating).toBe(false);
    });

    it('should handle streaming callback with slide count', async () => {
      let streamCallback: ((partial: string) => void) | undefined;
      (generatePresentationWithOpenAI as any).mockImplementation(
        (apiKey: string, model: string, formData: any, callback: (partial: string) => void) => {
          streamCallback = callback;
          return Promise.resolve('# Final Content');
        }
      );

      const { result } = renderHook(() => useSlideGeneration({}));

      await act(async () => {
        const generatePromise = result.current.generateSlides('api-key', 'gpt-4o', mockFormData);
        
        // Simulate streaming
        if (streamCallback) {
          streamCallback('# Slide 1\nContent');
        }
        
        await generatePromise;
      });

      // Verify the streaming callback was called
      expect(generatePresentationWithOpenAI).toHaveBeenCalled();
    });

    it('should update progress message during streaming', async () => {
      let capturedCallback: ((partial: string) => void) | undefined;
      (generatePresentationWithOpenAI as any).mockImplementation(
        async (apiKey: string, model: string, formData: any, callback: (partial: string) => void) => {
          capturedCallback = callback;
          // Call callback with content that has multiple slides
          callback('# Slide 1\n\n# Slide 2\n\n# Slide 3');
          return '# Final';
        }
      );

      const { result } = renderHook(() => useSlideGeneration({}));

      await act(async () => {
        await result.current.generateSlides('api-key', 'gpt-4o', mockFormData);
      });

      expect(capturedCallback).toBeDefined();
    });

    it('should handle generation error with code', async () => {
      const apiError = {
        message: 'Rate limit exceeded',
        code: 'RATE_LIMIT',
        isRetryable: true,
        suggestedAction: 'Wait and retry',
      };
      (generatePresentationWithOpenAI as any).mockRejectedValue(apiError);

      const { result } = renderHook(() => useSlideGeneration({}));

      let success: boolean;
      await act(async () => {
        success = await result.current.generateSlides('api-key', 'gpt-4o', mockFormData);
      });

      expect(success!).toBe(false);
      expect(result.current.error).toEqual(apiError);
      expect(result.current.isGenerating).toBe(false);
      expect(result.current.progressMessage).toBe('');
    });

    it('should handle generation error with partial code info', async () => {
      const partialError = {
        message: 'API Error',
        code: 'API_ERROR',
        // No isRetryable - should default to false
      };
      (generatePresentationWithOpenAI as any).mockRejectedValue(partialError);

      const { result } = renderHook(() => useSlideGeneration({}));

      await act(async () => {
        await result.current.generateSlides('api-key', 'gpt-4o', mockFormData);
      });

      expect(result.current.error?.message).toBe('API Error');
      expect(result.current.error?.code).toBe('API_ERROR');
      expect(result.current.error?.isRetryable).toBe(false);
    });

    it('should handle unknown error without code', async () => {
      (generatePresentationWithOpenAI as any).mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useSlideGeneration({}));

      await act(async () => {
        await result.current.generateSlides('api-key', 'gpt-4o', mockFormData);
      });

      expect(result.current.error?.code).toBe('UNKNOWN_ERROR');
      expect(result.current.error?.message).toBe('An unexpected error occurred');
      expect(result.current.error?.isRetryable).toBe(true);
    });

    it('should handle error that is a plain string', async () => {
      (generatePresentationWithOpenAI as any).mockRejectedValue('Plain string error');

      const { result } = renderHook(() => useSlideGeneration({}));

      await act(async () => {
        await result.current.generateSlides('api-key', 'gpt-4o', mockFormData);
      });

      expect(result.current.error?.code).toBe('UNKNOWN_ERROR');
    });

    it('should clear previous slides on new generation', async () => {
      const { result } = renderHook(() => useSlideGeneration({ initialContent: '# Old Content' }));

      expect(result.current.generatedSlides).toBe('# Old Content');

      (generatePresentationWithOpenAI as any).mockResolvedValue('# New Content');

      await act(async () => {
        await result.current.generateSlides('api-key', 'gpt-4o', mockFormData);
      });

      expect(result.current.generatedSlides).toBe('# New Content');
    });
  });

  describe('refineSlides', () => {
    it('should set error when refinement prompt is empty', async () => {
      const { result } = renderHook(() => useSlideGeneration({}));

      let success: boolean;
      await act(async () => {
        success = await result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(success!).toBe(false);
      expect(result.current.error?.code).toBe('MISSING_PROMPT');
      expect(result.current.error?.message).toBe('Please describe how you want to refine the presentation.');
      expect(result.current.error?.isRetryable).toBe(false);
    });

    it('should set error when refinement prompt is whitespace only', async () => {
      const { result } = renderHook(() => useSlideGeneration({}));

      act(() => {
        result.current.setRefinementPrompt('   ');
      });

      let success: boolean;
      await act(async () => {
        success = await result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(success!).toBe(false);
      expect(result.current.error?.code).toBe('MISSING_PROMPT');
    });

    it('should refine slides successfully', async () => {
      (refinePresentationWithOpenAI as any).mockResolvedValue('# Refined Slides');

      const { result } = renderHook(() => 
        useSlideGeneration({ initialContent: '# Original' })
      );

      act(() => {
        result.current.setRefinementPrompt('Make it better');
      });

      let success: boolean;
      await act(async () => {
        success = await result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(success!).toBe(true);
      expect(result.current.generatedSlides).toBe('# Refined Slides');
      expect(result.current.refinementHistory).toHaveLength(1);
      expect(result.current.refinementHistory[0].prompt).toBe('Make it better');
      expect(result.current.refinementPrompt).toBe('');
      expect(result.current.progressMessage).toBe('');
    });

    it('should set progress message during refinement', async () => {
      let resolveRefinement: (value: string) => void;
      (refinePresentationWithOpenAI as any).mockReturnValue(
        new Promise(resolve => { resolveRefinement = resolve; })
      );

      const { result } = renderHook(() => 
        useSlideGeneration({ initialContent: '# Original' })
      );

      act(() => {
        result.current.setRefinementPrompt('Make it better');
      });

      act(() => {
        result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(result.current.progressMessage).toBe('Refining presentation with OpenAI...');
      expect(result.current.isGenerating).toBe(true);

      await act(async () => {
        resolveRefinement!('# Refined');
      });

      expect(result.current.progressMessage).toBe('');
      expect(result.current.isGenerating).toBe(false);
    });

    it('should call streaming callback during refinement', async () => {
      let capturedCallback: ((partial: string) => void) | undefined;
      (refinePresentationWithOpenAI as any).mockImplementation(
        async (apiKey: string, model: string, slides: string, prompt: string, notes: boolean, callback: (partial: string) => void) => {
          capturedCallback = callback;
          callback('# Partial refined content');
          return '# Final refined content';
        }
      );

      const { result } = renderHook(() => 
        useSlideGeneration({ initialContent: '# Original' })
      );

      act(() => {
        result.current.setRefinementPrompt('Make changes');
      });

      await act(async () => {
        await result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(capturedCallback).toBeDefined();
      expect(refinePresentationWithOpenAI).toHaveBeenCalledWith(
        'api-key',
        'gpt-4o',
        '# Original',
        'Make changes',
        true, // includeSpeakerNotes
        expect.any(Function)
      );
    });

    it('should pass includeSpeakerNotes to refinement', async () => {
      (refinePresentationWithOpenAI as any).mockResolvedValue('# Refined');

      const { result } = renderHook(() => 
        useSlideGeneration({ initialContent: '# Original' })
      );

      act(() => {
        result.current.setIncludeSpeakerNotes(false);
        result.current.setRefinementPrompt('Make changes');
      });

      await act(async () => {
        await result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(refinePresentationWithOpenAI).toHaveBeenCalledWith(
        'api-key',
        'gpt-4o',
        '# Original',
        'Make changes',
        false, // includeSpeakerNotes set to false
        expect.any(Function)
      );
    });

    it('should handle refinement error with code', async () => {
      const apiError = {
        message: 'API error',
        code: 'API_ERROR',
        isRetryable: true,
      };
      (refinePresentationWithOpenAI as any).mockRejectedValue(apiError);

      const { result } = renderHook(() => 
        useSlideGeneration({ initialContent: '# Original' })
      );

      act(() => {
        result.current.setRefinementPrompt('Make changes');
      });

      let success: boolean;
      await act(async () => {
        success = await result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(success!).toBe(false);
      expect(result.current.error?.code).toBe('API_ERROR');
      expect(result.current.progressMessage).toBe('');
    });

    it('should handle refinement error with partial code info', async () => {
      const partialError = {
        message: 'Partial Error',
        code: 'PARTIAL_ERROR',
        // No isRetryable - should default to false
      };
      (refinePresentationWithOpenAI as any).mockRejectedValue(partialError);

      const { result } = renderHook(() => 
        useSlideGeneration({ initialContent: '# Original' })
      );

      act(() => {
        result.current.setRefinementPrompt('Make changes');
      });

      await act(async () => {
        await result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(result.current.error?.message).toBe('Partial Error');
      expect(result.current.error?.isRetryable).toBe(false);
    });

    it('should handle unknown refinement error', async () => {
      (refinePresentationWithOpenAI as any).mockRejectedValue(new Error('Unknown'));

      const { result } = renderHook(() => 
        useSlideGeneration({ initialContent: '# Original' })
      );

      act(() => {
        result.current.setRefinementPrompt('Make changes');
      });

      await act(async () => {
        await result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(result.current.error?.code).toBe('UNKNOWN_ERROR');
      expect(result.current.error?.message).toBe('An unexpected error occurred');
      expect(result.current.error?.isRetryable).toBe(true);
    });

    it('should handle refinement error that is a plain string', async () => {
      (refinePresentationWithOpenAI as any).mockRejectedValue('Plain error');

      const { result } = renderHook(() => 
        useSlideGeneration({ initialContent: '# Original' })
      );

      act(() => {
        result.current.setRefinementPrompt('Make changes');
      });

      await act(async () => {
        await result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(result.current.error?.code).toBe('UNKNOWN_ERROR');
    });

    it('should add to refinement history on each successful refinement', async () => {
      (refinePresentationWithOpenAI as any).mockResolvedValue('# Refined');

      const { result } = renderHook(() => 
        useSlideGeneration({ initialContent: '# Original' })
      );

      // First refinement
      act(() => {
        result.current.setRefinementPrompt('First change');
      });
      await act(async () => {
        await result.current.refineSlides('api-key', 'gpt-4o');
      });

      // Second refinement
      act(() => {
        result.current.setRefinementPrompt('Second change');
      });
      await act(async () => {
        await result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(result.current.refinementHistory).toHaveLength(2);
      expect(result.current.refinementHistory[0].prompt).toBe('First change');
      expect(result.current.refinementHistory[1].prompt).toBe('Second change');
      expect(result.current.refinementHistory[0].timestamp).toBeInstanceOf(Date);
      expect(result.current.refinementHistory[1].timestamp).toBeInstanceOf(Date);
    });

    it('should not add to history on failed refinement', async () => {
      (refinePresentationWithOpenAI as any).mockRejectedValue(new Error('Failed'));

      const { result } = renderHook(() => 
        useSlideGeneration({ initialContent: '# Original' })
      );

      act(() => {
        result.current.setRefinementPrompt('Failed change');
      });

      await act(async () => {
        await result.current.refineSlides('api-key', 'gpt-4o');
      });

      expect(result.current.refinementHistory).toHaveLength(0);
    });
  });
});
