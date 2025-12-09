import { useState, useEffect } from 'react';
import { PresentationRequest } from '../../../types/ai';
import { generatePresentationWithOpenAI, refinePresentationWithOpenAI, AIError } from '../../../utils/openaiClient';

interface UseSlideGenerationProps {
  initialContent?: string;
}

export const useSlideGeneration = ({ initialContent }: UseSlideGenerationProps) => {
  const [generatedSlides, setGeneratedSlides] = useState<string>(initialContent || '');
  const [refinementPrompt, setRefinementPrompt] = useState<string>('');
  const [refinementHistory, setRefinementHistory] = useState<Array<{prompt: string; timestamp: Date}>>([]);
  const [includeSpeakerNotes, setIncludeSpeakerNotes] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<AIError | null>(null);
  const [progressMessage, setProgressMessage] = useState<string>('');

  useEffect(() => {
    if (initialContent) {
      setGeneratedSlides(initialContent);
    }
  }, [initialContent]);

  const generateSlides = async (
    apiKey: string,
    selectedModel: string,
    formData: PresentationRequest
  ) => {
    setIsGenerating(true);
    setError(null);
    setGeneratedSlides('');
    setProgressMessage('Generating your presentation with OpenAI...');

    try {
      const content = await generatePresentationWithOpenAI(
        apiKey,
        selectedModel,
        formData,
        (partialContent) => {
          setGeneratedSlides(partialContent);
          const slideCount = (partialContent.match(/^# /gm) || []).length;
          setProgressMessage(`Generating... (${slideCount} slides created)`);
        }
      );

      setGeneratedSlides(content);
      setProgressMessage('');
      return true;
    } catch (err: any) {
      console.error('Generation error:', err);
      if (err.message && err.code) {
        setError({
          message: err.message,
          code: err.code,
          isRetryable: err.isRetryable || false,
          suggestedAction: err.suggestedAction,
        });
      } else {
        setError({
          message: 'An unexpected error occurred',
          code: 'UNKNOWN_ERROR',
          isRetryable: true,
        });
      }
      setProgressMessage('');
      return false;
    } finally {
      setIsGenerating(false);
    }
  };

  const refineSlides = async (
    apiKey: string,
    selectedModel: string
  ) => {
    if (!refinementPrompt.trim()) {
      setError({
        message: 'Please describe how you want to refine the presentation.',
        code: 'MISSING_PROMPT',
        isRetryable: false,
      });
      return false;
    }

    setIsGenerating(true);
    setError(null);
    setProgressMessage('Refining presentation with OpenAI...');

    try {
      const content = await refinePresentationWithOpenAI(
        apiKey,
        selectedModel,
        generatedSlides,
        refinementPrompt,
        includeSpeakerNotes,
        (partialContent) => {
          setGeneratedSlides(partialContent);
          setProgressMessage('Applying refinements...');
        }
      );

      setGeneratedSlides(content);
      setRefinementHistory(prev => [...prev, { prompt: refinementPrompt, timestamp: new Date() }]);
      setRefinementPrompt('');
      setProgressMessage('');
      return true;
    } catch (err: any) {
      console.error('Refinement error:', err);
      if (err.message && err.code) {
        setError({
          message: err.message,
          code: err.code,
          isRetryable: err.isRetryable || false,
          suggestedAction: err.suggestedAction,
        });
      } else {
        setError({
          message: 'An unexpected error occurred',
          code: 'UNKNOWN_ERROR',
          isRetryable: true,
        });
      }
      setProgressMessage('');
      return false;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generatedSlides,
    refinementPrompt,
    refinementHistory,
    includeSpeakerNotes,
    isGenerating,
    error,
    progressMessage,
    setRefinementPrompt,
    setIncludeSpeakerNotes,
    setError,
    setGeneratedSlides,
    generateSlides,
    refineSlides,
  };
};

