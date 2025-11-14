import { useState } from 'react';
import { X, FileDown } from 'lucide-react';
import { PDFConfig } from '../types/pdf';
import { ThemeStyles } from '../app/constants/themes';

interface PDFConfigModalProps {
  themeStyles: ThemeStyles;
  onGenerate: (config: PDFConfig) => void;
  onClose: () => void;
  isGenerating: boolean;
  progress?: number;
}

export function PDFConfigModal({ themeStyles, onGenerate, onClose, isGenerating, progress = 0 }: PDFConfigModalProps) {
  const [config, setConfig] = useState<PDFConfig>({
    orientation: 'landscape',
    layout: 'newpage',
    includeTOC: false,
  });

  const handleGenerate = () => {
    onGenerate(config);
  };

  const themeBg = themeStyles.classes.includes('bg-black')
    ? 'bg-black/95'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'bg-gray-50/95'
    : 'bg-slate-900/95';

  const themeCardBg = themeStyles.classes.includes('bg-black')
    ? 'bg-black'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'bg-white'
    : 'bg-slate-900';

  const themeCardBorder = themeStyles.border;

  const themeCardHoverBg = themeStyles.classes.includes('bg-black')
    ? 'hover:bg-green-950/20'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'hover:bg-blue-50'
    : 'hover:bg-cyan-950/20';

  const themeRadioChecked = themeStyles.classes.includes('bg-black')
    ? 'border-green-500 bg-green-500'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'border-blue-600 bg-blue-600'
    : 'border-cyan-500 bg-cyan-500';

  const themeRadioUnchecked = themeStyles.classes.includes('bg-black')
    ? 'border-green-700'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'border-gray-300'
    : 'border-cyan-700';

  const themeButtonPrimary = themeStyles.classes.includes('bg-black')
    ? 'bg-green-600 hover:bg-green-700 text-black'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'bg-blue-600 hover:bg-blue-700 text-white'
    : 'bg-cyan-600 hover:bg-cyan-700 text-black';

  const themeButtonSecondary = themeStyles.classes.includes('bg-black')
    ? 'border-green-700 text-green-400 hover:bg-green-500/10'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'border-gray-300 text-gray-700 hover:bg-gray-100'
    : 'border-cyan-700 text-cyan-400 hover:bg-cyan-500/10';

  return (
    <div
      className={`fixed inset-0 z-50 ${themeBg} backdrop-blur-sm overflow-auto transition-colors duration-250`}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isGenerating) {
          onClose();
        }
      }}
    >
      <div className="min-h-screen p-4 md:p-8 flex items-center justify-center">
        <div className={`w-full max-w-2xl ${themeCardBg} rounded-lg border ${themeCardBorder} shadow-2xl transition-colors duration-250`}>
          <div className={`flex items-center justify-between p-6 border-b ${themeCardBorder}`}>
            <div>
              <h1 className={`text-2xl font-mono font-bold ${themeStyles.title}`}>
                Export to PDF
              </h1>
              <p className={`text-sm font-mono mt-1 ${themeStyles.textSecondary}`}>
                Configure your PDF export options
              </p>
            </div>
            <button
              onClick={onClose}
              disabled={isGenerating}
              className={`p-2 rounded-lg border ${themeButtonSecondary} transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed`}
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <h2 className={`text-lg font-mono font-bold mb-4 ${themeStyles.title}`}>
                Page Orientation
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label
                  className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${themeCardBorder} ${themeCardHoverBg} ${
                    config.orientation === 'landscape' ? 'ring-2 ring-offset-2' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="orientation"
                    value="landscape"
                    checked={config.orientation === 'landscape'}
                    onChange={(e) => setConfig({ ...config, orientation: e.target.value as 'landscape' | 'portrait' })}
                    className="sr-only"
                  />
                  <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                    config.orientation === 'landscape' ? themeRadioChecked : themeRadioUnchecked
                  }`}>
                    {config.orientation === 'landscape' && (
                      <div className="w-2.5 h-2.5 rounded-full bg-white" />
                    )}
                  </div>
                  <div>
                    <div className={`font-mono font-bold ${themeStyles.title}`}>Landscape</div>
                    <div className={`text-xs font-mono ${themeStyles.textSecondary}`}>Wider page format</div>
                  </div>
                </label>

                <label
                  className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${themeCardBorder} ${themeCardHoverBg} ${
                    config.orientation === 'portrait' ? 'ring-2 ring-offset-2' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="orientation"
                    value="portrait"
                    checked={config.orientation === 'portrait'}
                    onChange={(e) => setConfig({ ...config, orientation: e.target.value as 'landscape' | 'portrait' })}
                    className="sr-only"
                  />
                  <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                    config.orientation === 'portrait' ? themeRadioChecked : themeRadioUnchecked
                  }`}>
                    {config.orientation === 'portrait' && (
                      <div className="w-2.5 h-2.5 rounded-full bg-white" />
                    )}
                  </div>
                  <div>
                    <div className={`font-mono font-bold ${themeStyles.title}`}>Portrait</div>
                    <div className={`text-xs font-mono ${themeStyles.textSecondary}`}>Taller page format</div>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <h2 className={`text-lg font-mono font-bold mb-4 ${themeStyles.title}`}>
                Slide Layout
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label
                  className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${themeCardBorder} ${themeCardHoverBg} ${
                    config.layout === 'newpage' ? 'ring-2 ring-offset-2' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="layout"
                    value="newpage"
                    checked={config.layout === 'newpage'}
                    onChange={(e) => setConfig({ ...config, layout: e.target.value as 'newpage' | 'continuous' })}
                    className="sr-only"
                  />
                  <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                    config.layout === 'newpage' ? themeRadioChecked : themeRadioUnchecked
                  }`}>
                    {config.layout === 'newpage' && (
                      <div className="w-2.5 h-2.5 rounded-full bg-white" />
                    )}
                  </div>
                  <div>
                    <div className={`font-mono font-bold ${themeStyles.title}`}>New Page Per Slide</div>
                    <div className={`text-xs font-mono ${themeStyles.textSecondary}`}>Each slide on separate page</div>
                  </div>
                </label>

                <label
                  className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${themeCardBorder} ${themeCardHoverBg} ${
                    config.layout === 'continuous' ? 'ring-2 ring-offset-2' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="layout"
                    value="continuous"
                    checked={config.layout === 'continuous'}
                    onChange={(e) => setConfig({ ...config, layout: e.target.value as 'newpage' | 'continuous' })}
                    className="sr-only"
                  />
                  <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                    config.layout === 'continuous' ? themeRadioChecked : themeRadioUnchecked
                  }`}>
                    {config.layout === 'continuous' && (
                      <div className="w-2.5 h-2.5 rounded-full bg-white" />
                    )}
                  </div>
                  <div>
                    <div className={`font-mono font-bold ${themeStyles.title}`}>Continuous</div>
                    <div className={`text-xs font-mono ${themeStyles.textSecondary}`}>Flow slides continuously</div>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <h2 className={`text-lg font-mono font-bold mb-4 ${themeStyles.title}`}>
                Additional Options
              </h2>
              <label
                className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${themeCardBorder} ${themeCardHoverBg}`}
              >
                <input
                  type="checkbox"
                  checked={config.includeTOC}
                  onChange={(e) => setConfig({ ...config, includeTOC: e.target.checked })}
                  className="sr-only"
                />
                <div className={`w-5 h-5 rounded border-2 mr-3 flex items-center justify-center ${
                  config.includeTOC ? themeRadioChecked : themeRadioUnchecked
                }`}>
                  {config.includeTOC && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div>
                  <div className={`font-mono font-bold ${themeStyles.title}`}>Include Table of Contents</div>
                  <div className={`text-xs font-mono ${themeStyles.textSecondary}`}>
                    Add clickable TOC with page numbers at the beginning
                  </div>
                </div>
              </label>
            </div>

            <div className={`p-4 rounded-lg border ${themeCardBorder} ${themeStyles.infoBg}`}>
              <h3 className={`font-mono font-bold mb-2 ${themeStyles.title}`}>Preview</h3>
              <div className={`text-sm font-mono space-y-1 ${themeStyles.textSecondary}`}>
                <div>Orientation: {config.orientation === 'landscape' ? 'Landscape' : 'Portrait'}</div>
                <div>Layout: {config.layout === 'newpage' ? 'New page per slide' : 'Continuous flow'}</div>
                <div>Table of Contents: {config.includeTOC ? 'Yes' : 'No'}</div>
              </div>
            </div>
          </div>

          <div className={`flex items-center justify-end gap-3 p-6 border-t ${themeCardBorder}`}>
            <button
              onClick={onClose}
              disabled={isGenerating}
              className={`px-6 py-3 rounded-lg border font-mono font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${themeButtonSecondary}`}
            >
              Cancel
            </button>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className={`px-6 py-3 rounded-lg font-mono font-bold transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${themeButtonPrimary}`}
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Generating... {progress.toFixed(2)}%
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4" />
                  Generate PDF
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
