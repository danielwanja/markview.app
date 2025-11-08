import { ArrowLeft, Download, Eye, Wand2 } from 'lucide-react';

interface PreviewStepProps {
  generatedSlides: string;
  refinementHistory: Array<{prompt: string; timestamp: Date}>;
  onBack: () => void;
  onRefine: () => void;
  onDownload: () => void;
  onPreview: () => void;
  onSlidesChange: (slides: string) => void;
}

export const PreviewStep = ({
  generatedSlides,
  refinementHistory,
  onBack,
  onRefine,
  onDownload,
  onPreview,
  onSlidesChange,
}: PreviewStepProps) => {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition-colors font-mono"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Edit
        </button>
        <div className="flex gap-3">
          <button
            onClick={onRefine}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 rounded-lg text-white transition-all font-mono font-bold shadow-lg hover:shadow-purple-500/50"
          >
            <Wand2 className="w-4 h-4" />
            Refine with AI
          </button>
          <button
            onClick={onDownload}
            className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 border-2 border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/30 transition-all font-mono"
          >
            <Download className="w-4 h-4" />
            Download MD
          </button>
          <button
            onClick={onPreview}
            className="flex items-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 rounded-lg text-white transition-all font-mono font-bold"
          >
            <Eye className="w-4 h-4" />
            Preview in Viewer
          </button>
        </div>
      </div>

      <div className="bg-purple-900/30 border-2 border-purple-500/30 rounded-xl p-6 md:p-8">
        <h2 className="text-2xl font-bold text-purple-100 mb-4 font-mono">Generated Presentation</h2>
        <p className="text-purple-300/70 text-sm font-mono mb-4">
          Edit the content below. Your changes will be reflected in the preview.
        </p>
        <div className="bg-purple-950/50 rounded-lg border-2 border-purple-500/20">
          <textarea
            value={generatedSlides}
            onChange={(e) => onSlidesChange(e.target.value)}
            className="w-full min-h-[500px] p-6 bg-transparent text-purple-100 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-purple-400/50 rounded-lg"
            placeholder="Generated slides will appear here..."
            spellCheck={false}
          />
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
  );
};

