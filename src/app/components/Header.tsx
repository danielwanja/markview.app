import { Menu, Sparkles } from 'lucide-react';
import { ThemeStyles } from '../constants/themes';

interface HeaderProps {
  isMobile: boolean;
  currentPage: number;
  pagesLength: number;
  firstPageTitle: string;
  headerHovered: boolean;
  themeStyles: ThemeStyles;
  onMenuOpen: () => void;
  onAIModeOpen: () => void;
  onHeaderHover: (hovered: boolean) => void;
}

export const Header = ({
  isMobile,
  currentPage,
  pagesLength,
  firstPageTitle,
  headerHovered,
  themeStyles,
  onMenuOpen,
  onAIModeOpen,
  onHeaderHover,
}: HeaderProps) => {
  return (
    <header 
      className={`px-4 md:px-8 py-3 md:py-4 border-b ${themeStyles.border} ${themeStyles.bg} backdrop-blur-sm ${isMobile ? 'flex items-center justify-between' : ''}`}
      onMouseEnter={() => onHeaderHover(true)}
      onMouseLeave={() => onHeaderHover(false)}
    >
      {isMobile ? (
        <>
          <button
            onClick={onMenuOpen}
            className={`p-2 rounded ${themeStyles.accent} hover:opacity-80 transition-opacity`}
            aria-label="Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className={`text-lg font-mono font-bold ${themeStyles.title} transition-opacity duration-300`}>
            {currentPage > 0 && !headerHovered && firstPageTitle ? (
              <span className="opacity-100">{firstPageTitle}</span>
            ) : (
              <span className="opacity-100">MARKVIEW.APP</span>
            )}
          </h1>
          <div className="flex items-center gap-2">
            <button
              onClick={onAIModeOpen}
              className={`p-2.5 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm border border-white/20 hover:border-white/30 text-white transition-all duration-300 ${
                currentPage > 0 && !headerHovered ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
              aria-label="Refine with AI"
            >
              <Sparkles className={`w-4 h-4 ${themeStyles.name === 'LIGHT' ? 'text-purple-600' : 'text-purple-400'}`} />
            </button>
            <div className={`text-xs font-mono ${themeStyles.accent}`}>
              {currentPage + 1}/{pagesLength}
            </div>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between">
          <h1 className={`text-2xl font-mono font-bold ${themeStyles.title} transition-opacity duration-300`}>
            {currentPage > 0 && !headerHovered && firstPageTitle ? (
              <span className="opacity-100">{firstPageTitle}</span>
            ) : (
              <span className="opacity-100">MARKVIEW.APP</span>
            )}
          </h1>
          <div className="flex items-center gap-4">
            <button
              onClick={onAIModeOpen}
              className={`flex items-center gap-3 px-6 py-2.5 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm border border-white/20 hover:border-white/30 text-white font-mono text-xs font-normal transition-all duration-300 shadow-xl ${
                currentPage > 0 && !headerHovered ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <Sparkles className={`w-5 h-5 ${themeStyles.name === 'LIGHT' ? 'text-purple-600' : 'text-purple-400'}`} />
              Refine with AI
            </button>
            <div className={`text-sm font-mono ${themeStyles.accent}`}>
              Page {currentPage + 1} / {pagesLength}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

