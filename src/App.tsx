import { useState, useEffect, useRef } from 'react';
import { FileText } from 'lucide-react';
import { MarkdownRenderer } from './components/MarkdownRenderer';

function App() {
  const [content, setContent] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(0);
  const [pages, setPages] = useState<string[]>([]);
  const [isDark, setIsDark] = useState(true);
  const [scrollY, setScrollY] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (content) {
      const pageArray = content.split('---').map(p => p.trim());
      setPages(pageArray);
      setCurrentPage(0);
      setScrollY(0);
    }
  }, [content]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'w') {
        setIsDark(prev => !prev);
      } else if (e.key === 'ArrowLeft' && currentPage > 0) {
        setCurrentPage(prev => prev - 1);
        setScrollY(0);
      } else if (e.key === 'ArrowRight' && currentPage < pages.length - 1) {
        setCurrentPage(prev => prev + 1);
        setScrollY(0);
      } else if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        setScrollY(prev => prev + (e.key === 'PageDown' ? 400 : 100));
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        setScrollY(prev => Math.max(0, prev - (e.key === 'PageUp' ? 400 : 100)));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, pages.length]);

  useEffect(() => {
    setScrollY(0);
  }, [currentPage]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.md')) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        setContent(evt.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? 'bg-black text-green-400' : 'bg-gray-50 text-gray-900'
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      {pages.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-screen px-4">
          <FileText className={`w-20 h-20 mb-6 ${isDark ? 'text-green-500' : 'text-gray-600'}`} />
          <h1 className={`text-4xl font-mono mb-4 ${
            isDark ? 'text-green-400' : 'text-gray-800'
          }`}>
            MARKVIEW
          </h1>
          <p className={`text-lg font-mono text-center max-w-md ${
            isDark ? 'text-green-500/70' : 'text-gray-600'
          }`}>
            Drop a markdown file to begin
          </p>
          <div className={`mt-8 text-sm font-mono space-y-1 ${
            isDark ? 'text-green-600' : 'text-gray-500'
          }`}>
            <p>← → : Navigate pages</p>
            <p>↑ ↓ : Scroll content</p>
            <p>PgUp/PgDn : Scroll faster</p>
            <p>W : Toggle light/dark mode</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col h-screen">
          <header className={`px-8 py-4 border-b ${
            isDark ? 'border-green-900/50 bg-black/50' : 'border-gray-300 bg-white/50'
          } backdrop-blur-sm`}>
            <div className="flex items-center justify-between">
              <h1 className={`text-2xl font-mono font-bold ${
                isDark ? 'text-green-400' : 'text-gray-800'
              }`}>
                MARKVIEW
              </h1>
              <div className={`text-sm font-mono ${
                isDark ? 'text-green-500' : 'text-gray-600'
              }`}>
                Page {currentPage + 1} / {pages.length}
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-hidden" ref={contentRef}>
            <div
              className="h-full px-8 py-8 overflow-hidden"
              style={{ transform: `translateY(-${scrollY}px)` }}
            >
              <MarkdownRenderer
                content={pages[currentPage]}
                isDark={isDark}
              />
            </div>
          </main>

          <footer className={`px-8 py-3 border-t text-xs font-mono ${
            isDark ? 'border-green-900/50 bg-black/50 text-green-600' : 'border-gray-300 bg-white/50 text-gray-500'
          } backdrop-blur-sm`}>
            <div className="flex justify-between items-center">
              <span>← → : Navigate | ↑ ↓ PgUp/PgDn : Scroll | W : Theme</span>
              <span>{isDark ? 'DARK' : 'LIGHT'} MODE</span>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
}

export default App;
