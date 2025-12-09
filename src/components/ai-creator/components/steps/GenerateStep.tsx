import { ArrowLeft, X } from 'lucide-react';
import { PresentationRequest } from '../../../../types/ai';
import { AIError } from '../../../../utils/openaiClient';
import { ErrorDisplay } from '../ErrorDisplay';
import { ProgressDisplay } from '../ProgressDisplay';

interface GenerateStepProps {
  formData: PresentationRequest;
  isGenerating: boolean;
  error: AIError | null;
  progressMessage: string;
  onFormDataChange: (data: PresentationRequest) => void;
  onAddKeyPoint: () => void;
  onUpdateKeyPoint: (index: number, value: string) => void;
  onRemoveKeyPoint: (index: number) => void;
  onGenerate: () => void;
  onBack: () => void;
  onClearError: () => void;
}

export const GenerateStep = ({
  formData,
  isGenerating,
  error,
  progressMessage,
  onFormDataChange,
  onAddKeyPoint,
  onUpdateKeyPoint,
  onRemoveKeyPoint,
  onGenerate,
  onBack,
  onClearError,
}: GenerateStepProps) => {
  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition-colors mb-6 font-mono"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to API Settings
      </button>

      <div className="bg-purple-900/30 border-2 border-purple-500/30 rounded-xl p-6 md:p-8">
        <h2 className="text-2xl font-bold text-purple-100 mb-6 font-mono">Generate Presentation</h2>

        {error && (
          <ErrorDisplay
            error={error}
            onRetry={() => {
              onClearError();
              onGenerate();
            }}
          />
        )}

        {progressMessage && <ProgressDisplay message={progressMessage} />}

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
              TOPIC / TITLE
            </label>
            <textarea
              rows={6}
              value={formData.topic}
              onChange={(e) => onFormDataChange({ ...formData, topic: e.target.value })}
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
              onChange={(e) => onFormDataChange({ ...formData, targetAudience: e.target.value })}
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
                onChange={(e) => onFormDataChange({ ...formData, numberOfSlides: parseInt(e.target.value) || 10 })}
                className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 font-mono focus:outline-none focus:border-purple-400"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                TONE
              </label>
              <select
                value={formData.tone}
                onChange={(e) => onFormDataChange({ ...formData, tone: e.target.value as any })}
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
                    onChange={(e) => onUpdateKeyPoint(index, e.target.value)}
                    placeholder={`Key point ${index + 1}...`}
                    className="flex-1 px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400"
                  />
                  {formData.keyPoints.length > 1 && (
                    <button
                      onClick={() => onRemoveKeyPoint(index)}
                      className="px-4 py-3 bg-purple-500/20 border-2 border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/30 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={onAddKeyPoint}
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
              onChange={(e) => onFormDataChange({ ...formData, includeExamples: e.target.checked })}
              className="w-5 h-5"
            />
            <label htmlFor="includeExamples" className="text-purple-200 font-mono text-sm">
              Include examples and case studies
            </label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="includeSpeakerNotes"
              checked={formData.includeSpeakerNotes}
              onChange={(e) => onFormDataChange({ ...formData, includeSpeakerNotes: e.target.checked })}
              className="w-5 h-5"
            />
            <label htmlFor="includeSpeakerNotes" className="text-purple-200 font-mono text-sm">
              Include speaker notes
            </label>
          </div>

          <button
            onClick={onGenerate}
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
  );
};

