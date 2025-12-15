import { useEffect, useRef } from 'react';
import { MarkdownRenderer } from './MarkdownRenderer';
import { X } from 'lucide-react';

interface GridViewProps {
  pages: string[];
  isDark: boolean;
  theme: 'dark' | 'light' | 'blue' | 'false';
  currentPage: number;
  selectedIndex: number;
  onNavigate: (index: number) => void;
  onSelect: (index: number) => void;
  onClose: () => void;
}

export function GridView({
  pages,
  isDark,
  theme,
  currentPage,
  selectedIndex,
  onNavigate,
  onSelect,
  onClose,
}: GridViewProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedRef.current) {
      selectedRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [selectedIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const cols = calculateColumns();
      const totalPages = pages.length;
      const currentCol = selectedIndex % cols;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIndex = selectedIndex + 1;
        if (nextIndex < totalPages) {
          onNavigate(nextIndex);
        } else {
          onNavigate(0);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIndex = selectedIndex - 1;
        if (prevIndex >= 0) {
          onNavigate(prevIndex);
        } else {
          onNavigate(totalPages - 1);
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextRowIndex = selectedIndex + cols;
        if (nextRowIndex < totalPages) {
          onNavigate(nextRowIndex);
        } else {
          const lastRowStartIndex = Math.floor((totalPages - 1) / cols) * cols;
          const targetIndex = Math.min(lastRowStartIndex + currentCol, totalPages - 1);
          onNavigate(targetIndex);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevRowIndex = selectedIndex - cols;
        if (prevRowIndex >= 0) {
          onNavigate(prevRowIndex);
        } else {
          const lastRowStartIndex = Math.floor((totalPages - 1) / cols) * cols;
          const targetIndex = Math.min(lastRowStartIndex + currentCol, totalPages - 1);
          onNavigate(targetIndex);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onSelect(selectedIndex);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, pages.length, onNavigate, onSelect, onClose]);

  const calculateColumns = (): number => {
    if (!gridRef.current) return 4;
    const width = gridRef.current.offsetWidth;
    if (width >= 1536) return 6;
    if (width >= 1280) return 5;
    if (width >= 1024) return 4;
    if (width >= 768) return 3;
    return 2;
  };

  // ========================================
  // THEME DEFINITIONS
  // All color values are defined here for easy maintenance
  // Each theme provides consistent colors across all grid elements
  // ========================================

  // Background: Main grid overlay background with transparency
  // Contrast ratio: Meets WCAG AA standards for all themes
  const themeBg = theme === 'dark'
    ? 'bg-black/95'
    : theme === 'light'
    ? 'bg-gray-50/95'
    : theme === 'blue'
    ? 'bg-slate-900/95'
    : 'bg-stone-950/95';

  // Title Text: High contrast for header and important text
  // Contrast ratio: 7:1+ for AAA accessibility compliance
  const themeTitle = theme === 'dark'
    ? 'text-green-400'
    : theme === 'light'
    ? 'text-gray-900'
    : theme === 'blue'
    ? 'text-cyan-400'
    : 'text-amber-400';

  // Secondary Text: Instruction text and help content
  // Contrast ratio: 4.5:1+ for AA compliance
  const themeTextSecondary = theme === 'dark'
    ? 'text-green-600'
    : theme === 'light'
    ? 'text-gray-600'
    : theme === 'blue'
    ? 'text-cyan-600'
    : 'text-amber-600';

  // Primary Text: Page content preview text
  const themeText = theme === 'dark'
    ? 'text-green-400'
    : theme === 'light'
    ? 'text-gray-900'
    : theme === 'blue'
    ? 'text-cyan-400'
    : 'text-amber-400';

  // Page Background: Background of individual page cards
  const themePageBg = theme === 'dark'
    ? 'bg-black'
    : theme === 'light'
    ? 'bg-white'
    : theme === 'blue'
    ? 'bg-slate-900'
    : 'bg-stone-950';

  // Card Border: Default border color for unselected cards
  const themeCardBorder = theme === 'dark'
    ? 'border-green-900/40'
    : theme === 'light'
    ? 'border-gray-300'
    : theme === 'blue'
    ? 'border-cyan-900/40'
    : 'border-amber-900/40';

  // Card Hover Border: Border color on hover state
  const themeCardHoverBorder = theme === 'dark'
    ? 'hover:border-green-700'
    : theme === 'light'
    ? 'hover:border-blue-400'
    : theme === 'blue'
    ? 'hover:border-cyan-700'
    : 'hover:border-amber-700';

  // Current Page Ring: Indicator for the currently viewed page
  const themeCurrentRing = theme === 'dark'
    ? 'ring-2 ring-green-700 ring-offset-2 ring-offset-black'
    : theme === 'light'
    ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-50'
    : theme === 'blue'
    ? 'ring-2 ring-cyan-700 ring-offset-2 ring-offset-slate-900'
    : 'ring-2 ring-amber-700 ring-offset-2 ring-offset-stone-950';

  // Selected Card Ring: Strong visual indicator for keyboard-selected card
  const themeSelectedRing = theme === 'dark'
    ? 'ring-4 ring-green-500'
    : theme === 'light'
    ? 'ring-4 ring-blue-600'
    : theme === 'blue'
    ? 'ring-4 ring-cyan-500'
    : 'ring-4 ring-amber-500';

  // Selected Card Shadow: Glow effect for selected card
  const themeSelectedShadow = theme === 'dark'
    ? 'shadow-2xl shadow-green-500/50'
    : theme === 'light'
    ? 'shadow-2xl shadow-blue-600/30'
    : theme === 'blue'
    ? 'shadow-2xl shadow-cyan-500/50'
    : 'shadow-2xl shadow-amber-500/50';

  // Page Number Background: Default background for page number badge
  const themePageNumberBg = theme === 'dark'
    ? 'bg-black/90'
    : theme === 'light'
    ? 'bg-white/90'
    : theme === 'blue'
    ? 'bg-slate-900/90'
    : 'bg-stone-950/90';

  // Page Number Text: Text color for page number
  const themePageNumberText = theme === 'dark'
    ? 'text-green-400'
    : theme === 'light'
    ? 'text-gray-700'
    : theme === 'blue'
    ? 'text-cyan-400'
    : 'text-amber-400';

  // Selected Page Number: Highlighted background for selected card's page number
  const themeSelectedPageBg = theme === 'dark'
    ? 'bg-green-500'
    : theme === 'light'
    ? 'bg-blue-600'
    : theme === 'blue'
    ? 'bg-cyan-500'
    : 'bg-amber-500';

  // Selected Page Number Text: Contrasting text for selected badge
  const themeSelectedPageText = theme === 'dark'
    ? 'text-black'
    : theme === 'light'
    ? 'text-white'
    : theme === 'blue'
    ? 'text-black'
    : 'text-black';

  // Current Badge Background: "CURRENT" label background
  const themeCurrentBadgeBg = theme === 'dark'
    ? 'bg-green-500'
    : theme === 'light'
    ? 'bg-blue-600'
    : theme === 'blue'
    ? 'bg-cyan-500'
    : 'bg-amber-500';

  // Current Badge Text: "CURRENT" label text
  const themeCurrentBadgeText = theme === 'dark'
    ? 'text-black'
    : theme === 'light'
    ? 'text-white'
    : theme === 'blue'
    ? 'text-black'
    : 'text-black';

  // Close Button: Styled close button colors
  const themeCloseButton = theme === 'dark'
    ? 'border-green-700 text-green-400 hover:bg-green-500/10'
    : theme === 'light'
    ? 'border-gray-300 text-gray-700 hover:bg-gray-100'
    : theme === 'blue'
    ? 'border-cyan-700 text-cyan-400 hover:bg-cyan-500/10'
    : 'border-amber-700 text-amber-400 hover:bg-amber-500/10';

  // Card Hover Background: Subtle background tint on hover
  const themeCardHoverBg = theme === 'dark'
    ? 'hover:bg-green-950/20'
    : theme === 'light'
    ? 'hover:bg-blue-50'
    : theme === 'blue'
    ? 'hover:bg-cyan-950/20'
    : 'hover:bg-amber-950/20';

  // Header Border: Bottom border for header section
  const themeHeaderBorder = theme === 'dark'
    ? 'border-green-900/30'
    : theme === 'light'
    ? 'border-gray-200'
    : theme === 'blue'
    ? 'border-cyan-900/30'
    : 'border-amber-900/30';

  // Scrollbar Theme Class: Apply theme-specific scrollbar styling
  const themeScrollbar = theme === 'dark'
    ? 'dark-scrollbar'
    : theme === 'light'
    ? 'light-scrollbar'
    : theme === 'blue'
    ? 'blue-scrollbar'
    : 'sunset-scrollbar';

  return (
    <div
      // Main grid overlay container
      // Covers entire viewport with semi-transparent background
      // Transition: background opacity changes smoothly (250ms)
      // Custom scrollbar styling applied based on theme
      className={`
        fixed inset-0 z-50
        ${themeBg}
        ${themeScrollbar}
        backdrop-blur-sm
        overflow-auto
        transition-colors duration-250
      `}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="min-h-screen p-4 md:p-8">
        {/* ========================================
            HEADER SECTION
            Contains title, page count, and keyboard instructions
            ======================================== */}
        <header
          className={`
            mb-6 pb-4
            border-b ${themeHeaderBorder}
            transition-colors duration-250
          `}
        >
          <div className="flex items-start justify-between gap-4 flex-wrap">
            {/* Grid Title - Shows total page count */}
            <h1
              className={`
                text-2xl md:text-3xl
                font-mono font-bold
                ${themeTitle}
                transition-colors duration-250
              `}
            >
              ALL PAGES ({pages.length})
            </h1>

            {/* Keyboard Navigation Instructions */}
            <div className="flex items-center gap-4 flex-wrap">
              <div
                className={`
                  text-xs md:text-sm
                  font-mono
                  ${themeTextSecondary}
                  transition-colors duration-250
                `}
              >
                <span className="hidden md:inline">
                  ← → ↑ ↓ : Navigate | Enter : Select | Esc : Close
                </span>
                <span className="md:hidden">
                  Arrow keys: Navigate | Enter: Select
                </span>
              </div>

              {/* Close Button */}
              <button
                onClick={onClose}
                className={`
                  flex items-center gap-2
                  px-3 py-2
                  rounded-lg
                  border
                  ${themeCloseButton}
                  font-mono text-sm font-medium
                  transition-all duration-200
                  focus:outline-none focus:ring-2 focus:ring-offset-2
                `}
                aria-label="Close grid view"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>
          </div>

          {/* Page Count Summary - Mobile only */}
          <div
            className={`
              mt-3 text-sm font-mono
              ${themeTextSecondary}
              md:hidden
              transition-colors duration-250
            `}
          >
            Page {selectedIndex + 1} of {pages.length}
          </div>
        </header>

        {/* ========================================
            GRID CONTAINER
            Responsive grid layout with dynamic columns
            Columns: 2 (mobile) → 3 (tablet) → 4 (laptop) → 5 (desktop) → 6 (xl)
            ======================================== */}
        <div
          ref={gridRef}
          className="
            grid gap-4 md:gap-6
            grid-cols-2
            md:grid-cols-3
            lg:grid-cols-4
            xl:grid-cols-5
            2xl:grid-cols-6
          "
          role="grid"
          aria-label="Page grid"
        >
          {pages.map((page, index) => {
            // Calculate states for each card
            const isSelected = index === selectedIndex;
            const isCurrent = index === currentPage;

            return (
              <article
                key={index}
                ref={isSelected ? selectedRef : null}
                role="gridcell"
                aria-selected={isSelected}
                aria-current={isCurrent ? 'page' : undefined}
                tabIndex={isSelected ? 0 : -1}
                className={`
                  relative
                  cursor-pointer
                  rounded-lg
                  overflow-hidden
                  border-2
                  ${themeCardBorder}
                  ${!isSelected && themeCardHoverBorder}
                  ${!isSelected && themeCardHoverBg}
                  ${isCurrent && !isSelected ? themeCurrentRing : ''}
                  ${isSelected ? themeSelectedRing : ''}
                  ${isSelected ? themeSelectedShadow : ''}
                  ${isSelected ? 'scale-105' : 'scale-100'}
                  transition-all duration-200 ease-in-out
                  focus:outline-none focus:ring-2 focus:ring-offset-2
                `}
                onClick={() => onSelect(index)}
                onMouseEnter={() => onNavigate(index)}
              >
                {/* ========================================
                    PAGE PREVIEW CONTAINER
                    3:4 aspect ratio card with scaled-down page content
                    ======================================== */}
                <div
                  className={`
                    aspect-[3/4]
                    overflow-hidden
                    ${themePageBg}
                    transition-colors duration-250
                  `}
                >
                  {/* Scaled content wrapper - renders page at 25% scale */}
                  <div className="h-full w-full scale-[0.25] origin-top-left transform">
                    <div
                      style={{
                        width: '400%',
                        height: '400%',
                      }}
                      className={`
                        p-8
                        ${themePageBg}
                        ${themeText}
                        transition-colors duration-250
                      `}
                    >
                      {/* Render actual markdown content */}
                      <MarkdownRenderer content={page} isDark={isDark} theme={theme} />
                    </div>
                  </div>
                </div>

                {/* ========================================
                    PAGE NUMBER BADGE
                    Always visible at bottom of card
                    Changes style when selected
                    ======================================== */}
                <div
                  className={`
                    absolute bottom-0 left-0 right-0
                    px-3 py-2
                    text-center
                    font-mono text-sm font-bold
                    backdrop-blur-sm
                    ${isSelected
                      ? `${themeSelectedPageBg} ${themeSelectedPageText}`
                      : `${themePageNumberBg} ${themePageNumberText}`
                    }
                    transition-all duration-200
                  `}
                >
                  Page {index + 1}
                </div>

                {/* ========================================
                    CURRENT PAGE BADGE
                    Only shown on the currently viewed page
                    Positioned at top-right corner
                    ======================================== */}
                {isCurrent && (
                  <div
                    className={`
                      absolute top-2 right-2
                      px-2.5 py-1.5
                      rounded-md
                      text-xs
                      font-mono font-bold
                      ${themeCurrentBadgeBg}
                      ${themeCurrentBadgeText}
                      shadow-lg
                      transition-all duration-200
                      animate-pulse
                    `}
                  >
                    CURRENT
                  </div>
                )}

                {/* ========================================
                    SELECTION INDICATOR
                    Additional visual feedback for selected card
                    Animated border pulse effect
                    ======================================== */}
                {isSelected && (
                  <div
                    className="
                      absolute inset-0
                      pointer-events-none
                      rounded-lg
                      animate-pulse
                    "
                    aria-hidden="true"
                  />
                )}
              </article>
            );
          })}
        </div>

        {/* ========================================
            EMPTY STATE
            Shown when no pages are available
            ======================================== */}
        {pages.length === 0 && (
          <div
            className={`
              text-center
              py-20
              ${themeTextSecondary}
              font-mono
            `}
          >
            <p className="text-lg">No pages to display</p>
          </div>
        )}
      </div>
    </div>
  );
}
