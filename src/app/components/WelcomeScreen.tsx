import { FileText, Sparkles, Zap, Eye, Download, Keyboard, ArrowRight } from 'lucide-react';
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
  if (isLoading) {
    return (
      <div className="relative flex flex-col items-center justify-center min-h-screen px-4">
        <div className="flex flex-col items-center">
          <div className={`animate-spin rounded-full h-12 w-12 border-4 mb-4 ${themeStyles.loadingBorder}`}></div>
          <p className={`text-lg font-mono text-center max-w-md ${themeStyles.accent}/70`}>
            Loading markdown file...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative flex flex-col items-center justify-center min-h-screen px-4">
        <FileText className={`w-20 h-20 mb-6 ${themeStyles.accent}`} />
        <h1 className={`text-4xl font-mono mb-2 ${themeStyles.title}`}>
          MARKVIEW.APP
        </h1>
        <div className="flex flex-col items-center max-w-2xl mt-6">
          <div className={`mb-6 px-6 py-4 rounded-lg border-2 ${themeStyles.errorBg}`}>
            <p className="text-lg font-mono font-bold mb-2">Error Loading Markdown</p>
            <p className="font-mono text-sm break-words">{error}</p>
          </div>
          <p className={`text-sm font-mono text-center mb-4 ${themeStyles.accent}/70`}>
            You can still drop a markdown file, folder, or ZIP to view it locally
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <button
        onClick={onAIModeOpen}
        className="absolute top-6 right-6 flex items-center gap-3 px-8 py-3.5 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm border border-white/20 hover:border-white/30 text-white font-mono text-sm font-normal transition-all shadow-xl z-10"
      >
        <Sparkles className={`w-5 h-5 ${themeStyles.name === 'LIGHT' ? 'text-purple-600' : 'text-purple-400'}`} />
        Create with AI
      </button>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-7xl">
          {isMobile ? (
            <div className="flex flex-col gap-8">
              <div className="text-center">
                <FileText className={`w-16 h-16 mb-4 mx-auto ${themeStyles.accent}`} />
                <h1 className={`text-3xl font-mono mb-2 ${themeStyles.title}`}>
                  MARKVIEW.APP
                </h1>
                <div className={`text-xs font-mono mb-6 ${themeStyles.textSecondary} opacity-50`}>
                  v1.0.5
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h2 className={`text-2xl font-mono font-bold mb-3 ${themeStyles.title}`}>
                    Transform Markdown into Beautiful Presentations
                  </h2>
                  <p className={`text-base font-mono leading-relaxed mb-4 ${themeStyles.textSecondary}`}>
                    Drop a markdown file and watch it instantly become a stunning, navigable presentation.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className={`flex items-start gap-3 p-3 rounded-lg ${themeStyles.infoBg}`}>
                    <Zap className={`w-5 h-5 flex-shrink-0 mt-0.5 ${themeStyles.accent}`} />
                    <div>
                      <p className={`font-mono text-sm font-bold ${themeStyles.title}`}>Lightning Fast</p>
                      <p className={`font-mono text-xs ${themeStyles.textSecondary}`}>Instant rendering, zero setup required</p>
                    </div>
                  </div>

                  <div className={`flex items-start gap-3 p-3 rounded-lg ${themeStyles.infoBg}`}>
                    <Eye className={`w-5 h-5 flex-shrink-0 mt-0.5 ${themeStyles.accent}`} />
                    <div>
                      <p className={`font-mono text-sm font-bold ${themeStyles.title}`}>Present Anywhere</p>
                      <p className={`font-mono text-xs ${themeStyles.textSecondary}`}>Works offline, no cloud required</p>
                    </div>
                  </div>

                  <div className={`flex items-start gap-3 p-3 rounded-lg ${themeStyles.infoBg}`}>
                    <Download className={`w-5 h-5 flex-shrink-0 mt-0.5 ${themeStyles.accent}`} />
                    <div>
                      <p className={`font-mono text-sm font-bold ${themeStyles.title}`}>Export to PDF</p>
                      <p className={`font-mono text-xs ${themeStyles.textSecondary}`}>Share professional PDFs in seconds</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-lg border-2 ${themeStyles.border} ${themeStyles.accent} cursor-pointer hover:opacity-80 transition-opacity font-mono text-sm font-bold`}>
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
                    <FileText className="w-4 h-4" />
                    Choose Markdown File
                  </label>
                </div>

                <div className={`p-4 rounded-lg border ${themeStyles.border}`}>
                  <p className={`font-mono text-xs font-bold mb-2 ${themeStyles.title}`}>Touch Gestures:</p>
                  <div className={`text-xs font-mono space-y-1 ${themeStyles.textSecondary}`}>
                    <p>Swipe Left/Right : Navigate pages</p>
                    <p>Swipe Up/Down : Scroll content</p>
                    <p>Bottom Toolbar : Quick navigation</p>
                    <p>Menu (☰) : Settings & options</p>
                    <p>Grid Icon : View all pages</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div className="space-y-8">
                <div>
                  <FileText className={`w-16 h-16 mb-4 ${themeStyles.accent}`} />
                  <h1 className={`text-5xl font-mono font-bold mb-2 ${themeStyles.title}`}>
                    MARKVIEW.APP
                  </h1>
                  <div className={`text-sm font-mono mb-6 ${themeStyles.textSecondary} opacity-50`}>
                    v1.0.5
                  </div>
                  <h2 className={`text-3xl font-mono font-bold mb-4 ${themeStyles.title}`}>
                    Transform Markdown into Beautiful Presentations
                  </h2>
                  <p className={`text-lg font-mono leading-relaxed ${themeStyles.textSecondary}`}>
                    Drop a markdown file and watch it instantly become a stunning, navigable presentation. No setup. No config files. Just pure simplicity.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className={`flex items-start gap-4 p-4 rounded-lg ${themeStyles.infoBg}`}>
                    <Zap className={`w-6 h-6 flex-shrink-0 mt-1 ${themeStyles.accent}`} />
                    <div>
                      <p className={`font-mono text-base font-bold mb-1 ${themeStyles.title}`}>Lightning Fast Rendering</p>
                      <p className={`font-mono text-sm ${themeStyles.textSecondary}`}>Instant rendering with syntax highlighting. Watch your code come alive with zero configuration.</p>
                    </div>
                  </div>

                  <div className={`flex items-start gap-4 p-4 rounded-lg ${themeStyles.infoBg}`}>
                    <Eye className={`w-6 h-6 flex-shrink-0 mt-1 ${themeStyles.accent}`} />
                    <div>
                      <p className={`font-mono text-base font-bold mb-1 ${themeStyles.title}`}>Present Anywhere, Anytime</p>
                      <p className={`font-mono text-sm ${themeStyles.textSecondary}`}>Works completely offline. Your data stays on your device. Perfect for secure presentations.</p>
                    </div>
                  </div>

                  <div className={`flex items-start gap-4 p-4 rounded-lg ${themeStyles.infoBg}`}>
                    <Download className={`w-6 h-6 flex-shrink-0 mt-1 ${themeStyles.accent}`} />
                    <div>
                      <p className={`font-mono text-base font-bold mb-1 ${themeStyles.title}`}>Export Professional PDFs</p>
                      <p className={`font-mono text-sm ${themeStyles.textSecondary}`}>Generate pixel-perfect PDFs with one keystroke. Share your presentations with anyone.</p>
                    </div>
                  </div>

                  <div className={`flex items-start gap-4 p-4 rounded-lg ${themeStyles.infoBg}`}>
                    <Sparkles className={`w-6 h-6 flex-shrink-0 mt-1 ${themeStyles.accent}`} />
                    <div>
                      <p className={`font-mono text-base font-bold mb-1 ${themeStyles.title}`}>AI-Powered Creation</p>
                      <p className={`font-mono text-sm ${themeStyles.textSecondary}`}>Generate stunning presentations from scratch using AI. Edit and refine with natural language.</p>
                    </div>
                  </div>
                </div>

                <div className={`flex items-center gap-3 p-6 rounded-lg border-2 border-dashed ${themeStyles.border} transition-all hover:border-solid`}>
                  <FileText className={`w-8 h-8 ${themeStyles.accent}`} />
                  <div className="flex-1">
                    <p className={`font-mono text-base font-bold ${themeStyles.title}`}>Drop your markdown file here</p>
                    <p className={`font-mono text-sm ${themeStyles.textSecondary}`}>Supports .md files, folders, or .zip archives</p>
                  </div>
                  <ArrowRight className={`w-6 h-6 ${themeStyles.accent} animate-pulse`} />
                </div>
              </div>

              <div className="space-y-6">
                <div className={`p-6 rounded-lg border ${themeStyles.border} ${themeStyles.infoBg}`}>
                  <div className="flex items-center gap-3 mb-6">
                    <Keyboard className={`w-6 h-6 ${themeStyles.accent}`} />
                    <h3 className={`text-xl font-mono font-bold ${themeStyles.title}`}>Keyboard Shortcuts</h3>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <p className={`font-mono text-xs font-bold mb-3 uppercase tracking-wider ${themeStyles.accent}`}>Navigation</p>
                      <div className="space-y-2">
                        <ShortcutRow keys={['←', '→', 'Space']} description="Navigate between pages" themeStyles={themeStyles} />
                        <ShortcutRow keys={['Home']} description="Jump to first page" themeStyles={themeStyles} />
                        <ShortcutRow keys={['End']} description="Jump to last page" themeStyles={themeStyles} />
                        <ShortcutRow keys={['Esc']} description="Open grid view" themeStyles={themeStyles} />
                      </div>
                    </div>

                    <div>
                      <p className={`font-mono text-xs font-bold mb-3 uppercase tracking-wider ${themeStyles.accent}`}>Scrolling</p>
                      <div className="space-y-2">
                        <ShortcutRow keys={['↑', '↓']} description="Scroll content" themeStyles={themeStyles} />
                        <ShortcutRow keys={['PgUp', 'PgDn']} description="Scroll faster" themeStyles={themeStyles} />
                      </div>
                    </div>

                    <div>
                      <p className={`font-mono text-xs font-bold mb-3 uppercase tracking-wider ${themeStyles.accent}`}>Customization</p>
                      <div className="space-y-2">
                        <ShortcutRow keys={['T']} description="Toggle theme" themeStyles={themeStyles} />
                        <ShortcutRow keys={['W']} description="Wrap code blocks" themeStyles={themeStyles} />
                        <ShortcutRow keys={['M']} description="Cycle margins" themeStyles={themeStyles} />
                      </div>
                    </div>

                    <div>
                      <p className={`font-mono text-xs font-bold mb-3 uppercase tracking-wider ${themeStyles.accent}`}>Actions</p>
                      <div className="space-y-2">
                        <ShortcutRow keys={['F']} description="Fullscreen mode" themeStyles={themeStyles} />
                        <ShortcutRow keys={['P']} description="Generate PDF" themeStyles={themeStyles} />
                        <ShortcutRow keys={['H']} description="Open help docs" themeStyles={themeStyles} />
                        <ShortcutRow keys={['R']} description="Refine with AI" themeStyles={themeStyles} />
                        <ShortcutRow keys={['Ctrl', 'C']} description="Reset application" themeStyles={themeStyles} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`p-4 rounded-lg border ${themeStyles.border}`}>
                  <p className={`font-mono text-sm font-bold mb-2 ${themeStyles.title}`}>Load from URL:</p>
                  <p className={`font-mono text-xs break-all mb-3 ${themeStyles.textSecondary}`}>
                    {window.location.origin}/@/&lt;file-url&gt;
                  </p>
                  <p className={`font-mono text-xs mb-2 ${themeStyles.textSecondary}`}>
                    Example: <a
                      href="https://markview.app/@/https://n-so.com/assets/markview/user-guide.zip"
                      className={`${themeStyles.accent} hover:opacity-80 underline transition-opacity break-all`}
                    >
                      User Guide
                    </a>
                  </p>
                  <p className={`font-mono text-xs ${themeStyles.textSecondary}`}>
                    AI Guide: <a
                      href="https://markview.app/@/https://markview.app/ai-creator-user-guide.zip"
                      className={`${themeStyles.accent} hover:opacity-80 underline transition-opacity break-all`}
                    >
                      AI Creator Tutorial
                    </a>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className={`py-6 text-center font-mono text-xs ${themeStyles.textSecondary} border-t ${themeStyles.border}`}>
        by <a
          href="https://n-so.com/"
          className={`${themeStyles.accent} hover:opacity-80 underline transition-opacity`}
        >
          Nouvelles Solutions, Inc.
        </a>
      </footer>
    </div>
  );
};

interface ShortcutRowProps {
  keys: string[];
  description: string;
  themeStyles: ThemeStyles;
}

function ShortcutRow({ keys, description, themeStyles }: ShortcutRowProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 flex-wrap">
        {keys.map((key, index) => (
          <span key={index}>
            <kbd className={`px-2 py-1 rounded text-xs font-mono font-bold border ${themeStyles.border} ${themeStyles.bg} shadow-sm`}>
              {key}
            </kbd>
            {index < keys.length - 1 && <span className={`mx-1 ${themeStyles.textSecondary}`}>+</span>}
          </span>
        ))}
      </div>
      <span className={`text-xs font-mono ${themeStyles.textSecondary} text-right flex-1`}>{description}</span>
    </div>
  );
}
