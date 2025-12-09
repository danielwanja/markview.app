import { AlertCircle } from 'lucide-react';

interface ExitModalProps {
  onCancel: () => void;
  onConfirm: () => void;
}

export const ExitModal = ({ onCancel, onConfirm }: ExitModalProps) => {
  return (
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
            onClick={onCancel}
            className="flex-1 px-6 py-3 bg-purple-500/20 hover:bg-purple-500/30 border-2 border-purple-400/50 rounded-lg text-purple-100 font-mono font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg text-white font-mono font-bold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-red-500/50"
          >
            Exit Anyway
          </button>
        </div>
      </div>
    </div>
  );
};

