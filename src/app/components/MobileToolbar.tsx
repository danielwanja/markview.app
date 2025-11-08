import { Home, ChevronLeft, Grid3x3, ChevronRight, ArrowRight } from 'lucide-react';
import { ThemeStyles } from '../constants/themes';

interface MobileToolbarProps {
  currentPage: number;
  pagesLength: number;
  themeStyles: ThemeStyles;
  visible: boolean;
  onNavigateFirst: () => void;
  onNavigatePrev: () => void;
  onNavigateNext: () => void;
  onNavigateLast: () => void;
  onGridOpen: () => void;
}

export const MobileToolbar = ({
  currentPage,
  pagesLength,
  themeStyles,
  visible,
  onNavigateFirst,
  onNavigatePrev,
  onNavigateNext,
  onNavigateLast,
  onGridOpen,
}: MobileToolbarProps) => {
  return (
    <div className={`fixed bottom-0 left-0 right-0 border-t ${themeStyles.border} ${themeStyles.bg} backdrop-blur-md transition-transform duration-300 ${visible ? 'translate-y-0' : 'translate-y-full'}`}>
      <div className="flex items-center justify-around px-4 py-3">
        <button
          onClick={onNavigateFirst}
          className={`p-2 rounded ${themeStyles.accent} hover:opacity-80 transition-opacity disabled:opacity-30`}
          disabled={currentPage === 0}
          aria-label="First page"
        >
          <Home className="w-5 h-5" />
        </button>
        <button
          onClick={onNavigatePrev}
          className={`p-2 rounded ${themeStyles.accent} hover:opacity-80 transition-opacity disabled:opacity-30`}
          disabled={currentPage === 0}
          aria-label="Previous page"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={onGridOpen}
          className={`p-2 rounded ${themeStyles.accent} hover:opacity-80 transition-opacity`}
          aria-label="Grid view"
        >
          <Grid3x3 className="w-5 h-5" />
        </button>
        <button
          onClick={onNavigateNext}
          className={`p-2 rounded ${themeStyles.accent} hover:opacity-80 transition-opacity disabled:opacity-30`}
          disabled={currentPage === pagesLength - 1}
          aria-label="Next page"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
        <button
          onClick={onNavigateLast}
          className={`p-2 rounded ${themeStyles.accent} hover:opacity-80 transition-opacity disabled:opacity-30`}
          disabled={currentPage === pagesLength - 1}
          aria-label="Last page"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

