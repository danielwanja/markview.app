import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';

// Hooks
import { useApiKeyManagement } from './ai-creator/hooks/useApiKeyManagement';
import { useModelSelection } from './ai-creator/hooks/useModelSelection';
import { useFormData } from './ai-creator/hooks/useFormData';
import { useSlideGeneration } from './ai-creator/hooks/useSlideGeneration';

// Components
import { ApiKeysStep } from './ai-creator/components/steps/ApiKeysStep';
import { GenerateStep } from './ai-creator/components/steps/GenerateStep';
import { PreviewStep } from './ai-creator/components/steps/PreviewStep';
import { RefineStep } from './ai-creator/components/steps/RefineStep';
import { ExitModal } from './ai-creator/components/ExitModal';

// Utils
import { downloadMarkdown } from './ai-creator/utils/download';

// Types
import { AICreatorStep } from './ai-creator/types/step';

interface AICreatorModeProps {
  onClose: () => void;
  onPreview: (markdown: string) => void;
  initialContent?: string;
  initialApiKey?: string;
  onApiKeyChange?: (apiKey: string) => void;
}

export function AICreatorMode({
  onClose,
  onPreview,
  initialContent,
  initialApiKey = '',
  onApiKeyChange
}: AICreatorModeProps) {
  // Determine initial step
  const initialStep: AICreatorStep = initialContent && initialApiKey ? 'refine' : 'api-keys';
  const [step, setStep] = useState<AICreatorStep>(initialStep);
  const [showExitModal, setShowExitModal] = useState(false);

  // Custom hooks
  const {
    apiKey,
    isKeyStored,
    hasApiKey,
    updateApiKey,
    saveKeyToLocalStorage,
    clearStoredKey,
  } = useApiKeyManagement({ initialApiKey, onApiKeyChange });

  const {
    selectedModel,
    availableModels,
    isLoadingModels,
    modelsFetchError,
    setSelectedModel,
  } = useModelSelection(apiKey);

  const {
    formData,
    setFormData,
    addKeyPoint,
    updateKeyPoint,
    removeKeyPoint,
  } = useFormData();

  const {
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
  } = useSlideGeneration({ initialContent });

  // Event handlers
  const handleGenerate = async () => {
    const success = await generateSlides(apiKey, selectedModel, formData);
    if (success) {
      setStep('preview');
    }
  };

  const handleRefine = async () => {
    const success = await refineSlides(apiKey, selectedModel);
    if (success) {
      setStep('preview');
    }
  };

  const handleDownload = () => {
    downloadMarkdown(generatedSlides, formData.topic);
  };

  const handleExit = () => {
    setShowExitModal(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-purple-950/95 via-indigo-900/95 to-violet-950/95 backdrop-blur-sm overflow-auto">
      <div className="min-h-screen p-4 md:p-8">
        {/* Header */}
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

        {/* Steps */}
        {step === 'api-keys' && (
          <ApiKeysStep
            initialContent={initialContent}
            apiKey={apiKey}
            isKeyStored={isKeyStored}
            hasApiKey={hasApiKey}
            selectedModel={selectedModel}
            availableModels={availableModels}
            isLoadingModels={isLoadingModels}
            modelsFetchError={modelsFetchError}
            onApiKeyChange={updateApiKey}
            onSaveKey={saveKeyToLocalStorage}
            onClearKey={clearStoredKey}
            onModelChange={setSelectedModel}
            onContinue={() => setStep(initialContent ? 'refine' : 'generate')}
          />
        )}

        {step === 'generate' && (
          <GenerateStep
            formData={formData}
            isGenerating={isGenerating}
            error={error}
            progressMessage={progressMessage}
            onFormDataChange={setFormData}
            onAddKeyPoint={addKeyPoint}
            onUpdateKeyPoint={updateKeyPoint}
            onRemoveKeyPoint={removeKeyPoint}
            onGenerate={handleGenerate}
            onBack={() => setStep('api-keys')}
            onClearError={() => setError(null)}
          />
        )}

        {step === 'preview' && (
          <PreviewStep
            generatedSlides={generatedSlides}
            refinementHistory={refinementHistory}
            onBack={() => setStep('generate')}
            onRefine={() => setStep('refine')}
            onDownload={handleDownload}
            onPreview={() => onPreview(generatedSlides)}
            onSlidesChange={setGeneratedSlides}
          />
        )}

        {step === 'refine' && (
          <RefineStep
            refinementPrompt={refinementPrompt}
            refinementHistory={refinementHistory}
            includeSpeakerNotes={includeSpeakerNotes}
            isGenerating={isGenerating}
            error={error}
            progressMessage={progressMessage}
            onPromptChange={setRefinementPrompt}
            onSpeakerNotesChange={setIncludeSpeakerNotes}
            onRefine={handleRefine}
            onBack={() => setStep('preview')}
            onClearError={() => setError(null)}
          />
        )}
      </div>

      {/* Exit Confirmation Modal */}
      {showExitModal && (
        <ExitModal
          onCancel={() => setShowExitModal(false)}
          onConfirm={handleExit}
        />
      )}
    </div>
  );
}
