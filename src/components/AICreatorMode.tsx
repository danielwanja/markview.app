import { useState, useEffect } from 'react';
import { Sparkles, X, Key, ArrowLeft, Download, Eye, Wand2, AlertCircle, Loader2, Save, Trash2 } from 'lucide-react';
import { AI_MODELS, PresentationRequest } from '../types/ai';
import { generatePresentationWithOpenAI, refinePresentationWithOpenAI, AIError, fetchAvailableModels, OpenAIModel, allowModelSelection } from '../utils/openaiClient';

interface AICreatorModeProps {
  onClose: () => void;
  onPreview: (markdown: string) => void;
  initialContent?: string;
  initialApiKey?: string;
  onApiKeyChange?: (apiKey: string) => void;
}

const LOCAL_STORAGE_KEY = 'markview_openai_api_key';

export function AICreatorMode({ onClose, onPreview, initialContent, initialApiKey = '', onApiKeyChange }: AICreatorModeProps) {
  // Load API key from local storage first to determine initial step
  const getInitialApiKey = () => {
    if (initialApiKey) return initialApiKey;
    const storedKey = localStorage.getItem(LOCAL_STORAGE_KEY);
    return storedKey || '';
  };

  const initialKey = getInitialApiKey();
  
  const [step, setStep] = useState<'api-keys' | 'generate' | 'preview' | 'refine'>(
    initialContent && initialKey ? 'refine' : 'api-keys'
  );
  const [apiKey, setApiKey] = useState<string>(initialKey);
  const [selectedModel, setSelectedModel] = useState('gpt-4o');
  const [availableModels, setAvailableModels] = useState<OpenAIModel[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [modelsFetchError, setModelsFetchError] = useState<string | null>(null);
  const [isKeyStored, setIsKeyStored] = useState(!!initialKey);
  const [showExitModal, setShowExitModal] = useState(false);

  // Load API key from local storage on mount and check if key is stored
  useEffect(() => {
    const storedKey = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedKey) {
      setIsKeyStored(true);
      if (!initialApiKey) {
        setApiKey(storedKey);
        if (onApiKeyChange) {
          onApiKeyChange(storedKey);
        }
      }
    }
  }, []);

  // Update API key in parent when it changes
  const updateApiKey = (newKey: string) => {
    setApiKey(newKey);
    if (onApiKeyChange) {
      onApiKeyChange(newKey);
    }
  };

  // Save API key to local storage
  const saveKeyToLocalStorage = () => {
    if (apiKey.trim()) {
      localStorage.setItem(LOCAL_STORAGE_KEY, apiKey);
      setIsKeyStored(true);
    }
  };

  // Clear API key from local storage
  const clearStoredKey = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setIsKeyStored(false);
  };
  const [isGenerating, setIsGenerating] = useState(false);

  const [formData, setFormData] = useState<PresentationRequest>({
    topic: '',
    targetAudience: '',
    numberOfSlides: 10,
    keyPoints: [''],
    tone: 'professional',
    includeExamples: true,
  });

  const [generatedSlides, setGeneratedSlides] = useState<string>(initialContent || '');
  const [refinementPrompt, setRefinementPrompt] = useState<string>('');
  const [refinementHistory, setRefinementHistory] = useState<Array<{prompt: string; timestamp: Date}>>([]);
  const [error, setError] = useState<AIError | null>(null);
  const [progressMessage, setProgressMessage] = useState<string>('');

  useEffect(() => {
    if (initialContent) {
      setGeneratedSlides(initialContent);
    }
  }, [initialContent]);

  // Fetch available models when API key changes (only if allowModelSelection is true)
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
  }, [apiKey]); // Only re-fetch when API key changes, not when selectedModel changes

  const hasApiKey = apiKey.trim().length > 0;

  const addKeyPoint = () => {
    setFormData(prev => ({
      ...prev,
      keyPoints: [...prev.keyPoints, ''],
    }));
  };

  const updateKeyPoint = (index: number, value: string) => {
    const newPoints = [...formData.keyPoints];
    newPoints[index] = value;
    setFormData(prev => ({ ...prev, keyPoints: newPoints }));
  };

  const removeKeyPoint = (index: number) => {
    if (formData.keyPoints.length > 1) {
      setFormData(prev => ({
        ...prev,
        keyPoints: prev.keyPoints.filter((_, i) => i !== index),
      }));
    }
  };

  const generateSlides = async () => {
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
      setStep('preview');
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
    } finally {
      setIsGenerating(false);
    }
  };

  const refineSlides = async () => {
    if (!refinementPrompt.trim()) {
      setError({
        message: 'Please describe how you want to refine the presentation.',
        code: 'MISSING_PROMPT',
        isRetryable: false,
      });
      return;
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
        (partialContent) => {
          setGeneratedSlides(partialContent);
          setProgressMessage('Applying refinements...');
        }
      );

      setGeneratedSlides(content);
      setRefinementHistory(prev => [...prev, { prompt: refinementPrompt, timestamp: new Date() }]);
      setRefinementPrompt('');
      setProgressMessage('');
      setStep('preview');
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
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadMarkdown = () => {
    const blob = new Blob([generatedSlides], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.topic.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_presentation.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-purple-950/95 via-indigo-900/95 to-violet-950/95 backdrop-blur-sm overflow-auto">
      <div className="min-h-screen p-4 md:p-8">
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/20 border border-purple-500/30">
              <Sparkles className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-purple-100 font-mono">
                AI Slide Generator
              </h1>
              <p className="text-sm text-purple-300/70 font-mono">
                Create professional presentations with AI
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowExitModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 hover:bg-purple-500/20 transition-all font-mono"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Exit AI Mode</span>
          </button>
        </header>

        {step === 'api-keys' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-purple-900/30 border-2 border-purple-500/30 rounded-xl p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <Key className="w-6 h-6 text-purple-400" />
                <h2 className="text-2xl font-bold text-purple-100 font-mono">API Configuration</h2>
              </div>

              {initialContent && (
                <div className="mb-6 p-4 bg-blue-900/30 border-2 border-blue-500/50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-blue-200 font-bold font-mono text-sm mb-1">
                        Refine Your Presentation
                      </p>
                      <p className="text-blue-200/80 font-mono text-xs">
                        You're about to refine an existing presentation. Enter your API key to continue.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4 mb-6">
                <p className="text-purple-200/80 font-mono text-sm">
                  To {initialContent ? 'refine your presentation' : 'generate slides'} with AI, you need an OpenAI API key.
                </p>
                
                <div className="bg-purple-950/40 border-2 border-purple-500/20 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      <Key className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="flex-1 space-y-2 text-xs font-mono text-purple-300/80">
                      <p className="font-bold text-purple-200">🔒 API Key Usage & Privacy Notice</p>
                      <p>• Your OpenAI API key is <span className="text-purple-100 font-bold">used solely to connect directly with OpenAI's servers</span> to generate your slides.</p>
                      <p>• This application does <span className="text-purple-100 font-bold">not store or transmit</span> your API key to any server other than OpenAI for request processing.</p>
                      <p>• By default, your API key is cleared from memory when you refresh or close the page.</p>
                      <p>• You may optionally save your API key to your browser's local storage for convenience; in this case, it remains only on your device and is not shared elsewhere.</p>
                    </div>
                  </div>
                </div>

                {isKeyStored && (
                  <div className="bg-amber-950/30 border-2 border-amber-500/30 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <div className="flex-1 text-xs font-mono text-amber-200/80">
                        <p className="font-bold text-amber-200 mb-1">Local Storage Notice</p>
                        <p>Your key is stored in your browser's local storage for convenience. While this keeps your key on your device, anyone with physical access to this computer could potentially retrieve it. Only use this option on trusted, personal devices.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                    OPENAI API KEY
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => updateApiKey(e.target.value)}
                      placeholder="Enter your OpenAI API key..."
                      className="flex-1 px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400 transition-colors"
                    />
                    {!isKeyStored ? (
                      <button
                        onClick={saveKeyToLocalStorage}
                        disabled={!apiKey.trim()}
                        className={`px-4 py-3 rounded-lg font-mono font-bold transition-all flex items-center gap-2 ${
                          apiKey.trim()
                            ? 'bg-purple-600 hover:bg-purple-700 text-white'
                            : 'bg-purple-500/20 text-purple-400/50 cursor-not-allowed'
                        }`}
                        title="Save key to local storage"
                      >
                        <Save className="w-4 h-4" />
                        <span className="hidden sm:inline">Save</span>
                      </button>
                    ) : (
                      <button
                        onClick={clearStoredKey}
                        className="px-4 py-3 rounded-lg font-mono font-bold transition-all flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white"
                        title="Clear stored key"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Clear</span>
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex items-start justify-between gap-4">
                    <p className="text-xs text-purple-300/60 font-mono">
                      Get your API key from: https://platform.openai.com/api-keys
                    </p>
                    {isKeyStored && (
                      <p className="text-xs text-green-400/80 font-mono font-bold whitespace-nowrap flex items-center gap-1">
                        <span className="inline-block w-2 h-2 rounded-full bg-green-400"></span>
                        Saved
                      </p>
                    )}
                  </div>
                </div>

                {allowModelSelection && (
                  <div>
                    <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                      SELECT MODEL
                    </label>
                    <div className="relative">
                      <select
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value)}
                        disabled={!hasApiKey || isLoadingModels}
                        className={`w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 font-mono focus:outline-none focus:border-purple-400 transition-colors ${
                          (!hasApiKey || isLoadingModels) ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        {isLoadingModels && (
                          <option value="">Loading models...</option>
                        )}
                        {!hasApiKey && !isLoadingModels && (
                          <option value="">Enter API key first</option>
                        )}
                        {hasApiKey && !isLoadingModels && availableModels.length === 0 && (
                          AI_MODELS.openai.map((model) => (
                            <option key={model.id} value={model.id}>
                              {model.name} - {model.description}
                            </option>
                          ))
                        )}
                        {hasApiKey && !isLoadingModels && availableModels.length > 0 && (
                          availableModels.map((model) => (
                            <option key={model.id} value={model.id}>
                              {model.id}
                            </option>
                          ))
                        )}
                      </select>
                      {isLoadingModels && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                        </div>
                      )}
                    </div>
                    {modelsFetchError && (
                      <p className="mt-2 text-xs text-yellow-300/80 font-mono">
                        ⚠️ Could not fetch models: {modelsFetchError}. Using fallback list.
                      </p>
                    )}
                    {!hasApiKey && (
                      <p className="mt-2 text-xs text-purple-300/60 font-mono">
                        Model selection will be enabled after entering your API key
                      </p>
                    )}
                    {hasApiKey && availableModels.length > 0 && (
                      <p className="mt-2 text-xs text-purple-300/60 font-mono">
                        Showing {availableModels.length} available model{availableModels.length !== 1 ? 's' : ''} for your API key
                      </p>
                    )}
                  </div>
                )}

                <button
                  onClick={() => setStep(initialContent ? 'refine' : 'generate')}
                  disabled={!hasApiKey}
                  className={`w-full py-4 rounded-lg font-mono font-bold transition-all ${
                    hasApiKey
                      ? 'bg-purple-500 hover:bg-purple-600 text-white'
                      : 'bg-purple-500/20 text-purple-400/50 cursor-not-allowed'
                  }`}
                >
                  {initialContent ? 'Continue to Refinement' : 'Continue to Generation'}
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'generate' && (
          <div className="max-w-4xl mx-auto">
            <button
              onClick={() => setStep('api-keys')}
              className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition-colors mb-6 font-mono"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to API Settings
            </button>

            <div className="bg-purple-900/30 border-2 border-purple-500/30 rounded-xl p-6 md:p-8">
              <h2 className="text-2xl font-bold text-purple-100 mb-6 font-mono">Generate Presentation</h2>

              {error && (
                <div className="mb-6 p-4 bg-red-900/30 border-2 border-red-500/50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-red-200 font-medium mb-1">{error.message}</p>
                      {error.suggestedAction && (
                        <p className="text-red-300/80 text-sm">💡 {error.suggestedAction}</p>
                      )}
                      {error.isRetryable && (
                        <button
                          onClick={() => {
                            setError(null);
                            generateSlides();
                          }}
                          className="mt-3 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-400/50 rounded text-red-200 text-sm font-medium transition-colors"
                        >
                          Try Again
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {progressMessage && (
                <div className="mb-6 p-4 bg-blue-900/30 border-2 border-blue-500/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
                    <p className="text-blue-200 font-medium">{progressMessage}</p>
                  </div>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                    TOPIC / TITLE
                  </label>
                  <textarea
                    rows={6}
                    value={formData.topic}
                    onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
                    placeholder="e.g., Introduction to Machine Learning"
                    className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                    TARGET AUDIENCE
                  </label>
                  <input
                    type="text"
                    value={formData.targetAudience}
                    onChange={(e) => setFormData(prev => ({ ...prev, targetAudience: e.target.value }))}
                    placeholder="e.g., Software engineers, Business executives"
                    className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                      NUMBER OF SLIDES
                    </label>
                    <input
                      type="number"
                      min="3"
                      max="50"
                      value={formData.numberOfSlides}
                      onChange={(e) => setFormData(prev => ({ ...prev, numberOfSlides: parseInt(e.target.value) || 10 }))}
                      className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 font-mono focus:outline-none focus:border-purple-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                      TONE
                    </label>
                    <select
                      value={formData.tone}
                      onChange={(e) => setFormData(prev => ({ ...prev, tone: e.target.value as any }))}
                      className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 font-mono focus:outline-none focus:border-purple-400"
                    >
                      <option value="professional">Professional</option>
                      <option value="casual">Casual</option>
                      <option value="academic">Academic</option>
                      <option value="creative">Creative</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                    KEY POINTS TO COVER
                  </label>
                  <div className="space-y-3">
                    {formData.keyPoints.map((point, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={point}
                          onChange={(e) => updateKeyPoint(index, e.target.value)}
                          placeholder={`Key point ${index + 1}...`}
                          className="flex-1 px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400"
                        />
                        {formData.keyPoints.length > 1 && (
                          <button
                            onClick={() => removeKeyPoint(index)}
                            className="px-4 py-3 bg-purple-500/20 border-2 border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/30 transition-all"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={addKeyPoint}
                    className="mt-3 px-4 py-2 bg-purple-500/20 border-2 border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/30 transition-all font-mono text-sm"
                  >
                    + Add Key Point
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="includeExamples"
                    checked={formData.includeExamples}
                    onChange={(e) => setFormData(prev => ({ ...prev, includeExamples: e.target.checked }))}
                    className="w-5 h-5"
                  />
                  <label htmlFor="includeExamples" className="text-purple-200 font-mono text-sm">
                    Include examples and case studies
                  </label>
                </div>

                <button
                  onClick={generateSlides}
                  disabled={isGenerating || !formData.topic || !formData.targetAudience}
                  className={`w-full py-4 rounded-lg font-mono font-bold transition-all ${
                    isGenerating || !formData.topic || !formData.targetAudience
                      ? 'bg-purple-500/20 text-purple-400/50 cursor-not-allowed'
                      : 'bg-purple-500 hover:bg-purple-600 text-white'
                  }`}
                >
                  {isGenerating ? 'Generating Slides...' : 'Generate Presentation'}
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => setStep('generate')}
                className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition-colors font-mono"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Edit
              </button>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep('refine')}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 rounded-lg text-white transition-all font-mono font-bold shadow-lg hover:shadow-purple-500/50"
                >
                  <Wand2 className="w-4 h-4" />
                  Refine with AI
                </button>
                <button
                  onClick={downloadMarkdown}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 border-2 border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/30 transition-all font-mono"
                >
                  <Download className="w-4 h-4" />
                  Download MD
                </button>
                <button
                  onClick={() => onPreview(generatedSlides)}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 rounded-lg text-white transition-all font-mono font-bold"
                >
                  <Eye className="w-4 h-4" />
                  Preview in Viewer
                </button>
              </div>
            </div>

            <div className="bg-purple-900/30 border-2 border-purple-500/30 rounded-xl p-6 md:p-8">
              <h2 className="text-2xl font-bold text-purple-100 mb-4 font-mono">Generated Presentation</h2>
              <div className="bg-purple-950/50 rounded-lg p-6 border-2 border-purple-500/20">
                <pre className="text-purple-100 font-mono text-sm whitespace-pre-wrap overflow-x-auto">
                  {generatedSlides}
                </pre>
              </div>

              {refinementHistory.length > 0 && (
                <div className="mt-6 pt-6 border-t-2 border-purple-500/20">
                  <h3 className="text-lg font-bold text-purple-200 mb-3 font-mono">Refinement History</h3>
                  <div className="space-y-2">
                    {refinementHistory.map((item, idx) => (
                      <div key={idx} className="bg-purple-950/30 rounded-lg p-3 border border-purple-500/20">
                        <p className="text-purple-100 font-mono text-sm">{item.prompt}</p>
                        <p className="text-purple-400/60 font-mono text-xs mt-1">
                          {item.timestamp.toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 'refine' && (
          <div className="max-w-4xl mx-auto">
            <button
              onClick={() => setStep('preview')}
              className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition-colors mb-6 font-mono"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Preview
            </button>

            <div className="bg-purple-900/30 border-2 border-purple-500/30 rounded-xl p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <Wand2 className="w-6 h-6 text-purple-400" />
                <h2 className="text-2xl font-bold text-purple-100 font-mono">Refine Your Presentation</h2>
              </div>

              <p className="text-purple-200/80 mb-6 font-mono text-sm">
                Describe how you'd like to improve or modify your presentation. The AI will update the slides while maintaining the overall structure.
              </p>

              {error && (
                <div className="mb-6 p-4 bg-red-900/30 border-2 border-red-500/50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-red-200 font-medium mb-1">{error.message}</p>
                      {error.suggestedAction && (
                        <p className="text-red-300/80 text-sm">💡 {error.suggestedAction}</p>
                      )}
                      {error.isRetryable && (
                        <button
                          onClick={() => {
                            setError(null);
                            refineSlides();
                          }}
                          className="mt-3 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-400/50 rounded text-red-200 text-sm font-medium transition-colors"
                        >
                          Try Again
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {progressMessage && (
                <div className="mb-6 p-4 bg-blue-900/30 border-2 border-blue-500/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
                    <p className="text-blue-200 font-medium">{progressMessage}</p>
                  </div>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                    REFINEMENT INSTRUCTIONS
                  </label>
                  <textarea
                    value={refinementPrompt}
                    onChange={(e) => setRefinementPrompt(e.target.value)}
                    placeholder="e.g., Add more technical details to slides 3-5, Make the tone more conversational, Include statistics and data points, Simplify the conclusion..."
                    rows={6}
                    className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400 resize-none"
                  />
                  <p className="mt-2 text-xs text-purple-300/60 font-mono">
                    Be specific about what you want to change. The AI will intelligently update your slides based on your instructions.
                  </p>
                </div>

                <div className="bg-violet-950/30 border-2 border-violet-500/30 rounded-lg p-4">
                  <p className="font-bold text-violet-300 mb-2 font-mono text-sm">EXAMPLE REFINEMENTS:</p>
                  <div className="space-y-2 text-violet-200/70 font-mono text-xs">
                    <button
                      onClick={() => setRefinementPrompt('Add more specific examples and case studies to each slide')}
                      className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
                    >
                      → Add more specific examples and case studies to each slide
                    </button>
                    <button
                      onClick={() => setRefinementPrompt('Make the content more technical with code snippets where relevant')}
                      className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
                    >
                      → Make the content more technical with code snippets
                    </button>
                    <button
                      onClick={() => setRefinementPrompt('Simplify the language for a non-technical audience')}
                      className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
                    >
                      → Simplify the language for a non-technical audience
                    </button>
                    <button
                      onClick={() => setRefinementPrompt('Add statistics, data points, and research findings')}
                      className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
                    >
                      → Add statistics, data points, and research findings
                    </button>
                    <button
                      onClick={() => setRefinementPrompt('Make the tone more inspiring and motivational')}
                      className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
                    >
                      → Make the tone more inspiring and motivational
                    </button>
                  </div>
                </div>

                {refinementHistory.length > 0 && (
                  <div className="bg-purple-950/30 border-2 border-purple-500/20 rounded-lg p-4">
                    <p className="font-bold text-purple-300 mb-2 font-mono text-sm">PREVIOUS REFINEMENTS:</p>
                    <div className="space-y-2">
                      {refinementHistory.map((item, idx) => (
                        <div key={idx} className="text-purple-200/70 font-mono text-xs px-3 py-2 rounded bg-purple-900/20">
                          {idx + 1}. {item.prompt}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={refineSlides}
                  disabled={isGenerating || !refinementPrompt.trim()}
                  className={`w-full py-4 rounded-lg font-mono font-bold transition-all ${
                    isGenerating || !refinementPrompt.trim()
                      ? 'bg-purple-500/20 text-purple-400/50 cursor-not-allowed'
                      : 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg hover:shadow-purple-500/50'
                  }`}
                >
                  {isGenerating ? 'Refining Slides...' : 'Apply Refinement'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Exit Confirmation Modal */}
      {showExitModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-gradient-to-br from-purple-900 via-indigo-900 to-violet-900 border-2 border-purple-400/50 rounded-2xl shadow-2xl max-w-lg w-full p-8 animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="flex items-start gap-4 mb-6">
              <div className="flex-shrink-0 p-3 rounded-full bg-amber-500/20 border-2 border-amber-400/50">
                <AlertCircle className="w-6 h-6 text-amber-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-white font-mono mb-2">
                  Exit AI Mode?
                </h3>
                <p className="text-purple-200/80 font-mono text-sm">
                  Please read before continuing
                </p>
              </div>
            </div>

            {/* Warning Content */}
            <div className="bg-purple-950/60 border-2 border-purple-500/30 rounded-xl p-6 mb-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <p className="text-purple-100 font-bold font-mono text-sm mb-2">
                      Your presentation is not saved
                    </p>
                    <p className="text-purple-200/70 font-mono text-xs leading-relaxed">
                      In this version, presentations are not automatically saved to the system. 
                      Once you exit, your AI-generated content will be lost.
                    </p>
                  </div>
                </div>

                <div className="border-t-2 border-purple-500/20 pt-4">
                  <p className="text-purple-100 font-bold font-mono text-sm mb-3">
                    📋 Before exiting, please:
                  </p>
                  <div className="space-y-2 text-purple-200/80 font-mono text-xs ml-4">
                    <div className="flex items-start gap-2">
                      <span className="text-purple-400 font-bold">1.</span>
                      <p>Click <span className="px-2 py-0.5 bg-purple-500/30 rounded font-bold text-purple-100">Download MD</span> to save your presentation as a Markdown file</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-purple-400 font-bold">2.</span>
                      <p>Or copy the content from the preview panel to save it manually</p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-950/40 border border-blue-400/30 rounded-lg p-3">
                  <p className="text-blue-200 font-mono text-xs">
                    <span className="font-bold">💡 Pro Tip:</span> You can always reload your downloaded Markdown file back into MarkView later!
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowExitModal(false)}
                className="flex-1 px-6 py-3 bg-purple-500/20 hover:bg-purple-500/30 border-2 border-purple-400/50 rounded-lg text-purple-100 font-mono font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowExitModal(false);
                  onClose();
                }}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg text-white font-mono font-bold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-red-500/50"
              >
                Exit Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
