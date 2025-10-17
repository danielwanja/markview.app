import { useState, useEffect, useRef } from 'react';
import { FileText } from 'lucide-react';
import { MarkdownRenderer } from './components/MarkdownRenderer';
import { GridView } from './components/GridView';
import { handleZipFile, handleFolderDrop, handleSingleFile, resolveImageReferences } from './utils/fileHandler';
import { splitIntoPages } from './utils/pageSplitter';

function App() {
  const [content, setContent] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(0);
  const [pages, setPages] = useState<string[]>([]);
  const [theme, setTheme] = useState<'dark' | 'light' | 'blue'>('dark');
  const [scrollY, setScrollY] = useState(0);
  const [showGrid, setShowGrid] = useState(false);
  const [gridSelectedIndex, setGridSelectedIndex] = useState(0);
  const [savedPageBeforeGrid, setSavedPageBeforeGrid] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [images, setImages] = useState<Map<string, string>>(new Map());
  const [markdownFiles, setMarkdownFiles] = useState<Array<{name: string; content: string; path: string}>>([]);
  const [marginIndex, setMarginIndex] = useState(0);
  const [showMarginNotification, setShowMarginNotification] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const marginPresets = [
    { width: 'none', label: 'Off', description: 'Full width' },
    { width: '120ch', label: '120ch', description: 'Wide' },
    { width: '90ch', label: '90ch', description: 'Comfortable' },
    { width: '75ch', label: '75ch', description: 'Classic' },
    { width: '60ch', label: '60ch', description: 'Narrow' },
  ];

  useEffect(() => {
    const loadMarkdownFromURL = async () => {
      const path = window.location.pathname;

      if (path.startsWith('/@/')) {
        const encodedUrl = path.substring(3);

        if (!encodedUrl) {
          setError('No file URL provided in the path');
          return;
        }

        let fileUrl = encodedUrl;

        try {
          fileUrl = decodeURIComponent(encodedUrl);
        } catch (e) {
          setError('Invalid URL encoding in path');
          return;
        }

        if (!fileUrl.startsWith('http://') && !fileUrl.startsWith('https://')) {
          setError('File URL must start with http:// or https://');
          return;
        }

        setIsLoading(true);
        setError('');

        try {
          const response = await fetch(fileUrl);

          if (!response.ok) {
            if (response.status === 404) {
              setError(`File not found: ${fileUrl}`);
            } else if (response.status === 403) {
              setError(`Access denied: ${fileUrl}`);
            } else {
              setError(`Failed to load file (HTTP ${response.status}): ${fileUrl}`);
            }
            setIsLoading(false);
            return;
          }

          const contentType = response.headers.get('content-type') || '';
          const urlLower = fileUrl.toLowerCase();
          const isZipFile = urlLower.endsWith('.zip') ||
                           contentType.includes('application/zip') ||
                           contentType.includes('application/x-zip-compressed');

          if (isZipFile) {
            const blob = await response.blob();
            const file = new File([blob], 'downloaded.zip', { type: 'application/zip' });

            try {
              const loadedContent = await handleZipFile(file);

              if (loadedContent.markdownFiles.length === 0) {
                setError('No markdown files found in the ZIP archive');
                setIsLoading(false);
                return;
              }

              setMarkdownFiles(loadedContent.markdownFiles);
              setImages(loadedContent.images);
              setContent(loadedContent.markdownFiles[0].content);
              setIsLoading(false);
            } catch (zipErr) {
              setError(`Error processing ZIP file: ${zipErr instanceof Error ? zipErr.message : 'Unknown error'}`);
              setIsLoading(false);
            }
          } else {
            const text = await response.text();

            if (!text || text.trim().length === 0) {
              setError('The markdown file is empty');
              setIsLoading(false);
              return;
            }

            setContent(text);
            setIsLoading(false);
          }
        } catch (err) {
          if (err instanceof TypeError && err.message.includes('Failed to fetch')) {
            setError(`Network error: Unable to fetch ${fileUrl}. This might be due to CORS restrictions or network connectivity issues.`);
          } else {
            setError(`Error loading file: ${err instanceof Error ? err.message : 'Unknown error'}`);
          }
          setIsLoading(false);
        }
      }
    };

    loadMarkdownFromURL();
  }, []);

  useEffect(() => {
    if (content && markdownFiles.length > 0) {
      const currentFile = markdownFiles[0];
      const resolvedContent = resolveImageReferences(content, currentFile.path, images);
      const pageArray = splitIntoPages(resolvedContent);
      setPages(pageArray);
      setCurrentPage(0);
      setScrollY(0);
    } else if (content) {
      const pageArray = splitIntoPages(content);
      setPages(pageArray);
      setCurrentPage(0);
      setScrollY(0);
    }
  }, [content, markdownFiles, images]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showGrid) {
        return;
      }

      if (e.key === 'f') {
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch((err) => {
            console.error('Error attempting to enable fullscreen:', err);
          });
        } else {
          document.exitFullscreen().catch((err) => {
            console.error('Error attempting to exit fullscreen:', err);
          });
        }
      } else if (e.key === 'h') {
        e.preventDefault();
        window.open('https://markview.app/@/https://n-so.com/assets/markview/user-guide.zip', '_blank');
      } else if (e.key === 'c' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setContent('');
        setPages([]);
        setCurrentPage(0);
        setScrollY(0);
        setImages(new Map());
        setMarkdownFiles([]);
        setError('');
      } else if (e.key === 'm') {
        e.preventDefault();
        setMarginIndex((prev) => (prev + 1) % marginPresets.length);
        setShowMarginNotification(true);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setGridSelectedIndex(currentPage);
        setSavedPageBeforeGrid(currentPage);
        setShowGrid(true);
      } else if (e.key === 'w') {
        setTheme(prev => prev === 'dark' ? 'light' : prev === 'light' ? 'blue' : 'dark');
      } else if (e.key === 'ArrowLeft' && currentPage > 0) {
        setCurrentPage(prev => prev - 1);
        setScrollY(0);
      } else if (e.key === 'ArrowRight' && currentPage < pages.length - 1) {
        setCurrentPage(prev => prev + 1);
        setScrollY(0);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setCurrentPage(0);
        setScrollY(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setCurrentPage(pages.length - 1);
        setScrollY(0);
      } else if (e.key === ' ') {
        e.preventDefault();
        if (currentPage < pages.length - 1) {
          setCurrentPage(prev => prev + 1);
          setScrollY(0);
        }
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
  }, [currentPage, pages.length, showGrid, marginPresets.length]);

  useEffect(() => {
    if (showMarginNotification) {
      const timer = setTimeout(() => {
        setShowMarginNotification(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showMarginNotification]);

  const isDark = theme === 'dark' || theme === 'blue';
  const themeClasses = theme === 'dark'
    ? 'bg-black text-green-400'
    : theme === 'light'
    ? 'bg-gray-50 text-gray-900'
    : 'bg-slate-900 text-cyan-400';
  const themeAccent = theme === 'dark'
    ? 'text-green-500'
    : theme === 'light'
    ? 'text-gray-600'
    : 'text-cyan-500';
  const themeBorder = theme === 'dark'
    ? 'border-green-900/50'
    : theme === 'light'
    ? 'border-gray-300'
    : 'border-cyan-900/50';
  const themeBg = theme === 'dark'
    ? 'bg-black/50'
    : theme === 'light'
    ? 'bg-white/50'
    : 'bg-slate-900/50';
  const themeTextSecondary = theme === 'dark'
    ? 'text-green-600'
    : theme === 'light'
    ? 'text-gray-500'
    : 'text-cyan-600';
  const themeLoadingBorder = theme === 'dark'
    ? 'border-green-500 border-t-transparent'
    : theme === 'light'
    ? 'border-gray-600 border-t-transparent'
    : 'border-cyan-500 border-t-transparent';
  const themeErrorBg = theme === 'dark'
    ? 'bg-red-950/30 border-red-500/50 text-red-400'
    : theme === 'light'
    ? 'bg-red-50 border-red-300 text-red-700'
    : 'bg-red-950/30 border-red-500/50 text-red-400';
  const themeInfoBg = theme === 'dark'
    ? 'bg-green-950/20 border-green-700/30 text-green-500/70'
    : theme === 'light'
    ? 'bg-blue-50 border-blue-200 text-gray-700'
    : 'bg-cyan-950/20 border-cyan-700/30 text-cyan-500/70';
  const themeTitle = theme === 'dark'
    ? 'text-green-400'
    : theme === 'light'
    ? 'text-gray-800'
    : 'text-cyan-400';
  const themeName = theme === 'dark' ? 'DARK' : theme === 'light' ? 'LIGHT' : 'BLUE';

  useEffect(() => {
    setScrollY(0);
  }, [currentPage]);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const items = e.dataTransfer.items;
      const files = e.dataTransfer.files;

      let loadedContent;

      if (items && items.length > 0 && items[0].webkitGetAsEntry) {
        const entry = items[0].webkitGetAsEntry();

        if (entry?.isDirectory) {
          loadedContent = await handleFolderDrop(items);
        } else if (files[0]?.name.endsWith('.zip')) {
          loadedContent = await handleZipFile(files[0]);
        } else if (files[0]?.name.match(/\.(md|markdown)$/i)) {
          loadedContent = await handleSingleFile(files[0]);
        } else {
          throw new Error('Please drop a markdown file (.md), a ZIP file containing markdown files, or a folder with markdown files');
        }
      } else if (files.length > 0) {
        if (files[0].name.endsWith('.zip')) {
          loadedContent = await handleZipFile(files[0]);
        } else if (files[0].name.match(/\.(md|markdown)$/i)) {
          loadedContent = await handleSingleFile(files[0]);
        } else {
          throw new Error('Please drop a markdown file (.md) or a ZIP file containing markdown files');
        }
      } else {
        throw new Error('No valid files detected');
      }

      if (loadedContent.markdownFiles.length === 0) {
        throw new Error('No markdown files found in the dropped content');
      }

      setMarkdownFiles(loadedContent.markdownFiles);
      setImages(loadedContent.images);
      setContent(loadedContent.markdownFiles[0].content);
      setIsLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load files');
      setIsLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${themeClasses}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      {pages.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-screen px-4">
          <FileText className={`w-20 h-20 mb-6 ${themeAccent}`} />
          <h1 className={`text-4xl font-mono mb-4 ${themeTitle}`}>
            MARKVIEW.APP
          </h1>

          {isLoading ? (
            <div className="flex flex-col items-center">
              <div className={`animate-spin rounded-full h-12 w-12 border-4 mb-4 ${themeLoadingBorder}`}></div>
              <p className={`text-lg font-mono text-center max-w-md ${themeAccent}/70`}>
                Loading markdown file...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center max-w-2xl">
              <div className={`mb-6 px-6 py-4 rounded-lg border-2 ${themeErrorBg}`}>
                <p className="text-lg font-mono font-bold mb-2">Error Loading Markdown</p>
                <p className="font-mono text-sm break-words">{error}</p>
              </div>
              <p className={`text-sm font-mono text-center mb-4 ${themeAccent}/70`}>
                You can still drop a markdown file, folder, or ZIP to view it locally
              </p>
            </div>
          ) : (
            <>
              <p className={`text-lg font-mono text-center max-w-md ${themeAccent}/70`}>
                Drop a markdown file, folder, or ZIP archive to begin
              </p>
              <div className={`mt-8 text-sm font-mono space-y-1 ${themeTextSecondary}`}>
                <p>← → Space : Navigate pages</p>
                <p>Home : First page | End : Last page</p>
                <p>Esc : Grid view</p>
                <p>↑ ↓ : Scroll content</p>
                <p>PgUp/PgDn : Scroll faster</p>
                <p>W : Toggle theme</p>
                <p>M : Cycle margins (Off / 120ch / 90ch / 75ch / 60ch)</p>
                <p>F : Fullscreen mode</p>
                <p>H : Open help documentation</p>
                <p>Ctrl+C : Reset application</p>
              </div>
              <div className={`mt-8 px-6 py-4 rounded-lg border max-w-2xl ${themeInfoBg}`}>
                <p className="font-mono text-sm font-bold mb-2">Load from URL:</p>
                <p className="font-mono text-xs break-all">
                  {window.location.origin}/@/&lt;file-url&gt;
                </p>
                <p className="font-mono text-xs mt-2 opacity-70">
                  Supports: .md files or .zip archives
                </p>
                <p className="font-mono text-xs mt-1 opacity-70">
                  Example: {window.location.origin}/@/https://example.com/file.md
                </p>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="flex flex-col h-screen">
          <header className={`px-8 py-4 border-b ${themeBorder} ${themeBg} backdrop-blur-sm`}>
            <div className="flex items-center justify-between">
              <h1 className={`text-2xl font-mono font-bold ${themeTitle}`}>
                MARKVIEW.APP
              </h1>
              <div className={`text-sm font-mono ${themeAccent}`}>
                Page {currentPage + 1} / {pages.length}
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-hidden" ref={contentRef}>
            <div
              className="h-full px-8 py-8 overflow-hidden flex justify-center"
              style={{ transform: `translateY(-${scrollY}px)` }}
            >
              <div
                className="w-full"
                style={{
                  maxWidth: marginPresets[marginIndex].width === 'none' ? 'none' : marginPresets[marginIndex].width
                }}
              >
                <MarkdownRenderer
                  content={pages[currentPage]}
                  isDark={isDark}
                />
              </div>
            </div>
          </main>

          <footer className={`px-8 py-3 border-t text-xs font-mono ${themeBorder} ${themeBg} ${themeTextSecondary} backdrop-blur-sm`}>
            <div className="flex justify-between items-center">
              <span>← → Space : Navigate | Home/End : First/Last | Esc : Grid | ↑ ↓ PgUp/PgDn : Scroll | W : Theme | M : Margins | F : Fullscreen | H : Help | Ctrl+C : Reset</span>
              <span>{themeName} MODE</span>
            </div>
          </footer>

          {showMarginNotification && (
            <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 animate-in fade-in duration-200">
              <div className={`px-8 py-4 rounded-lg border-2 ${themeBorder} ${themeBg} backdrop-blur-md shadow-2xl`}>
                <p className={`text-lg font-mono font-bold ${themeTitle}`}>
                  Margins: {marginPresets[marginIndex].label}
                  <span className={`ml-3 text-sm ${themeTextSecondary}`}>
                    ({marginIndex + 1}/{marginPresets.length})
                  </span>
                </p>
                <p className={`text-sm font-mono mt-1 ${themeAccent}/70`}>
                  {marginPresets[marginIndex].description} — press M again
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {showGrid && pages.length > 0 && (
        <GridView
          pages={pages}
          isDark={theme !== 'light'}
          theme={theme}
          currentPage={currentPage}
          selectedIndex={gridSelectedIndex}
          onNavigate={(index) => setGridSelectedIndex(index)}
          onSelect={(index) => {
            setCurrentPage(index);
            setScrollY(0);
            setShowGrid(false);
          }}
          onClose={() => {
            setCurrentPage(savedPageBeforeGrid);
            setScrollY(0);
            setShowGrid(false);
          }}
        />
      )}
    </div>
  );
}

export default App;
