import { Loader2 } from 'lucide-react';

interface ProgressDisplayProps {
  message: string;
}

export const ProgressDisplay = ({ message }: ProgressDisplayProps) => {
  return (
    <div className="mb-6 p-4 bg-blue-900/30 border-2 border-blue-500/50 rounded-lg">
      <div className="flex items-center gap-3">
        <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
        <p className="text-blue-200 font-medium">{message}</p>
      </div>
    </div>
  );
};

