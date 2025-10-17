import { useEffect, useRef } from 'react';
import { MarkdownRenderer } from './MarkdownRenderer';

interface GridViewProps {
  pages: string[];
  isDark: boolean;
  currentPage: number;
  selectedIndex: number;
  onNavigate: (index: number) => void;
  onSelect: (index: number) => void;
  onClose: () => void;
}

export function GridView({
  pages,
  isDark,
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

  return (
    <div
      className={`fixed inset-0 z-50 ${
        isDark ? 'bg-black/95' : 'bg-gray-50/95'
      } backdrop-blur-sm overflow-auto`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="min-h-screen p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2
            className={`text-2xl font-mono font-bold ${
              isDark ? 'text-green-400' : 'text-gray-800'
            }`}
          >
            ALL PAGES ({pages.length})
          </h2>
          <div
            className={`text-sm font-mono ${
              isDark ? 'text-green-600' : 'text-gray-500'
            }`}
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
                  ? isDark
                    ? 'ring-4 ring-green-500 scale-105 shadow-2xl shadow-green-500/50'
                    : 'ring-4 ring-blue-500 scale-105 shadow-2xl shadow-blue-500/50'
                  : index === currentPage
                  ? isDark
                    ? 'ring-2 ring-green-700'
                    : 'ring-2 ring-blue-300'
                  : isDark
                  ? 'ring-1 ring-green-900/30 hover:ring-green-700'
                  : 'ring-1 ring-gray-300 hover:ring-blue-300'
              }`}
              onClick={() => onSelect(index)}
              onMouseEnter={() => onNavigate(index)}
            >
              <div
                className={`aspect-[3/4] overflow-hidden ${
                  isDark ? 'bg-black' : 'bg-white'
                }`}
              >
                <div className="h-full w-full scale-[0.25] origin-top-left transform">
                  <div
                    style={{
                      width: '400%',
                      height: '400%',
                    }}
                    className={`p-8 ${
                      isDark ? 'bg-black text-green-400' : 'bg-white text-gray-900'
                    }`}
                  >
                    <MarkdownRenderer content={page} isDark={isDark} />
                  </div>
                </div>
              </div>

              <div
                className={`absolute bottom-0 left-0 right-0 px-3 py-2 text-center font-mono text-sm font-bold ${
                  index === selectedIndex
                    ? isDark
                      ? 'bg-green-500 text-black'
                      : 'bg-blue-500 text-white'
                    : isDark
                    ? 'bg-black/80 text-green-400'
                    : 'bg-white/80 text-gray-700'
                }`}
              >
                {index + 1}
              </div>

              {index === currentPage && (
                <div
                  className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-mono font-bold ${
                    isDark
                      ? 'bg-green-500 text-black'
                      : 'bg-blue-500 text-white'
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
