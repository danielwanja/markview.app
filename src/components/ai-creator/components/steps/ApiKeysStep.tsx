import { Key, Sparkles, AlertCircle, Loader2, Save, Trash2 } from 'lucide-react';
import { AI_MODELS } from '../../../../types/ai';
import { OpenAIModel, allowModelSelection } from '../../../../utils/openaiClient';

interface ApiKeysStepProps {
  initialContent?: string;
  apiKey: string;
  isKeyStored: boolean;
  hasApiKey: boolean;
  selectedModel: string;
  availableModels: OpenAIModel[];
  isLoadingModels: boolean;
  modelsFetchError: string | null;
  onApiKeyChange: (key: string) => void;
  onSaveKey: () => void;
  onClearKey: () => void;
  onModelChange: (model: string) => void;
  onContinue: () => void;
}

export const ApiKeysStep = ({
  initialContent,
  apiKey,
  isKeyStored,
  hasApiKey,
  selectedModel,
  availableModels,
  isLoadingModels,
  modelsFetchError,
  onApiKeyChange,
  onSaveKey,
  onClearKey,
  onModelChange,
  onContinue,
}: ApiKeysStepProps) => {
  return (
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
                onChange={(e) => onApiKeyChange(e.target.value)}
                placeholder="Enter your OpenAI API key..."
                className="flex-1 px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400 transition-colors"
              />
              {!isKeyStored ? (
                <button
                  onClick={onSaveKey}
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
                  onClick={onClearKey}
                  className="px-4 py-3 rounded-lg font-mono font-bold transition-all flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white"
                  title="Clear stored key"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              )}
            </div>
            <div className="mt-2 flex items-start justify-between gap-4">
              <a 
                href="https://platform.openai.com/api-keys" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 font-mono underline transition-colors"
              >
                🔑 Get your API key from OpenAI →
              </a>
              {isKeyStored && (
                <p className="text-xs text-green-400/80 font-mono font-bold whitespace-nowrap flex items-center gap-1">
                  <span className="inline-block w-2 h-2 rounded-full bg-green-400"></span>
                  Saved
                </p>
              )}
            </div>
          </div>

          {!hasApiKey && (
            <div className="bg-blue-950/40 border-2 border-blue-500/30 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1 space-y-3 text-xs font-mono text-blue-200/90">
                  <p className="font-bold text-blue-100 text-sm">🪜 Step-by-Step: Get an OpenAI API Key</p>
                  
                  <div className="space-y-2">
                    <div>
                      <p className="font-semibold text-blue-100">1. Sign in to your OpenAI account</p>
                      <ul className="ml-4 mt-1 space-y-1 list-disc list-inside">
                        <li>If you already use <span className="font-semibold">ChatGPT</span>, go to <a href="https://chatgpt.com" target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:text-blue-200 underline">chatgpt.com</a> and sign in with your existing account.</li>
                        <li>If not, you'll need to create an account first at <a href="https://chatgpt.com" target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:text-blue-200 underline">chatgpt.com</a> using an email address or Google/Microsoft login.</li>
                      </ul>
                    </div>
                    
                    <div>
                      <p className="font-semibold text-blue-100">2. Access the API dashboard</p>
                      <p className="ml-4 mt-1">Once signed in, go directly to the API keys page:</p>
                      <p className="ml-4 mt-1">👉 <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:text-blue-200 underline">https://platform.openai.com/api-keys</a></p>
                    </div>
                    
                    <div>
                      <p className="font-semibold text-blue-100">3. Create a new API key</p>
                      <ul className="ml-4 mt-1 space-y-1 list-disc list-inside">
                        <li>Click <span className="font-semibold">"+ Create new secret key."</span></li>
                        <li>Give it a short name (optional) and copy the key immediately — <span className="font-semibold">you won't be able to see it again</span> later for security reasons.</li>
                      </ul>
                    </div>
                    
                    <div>
                      <p className="font-semibold text-blue-100">4. Use it in this app</p>
                      <p className="ml-4 mt-1">The key will look like: <code className="text-blue-300">sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx</code></p>
                      <p className="ml-4 mt-1">Paste it in the field above to get started.</p>
                    </div>
                  </div>
                  
                  <div className="pt-2 border-t border-blue-500/30 space-y-1.5">
                    <p className="font-semibold text-blue-100">💡 Notes</p>
                    <ul className="space-y-1 list-disc list-inside">
                      <li><span className="font-semibold">Billing:</span> If you're new, you may get <span className="font-semibold">free trial credits</span>. Otherwise, you'll need to add a payment method to continue using the API.</li>
                      <li><span className="font-semibold">ChatGPT Plus ≠ API access:</span> Paying for ChatGPT Plus <span className="font-semibold">does not</span> include API usage — it's billed separately on the OpenAI platform.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {allowModelSelection && (
            <div>
              <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                SELECT MODEL
              </label>
              <div className="relative">
                <select
                  value={selectedModel}
                  onChange={(e) => onModelChange(e.target.value)}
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
            onClick={onContinue}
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
  );
};

