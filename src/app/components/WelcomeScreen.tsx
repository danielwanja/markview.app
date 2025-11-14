import { FileText, Sparkles } from 'lucide-react';
import { ThemeStyles } from '../constants/themes';

interface WelcomeScreenProps {
  isMobile: boolean;
  isLoading: boolean;
  error: string;
  themeStyles: ThemeStyles;
  onAIModeOpen: () => void;
  onFileSelect: (file: File) => void;
}

export const WelcomeScreen = ({
  isMobile,
  isLoading,
  error,
  themeStyles,
  onAIModeOpen,
  onFileSelect,
}: WelcomeScreenProps) => {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen px-4">
      {/* Create with AI button - Top Right Corner */}
      <button
        onClick={onAIModeOpen}
        className="absolute top-6 right-6 flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-mono text-sm font-bold transition-all shadow-lg hover:shadow-purple-500/50"
      >
        <Sparkles className="w-4 h-4" />
        Create with AI
      </button>

      <FileText className={`w-20 h-20 mb-6 ${themeStyles.accent}`} />
      <h1 className={`text-4xl font-mono mb-2 ${themeStyles.title}`}>
        MARKVIEW.APP
      </h1>
      <div className={`text-xs font-mono mb-6 ${themeStyles.textSecondary} opacity-50`}>
        v1.0.4
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center">
          <div className={`animate-spin rounded-full h-12 w-12 border-4 mb-4 ${themeStyles.loadingBorder}`}></div>
          <p className={`text-lg font-mono text-center max-w-md ${themeStyles.accent}/70`}>
            Loading markdown file...
          </p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center max-w-2xl">
          <div className={`mb-6 px-6 py-4 rounded-lg border-2 ${themeStyles.errorBg}`}>
            <p className="text-lg font-mono font-bold mb-2">Error Loading Markdown</p>
            <p className="font-mono text-sm break-words">{error}</p>
          </div>
          <p className={`text-sm font-mono text-center mb-4 ${themeStyles.accent}/70`}>
            You can still drop a markdown file, folder, or ZIP to view it locally
          </p>
        </div>
      ) : (
        <>
          <p className={`text-lg font-mono text-center max-w-md px-4 ${themeStyles.accent}/70`}>
            {isMobile ? 'Upload a markdown file or use the URL method below' : 'Drop a markdown file, folder, or ZIP archive to begin'}
          </p>

          {isMobile && (
            <div className="mt-6">
              <label className={`px-6 py-3 rounded-lg border-2 ${themeStyles.border} ${themeStyles.accent} cursor-pointer hover:opacity-80 transition-opacity font-mono text-sm font-bold`}>
                <input
                  type="file"
                  accept=".md,.markdown,.zip"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      onFileSelect(file);
                    }
                  }}
                />
                Choose File
              </label>
            </div>
          )}

          {isMobile ? (
            <div className={`mt-8 text-sm font-mono space-y-2 px-4 ${themeStyles.textSecondary}`}>
              <p className={`font-bold ${themeStyles.title}`}>Touch Gestures:</p>
              <p>Swipe Left/Right : Navigate pages</p>
              <p>Swipe Up/Down : Scroll content</p>
              <p>Bottom Toolbar : Quick navigation</p>
              <p>Menu (☰) : Settings & options</p>
              <p>Grid Icon : View all pages</p>
            </div>
          ) : (
            <div className={`mt-8 text-sm font-mono space-y-1 ${themeStyles.textSecondary}`}>
              <p>← → Space : Navigate pages</p>
              <p>Home : First page | End : Last page</p>
              <p>Esc : Grid view</p>
              <p>↑ ↓ : Scroll content</p>
              <p>PgUp/PgDn : Scroll faster</p>
              <p>T : Toggle theme</p>
              <p>W : Wrap code</p>
              <p>M : Cycle margins (Off / 120ch / 90ch / 75ch / 60ch)</p>
              <p>F : Fullscreen mode</p>
              <p>P : Generate PDF</p>
              <p>H : Open help documentation</p>
              <p>R : Refine with AI</p>
              <p>Ctrl+C : Reset application</p>
            </div>
          )}

          <div className={`mt-8 px-6 py-4 rounded-lg border max-w-4xl mx-4 ${themeStyles.infoBg}`}>
            <p className="font-mono text-sm font-bold mb-2">Load from URL:</p>
            <p className="font-mono text-xs break-all">
              {window.location.origin}/@/&lt;file-url&gt;
            </p>
            <p className="font-mono text-xs mt-2 opacity-70">
              Supports: .md files or .zip archives
            </p>
            <p className="font-mono text-xs mt-1">
              Example: <a
                href="https://markview.app/@/https://n-so.com/assets/markview/user-guide.zip"
                className={`${themeStyles.accent} hover:opacity-80 underline transition-opacity break-all`}
              >
                https://markview.app/@/https://n-so.com/assets/markview/user-guide.zip
              </a>
            </p>
            <p className="font-mono text-xs mt-3">
             ✨ AI Creator Guide: <a
                href="https://markview.app/@/https://markview.app/ai-creator-user-guide.zip"
                className={`${themeStyles.accent} hover:opacity-80 underline transition-opacity break-all`}
              >
                https://markview.app/@/https://markview.app/ai-creator-user-guide.zip
              </a>
            </p>
          </div>

          <footer className={`mt-12 mb-6 text-center font-mono text-xs ${themeStyles.textSecondary}`}>
            by <a
              href="https://n-so.com/"
              className={`${themeStyles.accent} hover:opacity-80 underline transition-opacity`}
            >
              Nouvelles Solutions, Inc.
            </a>
          </footer>
        </>
      )}
    </div>
  );
};

