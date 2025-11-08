import { ArrowLeft, Wand2 } from 'lucide-react';
import { AIError } from '../../../../utils/openaiClient';
import { ErrorDisplay } from '../ErrorDisplay';
import { ProgressDisplay } from '../ProgressDisplay';

interface RefineStepProps {
  refinementPrompt: string;
  refinementHistory: Array<{prompt: string; timestamp: Date}>;
  includeSpeakerNotes: boolean;
  isGenerating: boolean;
  error: AIError | null;
  progressMessage: string;
  onPromptChange: (prompt: string) => void;
  onSpeakerNotesChange: (include: boolean) => void;
  onRefine: () => void;
  onBack: () => void;
  onClearError: () => void;
}

export const RefineStep = ({
  refinementPrompt,
  refinementHistory,
  includeSpeakerNotes,
  isGenerating,
  error,
  progressMessage,
  onPromptChange,
  onSpeakerNotesChange,
  onRefine,
  onBack,
  onClearError,
}: RefineStepProps) => {
  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={onBack}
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
          <ErrorDisplay
            error={error}
            onRetry={() => {
              onClearError();
              onRefine();
            }}
          />
        )}

        {progressMessage && <ProgressDisplay message={progressMessage} />}

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
              REFINEMENT INSTRUCTIONS
            </label>
            <textarea
              value={refinementPrompt}
              onChange={(e) => onPromptChange(e.target.value)}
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
                onClick={() => onPromptChange('Add more specific examples and case studies to each slide')}
                className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
              >
                → Add more specific examples and case studies to each slide
              </button>
              <button
                onClick={() => onPromptChange('Make the content more technical with code snippets where relevant')}
                className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
              >
                → Make the content more technical with code snippets
              </button>
              <button
                onClick={() => onPromptChange('Simplify the language for a non-technical audience')}
                className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
              >
                → Simplify the language for a non-technical audience
              </button>
              <button
                onClick={() => onPromptChange('Add statistics, data points, and research findings')}
                className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
              >
                → Add statistics, data points, and research findings
              </button>
              <button
                onClick={() => onPromptChange('Make the tone more inspiring and motivational')}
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

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="includeSpeakerNotesRefine"
              checked={includeSpeakerNotes}
              onChange={(e) => onSpeakerNotesChange(e.target.checked)}
              className="w-5 h-5"
            />
            <label htmlFor="includeSpeakerNotesRefine" className="text-purple-200 font-mono text-sm">
              Include speaker notes
            </label>
          </div>

          <button
            onClick={onRefine}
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
  );
};

