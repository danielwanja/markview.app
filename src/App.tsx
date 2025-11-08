import { useState, useEffect, useRef } from 'react';
import { FileText, Menu, X, ChevronLeft, ChevronRight, Grid3x3, Home, ArrowLeft, ArrowRight, Sun, Moon, Maximize, HelpCircle, RotateCcw, Settings, Sparkles } from 'lucide-react';
import { MarkdownRenderer } from './components/MarkdownRenderer';
import { GridView } from './components/GridView';
import { AICreatorMode } from './components/AICreatorMode';
import { handleZipFile, handleFolderDrop, handleSingleFile, resolveImageReferences } from './utils/fileHandler';
import { splitIntoPages } from './utils/pageSplitter';

function App() {
  const [content, setContent] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(0);
  const [pages, setPages] = useState<string[]>([]);
  const [theme, setTheme] = useState<'dark' | 'light' | 'blue'>('dark');
  const [codeWrap, setCodeWrap] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [gridSelectedIndex, setGridSelectedIndex] = useState(0);
  const [savedPageBeforeGrid, setSavedPageBeforeGrid] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [images, setImages] = useState<Map<string, string>>(new Map());
  const [markdownFiles, setMarkdownFiles] = useState<Array<{name: string; content: string; path: string}>>([]);
  const [marginIndex, setMarginIndex] = useState(0);
  const [showMarginNotification, setShowMarginNotification] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showMobileHelp, setShowMobileHelp] = useState(false);
  const [toolbarVisible, setToolbarVisible] = useState(true);
  const [showAIMode, setShowAIMode] = useState(false);
  const [isAIGenerated, setIsAIGenerated] = useState(false);
  const [aiApiKey, setAiApiKey] = useState<string>(() => {
    // Initialize from local storage if available
    return localStorage.getItem('markview_openai_api_key') || '';
  });
  const contentRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);
  const lastScrollY = useRef<number>(0);
  const [headerHovered, setHeaderHovered] = useState(false);
  const [firstPageTitle, setFirstPageTitle] = useState<string>('');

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
    } else if (content) {
      const pageArray = splitIntoPages(content);
      setPages(pageArray);
      setCurrentPage(0);
    }
  }, [content, markdownFiles, images]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when AI Mode is open or when user is typing in input fields
      if (showAIMode || showGrid || pages.length === 0) {
        return;
      }

      // Prevent shortcuts when user is focused on input, textarea, or contentEditable elements
      const target = e.target as HTMLElement;
      if (target && (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      )) {
        return;
      }

      if (e.key === 'r') {
        e.preventDefault();
        setShowAIMode(true);
      } else if (e.key === 'f') {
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
      } else if (e.key === 'c' && e.ctrlKey && !e.metaKey) {
        // CROSS-PLATFORM CTRL+C DETECTION
        // ================================
        // This checks for Ctrl+C on all platforms (Windows, Mac, Linux)
        //
        // Key Detection Logic:
        // - e.ctrlKey: True when Control key is pressed (all platforms)
        // - e.metaKey: True when Command key is pressed on Mac, Windows key on Windows
        // - !e.metaKey: Ensures we DON'T trigger on Cmd+C (Mac's copy shortcut)
        //
        // Why this works:
        // - Windows/Linux: Ctrl+C → ctrlKey=true, metaKey=false ✓ RESET
        // - Mac: Ctrl+C → ctrlKey=true, metaKey=false ✓ RESET
        // - Mac: Cmd+C → ctrlKey=false, metaKey=true ✗ NO RESET (allows normal copy)
        //
        // This ensures Cmd+C on Mac functions normally for copying text
        // while Ctrl+C correctly resets the application on all platforms
        e.preventDefault();
        setContent('');
        setPages([]);
        setCurrentPage(0);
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
      } else if (e.key === 't') {
        setTheme(prev => prev === 'dark' ? 'light' : prev === 'light' ? 'blue' : 'dark');
      } else if (e.key === 'w') {
        setCodeWrap(prev => !prev);
      } else if (e.key === 'ArrowLeft' && currentPage > 0) {
        setCurrentPage(prev => prev - 1);
      } else if (e.key === 'ArrowRight' && currentPage < pages.length - 1) {
        setCurrentPage(prev => prev + 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setCurrentPage(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setCurrentPage(pages.length - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        if (currentPage < pages.length - 1) {
          setCurrentPage(prev => prev + 1);
        }
      } else if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        const mainElement = contentRef.current;
        if (mainElement) {
          const scrollAmount = e.key === 'PageDown' ? mainElement.clientHeight * 0.9 : 100;
          mainElement.scrollBy({
            top: scrollAmount,
            behavior: 'smooth'
          });
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        const mainElement = contentRef.current;
        if (mainElement) {
          const scrollAmount = e.key === 'PageUp' ? mainElement.clientHeight * 0.9 : 100;
          mainElement.scrollBy({
            top: -scrollAmount,
            behavior: 'smooth'
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, pages.length, showGrid, showAIMode]);

  useEffect(() => {
    if (showMarginNotification) {
      const timer = setTimeout(() => {
        setShowMarginNotification(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showMarginNotification]);

  useEffect(() => {
    const checkMobile = () => {
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isSmallScreen = window.innerWidth < 1024;
      setIsMobile(isTouchDevice && isSmallScreen);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isMobile || pages.length === 0) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isMobile || pages.length === 0) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const diffX = touchStartX.current - touchEndX;
    const diffY = touchStartY.current - touchEndY;

    const minSwipeDistance = 50;

    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > minSwipeDistance) {
      if (diffX > 0 && currentPage < pages.length - 1) {
        setCurrentPage(prev => prev + 1);
      } else if (diffX < 0 && currentPage > 0) {
        setCurrentPage(prev => prev - 1);
      }
    } else if (Math.abs(diffY) > minSwipeDistance) {

      if (diffY > 0 && !toolbarVisible) {
        setToolbarVisible(true);
      } else if (diffY < 0 && toolbarVisible) {
        setToolbarVisible(false);
      }
    }
  };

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
    : 'bg-cyan-950/20 border-cyan-700/30 text-cyan-400/70';
  const themeTitle = theme === 'dark'
    ? 'text-green-400'
    : theme === 'light'
    ? 'text-gray-800'
    : 'text-cyan-400';
  const themeName = theme === 'dark' ? 'DARK' : theme === 'light' ? 'LIGHT' : 'BLUE';

  useEffect(() => {
    const mainElement = contentRef.current;
    if (mainElement) {
      mainElement.scrollTop = 0;
    }
  }, [currentPage]);

  // Extract title from first page
  useEffect(() => {
    if (pages.length > 0) {
      const firstPage = pages[0];
      // Look for the first H1 heading
      const h1Match = firstPage.match(/^#\s+(.+)$/m);
      if (h1Match) {
        setFirstPageTitle(h1Match[1].trim());
      } else {
        // If no H1, look for the first heading of any level
        const headingMatch = firstPage.match(/^#{1,6}\s+(.+)$/m);
        if (headingMatch) {
          setFirstPageTitle(headingMatch[1].trim());
        } else {
          // If no heading, use the first non-empty line
          const lines = firstPage.split('\n').filter(line => line.trim().length > 0);
          if (lines.length > 0) {
            setFirstPageTitle(lines[0].trim().substring(0, 50));
          }
        }
      }
    }
  }, [pages]);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const items = e.dataTransfer.items;
      const files = e.dataTransfer.files;

      let loadedContent;

      if (items && items.length > 0 && typeof items[0].webkitGetAsEntry === 'function') {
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
        <div className="relative flex flex-col items-center justify-center min-h-screen px-4">
          {/* Create with AI button - Top Right Corner */}
          <button
            onClick={() => setShowAIMode(true)}
            className="absolute top-6 right-6 flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-mono text-sm font-bold transition-all shadow-lg hover:shadow-purple-500/50"
          >
            <Sparkles className="w-4 h-4" />
            Create with AI
          </button>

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
              <p className={`text-lg font-mono text-center max-w-md px-4 ${themeAccent}/70`}>
                {isMobile ? 'Upload a markdown file or use the URL method below' : 'Drop a markdown file, folder, or ZIP archive to begin'}
              </p>

              {isMobile && (
                <div className="mt-6">
                  <label className={`px-6 py-3 rounded-lg border-2 ${themeBorder} ${themeAccent} cursor-pointer hover:opacity-80 transition-opacity font-mono text-sm font-bold`}>
                    <input
                      type="file"
                      accept=".md,.markdown,.zip"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setIsLoading(true);
                          setError('');
                          try {
                            const loadedContent = file.name.endsWith('.zip')
                              ? await handleZipFile(file)
                              : await handleSingleFile(file);
                            
                            if (loadedContent.markdownFiles.length === 0) {
                              throw new Error('No markdown files found');
                            }
                            
                            setMarkdownFiles(loadedContent.markdownFiles);
                            setImages(loadedContent.images);
                            setContent(loadedContent.markdownFiles[0].content);
                          } catch (err) {
                            setError(err instanceof Error ? err.message : 'Failed to load file');
                          } finally {
                            setIsLoading(false);
                          }
                        }
                      }}
                    />
                    Choose File
                  </label>
                </div>
              )}

              {isMobile ? (
                <div className={`mt-8 text-sm font-mono space-y-2 px-4 ${themeTextSecondary}`}>
                  <p className={`font-bold ${themeTitle}`}>Touch Gestures:</p>
                  <p>Swipe Left/Right : Navigate pages</p>
                  <p>Swipe Up/Down : Scroll content</p>
                  <p>Bottom Toolbar : Quick navigation</p>
                  <p>Menu (☰) : Settings & options</p>
                  <p>Grid Icon : View all pages</p>
                </div>
              ) : (
                <div className={`mt-8 text-sm font-mono space-y-1 ${themeTextSecondary}`}>
                  <p>← → Space : Navigate pages</p>
                  <p>Home : First page | End : Last page</p>
                  <p>Esc : Grid view</p>
                  <p>↑ ↓ : Scroll content</p>
                  <p>PgUp/PgDn : Scroll faster</p>
                  <p>T : Toggle theme</p>
                  <p>W : Wrap code</p>
                  <p>M : Cycle margins (Off / 120ch / 90ch / 75ch / 60ch)</p>
                  <p>F : Fullscreen mode</p>
                  <p>H : Open help documentation</p>
                  <p>R : Refine with AI</p>
                  <p>Ctrl+C : Reset application</p>
                </div>
              )}

              <div className={`mt-8 px-6 py-4 rounded-lg border max-w-2xl mx-4 ${themeInfoBg}`}>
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
                    className={`${themeAccent} hover:opacity-80 underline transition-opacity break-all`}
                  >
                    https://markview.app/@/https://n-so.com/assets/markview/user-guide.zip
                  </a>
                </p>
              </div>

              <footer className={`mt-12 mb-6 text-center font-mono text-xs ${themeTextSecondary}`}>
                by <a
                  href="https://n-so.com/"
                  className={`${themeAccent} hover:opacity-80 underline transition-opacity`}
                >
                  Nouvelles Solutions, Inc.
                </a>
              </footer>
            </>
          )}
        </div>
      ) : (
        <div
          className="flex flex-col h-screen"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <header 
            className={`px-4 md:px-8 py-3 md:py-4 border-b ${themeBorder} ${themeBg} backdrop-blur-sm ${isMobile ? 'flex items-center justify-between' : ''}`}
            onMouseEnter={() => setHeaderHovered(true)}
            onMouseLeave={() => setHeaderHovered(false)}
          >
            {isMobile ? (
              <>
                <button
                  onClick={() => setShowMobileMenu(true)}
                  className={`p-2 rounded ${themeAccent} hover:opacity-80 transition-opacity`}
                  aria-label="Menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <h1 className={`text-lg font-mono font-bold ${themeTitle} transition-opacity duration-300`}>
                  {currentPage > 0 && !headerHovered && firstPageTitle ? (
                    <span className="opacity-100">{firstPageTitle}</span>
                  ) : (
                    <span className="opacity-100">MARKVIEW.APP</span>
                  )}
                </h1>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowAIMode(true)}
                    className={`p-2 rounded bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white transition-all duration-300 ${
                      currentPage > 0 && !headerHovered ? 'opacity-0 pointer-events-none' : 'opacity-100'
                    }`}
                    aria-label="Refine with AI"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                  <div className={`text-xs font-mono ${themeAccent}`}>
                    {currentPage + 1}/{pages.length}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between">
                <h1 className={`text-2xl font-mono font-bold ${themeTitle} transition-opacity duration-300`}>
                  {currentPage > 0 && !headerHovered && firstPageTitle ? (
                    <span className="opacity-100">{firstPageTitle}</span>
                  ) : (
                    <span className="opacity-100">MARKVIEW.APP</span>
                  )}
                </h1>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowAIMode(true)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-mono text-sm font-bold transition-all duration-300 shadow-lg hover:shadow-purple-500/50 ${
                      currentPage > 0 && !headerHovered ? 'opacity-0 pointer-events-none' : 'opacity-100'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    Refine with AI
                  </button>
                  <div className={`text-sm font-mono ${themeAccent}`}>
                    Page {currentPage + 1} / {pages.length}
                  </div>
                </div>
              </div>
            )}
          </header>

          <main className="flex-1 overflow-y-auto overflow-x-hidden" ref={contentRef}>
            <div className="px-4 md:px-8 py-4 md:py-8 flex justify-center">
              <div
                className="w-full"
                style={{
                  maxWidth: marginPresets[marginIndex].width === 'none' ? 'none' : marginPresets[marginIndex].width
                }}
              >
                <MarkdownRenderer
                  content={pages[currentPage]}
                  isDark={isDark}
                  theme={theme}
                  codeWrap={codeWrap}
                />
              </div>
            </div>
          </main>

          {!isMobile && (
            <footer className={`px-8 py-3 border-t text-xs font-mono ${themeBorder} ${themeBg} ${themeTextSecondary} backdrop-blur-sm`}>
              <div className="flex justify-between items-center">
                <span>← → Space : Navigate | Home/End : First/Last | Esc : Grid | ↑ ↓ PgUp/PgDn : Scroll | T : Theme | W : Wrap Code | M : Margins | F : Fullscreen | H : Help | R : Refine with AI | Ctrl+C : Reset</span>
                <div className="flex items-center gap-4">
                  <span>{themeName} MODE</span>
                  {codeWrap && <span className={`${themeAccent} font-bold`}>WRAP ON</span>}
                </div>
              </div>
            </footer>
          )}

          {isMobile && toolbarVisible && (
            <div className={`fixed bottom-0 left-0 right-0 border-t ${themeBorder} ${themeBg} backdrop-blur-md transition-transform duration-300 ${toolbarVisible ? 'translate-y-0' : 'translate-y-full'}`}>
              <div className="flex items-center justify-around px-4 py-3">
                <button
                  onClick={() => {
                    if (currentPage > 0) {
                      setCurrentPage(0);
                    }
                  }}
                  className={`p-2 rounded ${themeAccent} hover:opacity-80 transition-opacity disabled:opacity-30`}
                  disabled={currentPage === 0}
                  aria-label="First page"
                >
                  <Home className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    if (currentPage > 0) {
                      setCurrentPage(prev => prev - 1);
                    }
                  }}
                  className={`p-2 rounded ${themeAccent} hover:opacity-80 transition-opacity disabled:opacity-30`}
                  disabled={currentPage === 0}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={() => {
                    setGridSelectedIndex(currentPage);
                    setSavedPageBeforeGrid(currentPage);
                    setShowGrid(true);
                  }}
                  className={`p-2 rounded ${themeAccent} hover:opacity-80 transition-opacity`}
                  aria-label="Grid view"
                >
                  <Grid3x3 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    if (currentPage < pages.length - 1) {
                      setCurrentPage(prev => prev + 1);
                    }
                  }}
                  className={`p-2 rounded ${themeAccent} hover:opacity-80 transition-opacity disabled:opacity-30`}
                  disabled={currentPage === pages.length - 1}
                  aria-label="Next page"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
                <button
                  onClick={() => {
                    if (currentPage < pages.length - 1) {
                      setCurrentPage(pages.length - 1);
                    }
                  }}
                  className={`p-2 rounded ${themeAccent} hover:opacity-80 transition-opacity disabled:opacity-30`}
                  disabled={currentPage === pages.length - 1}
                  aria-label="Last page"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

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

          {isMobile && showMobileMenu && (
            <div className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center">
              <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => setShowMobileMenu(false)}
              />
              <div className={`relative w-full md:w-96 rounded-t-2xl md:rounded-2xl ${themeBg} border-t md:border ${themeBorder} p-6 max-h-[80vh] overflow-y-auto`}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className={`text-xl font-mono font-bold ${themeTitle}`}>Settings</h2>
                  <button
                    onClick={() => setShowMobileMenu(false)}
                    className={`p-2 rounded ${themeAccent} hover:opacity-80`}
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <button
                    onClick={() => {
                      setTheme(prev => prev === 'dark' ? 'light' : prev === 'light' ? 'blue' : 'dark');
                      setShowMobileMenu(false);
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeBorder} hover:opacity-80 transition-opacity`}
                  >
                    <span className={`font-mono ${themeTitle}`}>Theme</span>
                    <span className={`font-mono text-sm ${themeAccent}`}>{themeName}</span>
                  </button>

                  <button
                    onClick={() => {
                      setCodeWrap(prev => !prev);
                      setShowMobileMenu(false);
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeBorder} hover:opacity-80 transition-opacity`}
                  >
                    <span className={`font-mono ${themeTitle}`}>Wrap Code</span>
                    <span className={`font-mono text-sm ${themeAccent}`}>{codeWrap ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setMarginIndex((prev) => (prev + 1) % marginPresets.length);
                      setShowMarginNotification(true);
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeBorder} hover:opacity-80 transition-opacity`}
                  >
                    <span className={`font-mono ${themeTitle}`}>Margins</span>
                    <span className={`font-mono text-sm ${themeAccent}`}>{marginPresets[marginIndex].label}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (document.fullscreenElement) {
                        document.exitFullscreen();
                      } else {
                        document.documentElement.requestFullscreen();
                      }
                      setShowMobileMenu(false);
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeBorder} hover:opacity-80 transition-opacity`}
                  >
                    <span className={`font-mono ${themeTitle}`}>Fullscreen</span>
                    <Maximize className={`w-5 h-5 ${themeAccent}`} />
                  </button>

                  <button
                    onClick={() => {
                      setShowMobileMenu(false);
                      setShowMobileHelp(true);
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeBorder} hover:opacity-80 transition-opacity`}
                  >
                    <span className={`font-mono ${themeTitle}`}>Help</span>
                    <HelpCircle className={`w-5 h-5 ${themeAccent}`} />
                  </button>

                  <button
                    onClick={() => {
                      setPages([]);
                      setCurrentPage(0);
                      setContent('');
                      setImages(new Map());
                      setMarkdownFiles([]);
                      setError('');
                      setShowMobileMenu(false);
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-lg border ${themeBorder} hover:opacity-80 transition-opacity`}
                  >
                    <span className={`font-mono ${themeTitle}`}>Reset</span>
                    <RotateCcw className={`w-5 h-5 ${themeAccent}`} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {isMobile && showMobileHelp && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => setShowMobileHelp(false)}
              />
              <div className={`relative w-full max-w-lg rounded-2xl ${themeBg} border ${themeBorder} p-6 max-h-[80vh] overflow-y-auto`}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className={`text-xl font-mono font-bold ${themeTitle}`}>Touch Gestures</h2>
                  <button
                    onClick={() => setShowMobileHelp(false)}
                    className={`p-2 rounded ${themeAccent} hover:opacity-80`}
                    aria-label="Close help"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className={`space-y-4 font-mono text-sm ${themeTextSecondary}`}>
                  <div>
                    <p className={`font-bold mb-1 ${themeTitle}`}>Swipe Left/Right</p>
                    <p>Navigate to next/previous page</p>
                  </div>
                  <div>
                    <p className={`font-bold mb-1 ${themeTitle}`}>Swipe Up/Down</p>
                    <p>Scroll content up/down</p>
                  </div>
                  <div>
                    <p className={`font-bold mb-1 ${themeTitle}`}>Bottom Toolbar</p>
                    <p>Quick access to navigation and grid view</p>
                  </div>
                  <div>
                    <p className={`font-bold mb-1 ${themeTitle}`}>Menu Button (Top Left)</p>
                    <p>Access theme, margins, fullscreen, and reset</p>
                  </div>
                  <div>
                    <p className={`font-bold mb-1 ${themeTitle}`}>Grid View</p>
                    <p>Tap grid icon to see all pages at once</p>
                  </div>
                </div>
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
            setShowGrid(false);
          }}
          onClose={() => {
            setCurrentPage(savedPageBeforeGrid);
            setShowGrid(false);
          }}
        />
      )}

      {showAIMode && (
        <AICreatorMode
          onClose={() => setShowAIMode(false)}
          onPreview={(markdown) => {
            setContent(markdown);
            setIsAIGenerated(true);
            setShowAIMode(false);
          }}
          initialContent={content || undefined}
          initialApiKey={aiApiKey}
          onApiKeyChange={setAiApiKey}
        />
      )}
    </div>
  );
}

export default App;
