import { useEffect, useRef } from 'react';
import { MarkdownRenderer } from './MarkdownRenderer';

interface GridViewProps {
  pages: string[];
  isDark: boolean;
  theme: 'dark' | 'light' | 'blue';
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
      const currentRow = Math.floor(selectedIndex / cols);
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

  const themeBg = theme === 'dark'
    ? 'bg-black/95'
    : theme === 'light'
    ? 'bg-gray-50/95'
    : 'bg-slate-900/95';

  const themeTitle = theme === 'dark'
    ? 'text-green-400'
    : theme === 'light'
    ? 'text-gray-800'
    : 'text-cyan-400';

  const themeTextSecondary = theme === 'dark'
    ? 'text-green-600'
    : theme === 'light'
    ? 'text-gray-500'
    : 'text-cyan-600';

  const themeText = theme === 'dark'
    ? 'text-green-400'
    : theme === 'light'
    ? 'text-gray-900'
    : 'text-cyan-400';

  const themePageBg = theme === 'dark'
    ? 'bg-black'
    : theme === 'light'
    ? 'bg-white'
    : 'bg-slate-900';

  const themeAccent = theme === 'dark'
    ? 'green'
    : theme === 'light'
    ? 'blue'
    : 'cyan';

  return (
    <div
      className={`fixed inset-0 z-50 ${themeBg} backdrop-blur-sm overflow-auto`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="min-h-screen p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2
            className={`text-2xl font-mono font-bold ${themeTitle}`}
          >
            ALL PAGES ({pages.length})
          </h2>
          <div
            className={`text-sm font-mono ${themeTextSecondary}`}
          >
            <p>← → ↑ ↓ : Navigate | Enter : Select | Esc : Close</p>
          </div>
        </div>

        <div
          ref={gridRef}
          className="grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
        >
          {pages.map((page, index) => (
            <div
              key={index}
              ref={index === selectedIndex ? selectedRef : null}
              className={`relative cursor-pointer transition-all duration-200 rounded-lg overflow-hidden ${
                index === selectedIndex
                  ? `ring-4 ring-${themeAccent}-500 scale-105 shadow-2xl shadow-${themeAccent}-500/50`
                  : index === currentPage
                  ? `ring-2 ring-${themeAccent}-${theme === 'light' ? '300' : '700'}`
                  : theme === 'dark'
                  ? 'ring-1 ring-green-900/30 hover:ring-green-700'
                  : theme === 'light'
                  ? 'ring-1 ring-gray-300 hover:ring-blue-300'
                  : 'ring-1 ring-cyan-900/30 hover:ring-cyan-700'
              }`}
              onClick={() => onSelect(index)}
              onMouseEnter={() => onNavigate(index)}
            >
              <div
                className={`aspect-[3/4] overflow-hidden ${themePageBg}`}
              >
                <div className="h-full w-full scale-[0.25] origin-top-left transform">
                  <div
                    style={{
                      width: '400%',
                      height: '400%',
                    }}
                    className={`p-8 ${themePageBg} ${themeText}`}
                  >
                    <MarkdownRenderer content={page} isDark={isDark} />
                  </div>
                </div>
              </div>

              <div
                className={`absolute bottom-0 left-0 right-0 px-3 py-2 text-center font-mono text-sm font-bold ${
                  index === selectedIndex
                    ? `bg-${themeAccent}-500 ${theme === 'light' ? 'text-white' : 'text-black'}`
                    : theme === 'dark'
                    ? 'bg-black/80 text-green-400'
                    : theme === 'light'
                    ? 'bg-white/80 text-gray-700'
                    : 'bg-slate-900/80 text-cyan-400'
                }`}
              >
                {index + 1}
              </div>

              {index === currentPage && (
                <div
                  className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-mono font-bold ${
                    `bg-${themeAccent}-500 ${theme === 'light' ? 'text-white' : 'text-black'}`
                  }`}
                >
                  CURRENT
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
