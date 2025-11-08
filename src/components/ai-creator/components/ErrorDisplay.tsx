import { AlertCircle } from 'lucide-react';
import { AIError } from '../../../utils/openaiClient';

interface ErrorDisplayProps {
  error: AIError;
  onRetry?: () => void;
}

export const ErrorDisplay = ({ error, onRetry }: ErrorDisplayProps) => {
  return (
    <div className="mb-6 p-4 bg-red-900/30 border-2 border-red-500/50 rounded-lg">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-red-200 font-medium mb-1">{error.message}</p>
          {error.suggestedAction && (
            <p className="text-red-300/80 text-sm">💡 {error.suggestedAction}</p>
          )}
          {error.isRetryable && onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-400/50 rounded text-red-200 text-sm font-medium transition-colors"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

