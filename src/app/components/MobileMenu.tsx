import { X, Maximize, HelpCircle, RotateCcw, FileDown } from 'lucide-react';
import { ThemeStyles } from '../constants/themes';
import { MARGIN_PRESETS } from '../constants/margins';

interface MobileMenuProps {
  themeStyles: ThemeStyles;
  codeWrap: boolean;
  marginIndex: number;
  onClose: () => void;
  onThemeToggle: () => void;
  onCodeWrapToggle: () => void;
  onMarginCycle: () => void;
  onFullscreen: () => void;
  onHelp: () => void;
  onPDFExport: () => void;
  onReset: () => void;
}

export const MobileMenu = ({
  themeStyles,
  codeWrap,
  marginIndex,
  onClose,
  onThemeToggle,
  onCodeWrapToggle,
  onMarginCycle,
  onFullscreen,
  onHelp,
  onPDFExport,
  onReset,
}: MobileMenuProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={`relative w-full md:w-96 rounded-t-2xl md:rounded-2xl ${themeStyles.bg} border-t md:border ${themeStyles.border} p-6 max-h-[80vh] overflow-y-auto`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-xl font-mono font-bold ${themeStyles.title}`}>Settings</h2>
          <button
            onClick={onClose}
            className={`p-2 rounded ${themeStyles.accent} hover:opacity-80`}
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => {
              onThemeToggle();
              onClose();
            }}
            className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeStyles.border} hover:opacity-80 transition-opacity`}
          >
            <span className={`font-mono ${themeStyles.title}`}>Theme</span>
            <span className={`font-mono text-sm ${themeStyles.accent}`}>{themeStyles.name}</span>
          </button>

          <button
            onClick={() => {
              onCodeWrapToggle();
              onClose();
            }}
            className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeStyles.border} hover:opacity-80 transition-opacity`}
          >
            <span className={`font-mono ${themeStyles.title}`}>Wrap Code</span>
            <span className={`font-mono text-sm ${themeStyles.accent}`}>{codeWrap ? 'ON' : 'OFF'}</span>
          </button>

          <button
            onClick={onMarginCycle}
            className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeStyles.border} hover:opacity-80 transition-opacity`}
          >
            <span className={`font-mono ${themeStyles.title}`}>Margins</span>
            <span className={`font-mono text-sm ${themeStyles.accent}`}>{MARGIN_PRESETS[marginIndex].label}</span>
          </button>

          <button
            onClick={() => {
              onFullscreen();
              onClose();
            }}
            className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeStyles.border} hover:opacity-80 transition-opacity`}
          >
            <span className={`font-mono ${themeStyles.title}`}>Fullscreen</span>
            <Maximize className={`w-5 h-5 ${themeStyles.accent}`} />
          </button>

          <button
            onClick={() => {
              onClose();
              onHelp();
            }}
            className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeStyles.border} hover:opacity-80 transition-opacity`}
          >
            <span className={`font-mono ${themeStyles.title}`}>Help</span>
            <HelpCircle className={`w-5 h-5 ${themeStyles.accent}`} />
          </button>

          <button
            onClick={() => {
              onClose();
              onPDFExport();
            }}
            className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeStyles.border} hover:opacity-80 transition-opacity`}
          >
            <span className={`font-mono ${themeStyles.title}`}>Export PDF</span>
            <FileDown className={`w-5 h-5 ${themeStyles.accent}`} />
          </button>

          <button
            onClick={() => {
              onReset();
              onClose();
            }}
            className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeStyles.border} hover:opacity-80 transition-opacity`}
          >
            <span className={`font-mono ${themeStyles.title}`}>Reset</span>
            <RotateCcw className={`w-5 h-5 ${themeStyles.accent}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

