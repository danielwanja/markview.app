import { useState, useEffect } from 'react';
import { AI_MODELS } from '../../../types/ai';
import { fetchAvailableModels, OpenAIModel, allowModelSelection } from '../../../utils/openaiClient';

export const useModelSelection = (apiKey: string) => {
  const [selectedModel, setSelectedModel] = useState('gpt-4o');
  const [availableModels, setAvailableModels] = useState<OpenAIModel[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [modelsFetchError, setModelsFetchError] = useState<string | null>(null);

  useEffect(() => {
    const loadModels = async () => {
      // If model selection is disabled, skip fetching and use default
      if (!allowModelSelection) {
        setAvailableModels([]);
        setModelsFetchError(null);
        setSelectedModel('gpt-4o');
        return;
      }

      if (!apiKey || apiKey.trim().length === 0) {
        setAvailableModels([]);
        setModelsFetchError(null);
        return;
      }

      setIsLoadingModels(true);
      setModelsFetchError(null);

      try {
        const models = await fetchAvailableModels(apiKey);
        setAvailableModels(models);
        
        // Set default model, preferring GPT-5 if available
        if (models.length > 0) {
          // Always try to find GPT-5 first, then fall back to gpt-4o, gpt-4o-mini, current selection, or first model
          const gpt5Model = models.find(m => m.id.toLowerCase().includes('gpt-5'));
          if (gpt5Model) {
            setSelectedModel(gpt5Model.id);
          } else {
            const modelExists = models.some(m => m.id === selectedModel);
            if (!modelExists) {
              const defaultModel = models.find(m => m.id === 'gpt-4o') ||
                                 models.find(m => m.id === 'gpt-4o-mini') ||
                                 models[0];
              setSelectedModel(defaultModel.id);
            }
          }
        }
      } catch (err: any) {
        console.error('Failed to fetch models:', err);
        setModelsFetchError(err.message || 'Failed to fetch models');
        // Fall back to hard-coded models
        setAvailableModels([]);
        // Ensure selected model is valid with fallback list
        const fallbackModels = AI_MODELS.openai;
        const modelExists = fallbackModels.some(m => m.id === selectedModel);
        if (!modelExists && fallbackModels.length > 0) {
          setSelectedModel(fallbackModels[0].id);
        }
      } finally {
        setIsLoadingModels(false);
      }
    };

    loadModels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]); // Only re-fetch when API key changes

  return {
    selectedModel,
    availableModels,
    isLoadingModels,
    modelsFetchError,
    setSelectedModel,
  };
};

