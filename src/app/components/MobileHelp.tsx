import { X } from 'lucide-react';
import { ThemeStyles } from '../constants/themes';

interface MobileHelpProps {
  themeStyles: ThemeStyles;
  onClose: () => void;
}

export const MobileHelp = ({ themeStyles, onClose }: MobileHelpProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={`relative w-full max-w-lg rounded-2xl ${themeStyles.bg} border ${themeStyles.border} p-6 max-h-[80vh] overflow-y-auto`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-xl font-mono font-bold ${themeStyles.title}`}>Touch Gestures</h2>
          <button
            onClick={onClose}
            className={`p-2 rounded ${themeStyles.accent} hover:opacity-80`}
            aria-label="Close help"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className={`space-y-4 font-mono text-sm ${themeStyles.textSecondary}`}>
          <div>
            <p className={`font-bold mb-1 ${themeStyles.title}`}>Swipe Left/Right</p>
            <p>Navigate to next/previous page</p>
          </div>
          <div>
            <p className={`font-bold mb-1 ${themeStyles.title}`}>Swipe Up/Down</p>
            <p>Scroll content up/down</p>
          </div>
          <div>
            <p className={`font-bold mb-1 ${themeStyles.title}`}>Bottom Toolbar</p>
            <p>Quick access to navigation and grid view</p>
          </div>
          <div>
            <p className={`font-bold mb-1 ${themeStyles.title}`}>Menu Button (Top Left)</p>
            <p>Access theme, margins, fullscreen, and reset</p>
          </div>
          <div>
            <p className={`font-bold mb-1 ${themeStyles.title}`}>Grid View</p>
            <p>Tap grid icon to see all pages at once</p>
          </div>
        </div>
      </div>
    </div>
  );
};

