import { useState, useEffect, useRef } from 'react';
import { MarkdownRenderer, parseMarkdown } from './components/MarkdownRenderer';
import { GridView } from './components/GridView';
import { AICreatorMode } from './components/AICreatorMode';
import { PDFConfigModal } from './components/PDFConfigModal';
import { PDFViewerModal } from './components/PDFViewerModal';
import { handleZipFile, handleFolderDrop, handleSingleFile, resolveImageReferences } from './utils/fileHandler';
import { splitIntoPages } from './utils/pageSplitter';
import { generatePDF } from './utils/pdfGenerator';
import { PDFConfig } from './types/pdf';

// App-specific components
import { WelcomeScreen } from './app/components/WelcomeScreen';
import { Header } from './app/components/Header';
import { Footer } from './app/components/Footer';
import { MobileMenu } from './app/components/MobileMenu';
import { MobileHelp } from './app/components/MobileHelp';
import { MobileToolbar } from './app/components/MobileToolbar';
import { MarginNotification } from './app/components/MarginNotification';

// Custom hooks
import { useTheme } from './app/hooks/useTheme';
import { useMargins } from './app/hooks/useMargins';
import { useMobileDetection } from './app/hooks/useMobileDetection';
import { useTouchGestures } from './app/hooks/useTouchGestures';
import { useKeyboardShortcuts } from './app/hooks/useKeyboardShortcuts';
import { useMarkdownLoader } from './app/hooks/useMarkdownLoader';
import { useTitleExtraction } from './app/hooks/useTitleExtraction';

function App() {
  // Content state
  const [content, setContent] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(0);
  const [pages, setPages] = useState<string[]>([]);

  // UI state
  const [codeWrap, setCodeWrap] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [gridSelectedIndex, setGridSelectedIndex] = useState(0);
  const [savedPageBeforeGrid, setSavedPageBeforeGrid] = useState(0);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showMobileHelp, setShowMobileHelp] = useState(false);
  const [toolbarVisible, setToolbarVisible] = useState(true);
  const [showAIMode, setShowAIMode] = useState(false);
  const [headerHovered, setHeaderHovered] = useState(false);

  // PDF state
  const [showPDFConfig, setShowPDFConfig] = useState(false);
  const [showPDFViewer, setShowPDFViewer] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [pdfProgress, setPdfProgress] = useState(0);

  // API key state
  const [aiApiKey, setAiApiKey] = useState<string>(() => {
    return localStorage.getItem('markview_openai_api_key') || '';
  });

  // Refs
  const contentRef = useRef<HTMLDivElement>(null);

  // Custom hooks
  const { theme, themeStyles, isDark, cycleTheme } = useTheme('dark');
  const { marginIndex, currentMargin, showNotification, cycleMargin } = useMargins();
  const isMobile = useMobileDetection();
  const {
    isLoading,
    error,
    images,
    markdownFiles,
    setIsLoading,
    setError,
    setImages,
    setMarkdownFiles,
  } = useMarkdownLoader();

  const firstPageTitle = useTitleExtraction(pages);

  // Handle page changes and reset scroll
  useEffect(() => {
    const mainElement = contentRef.current;
    if (mainElement) {
      mainElement.scrollTop = 0;
    }
  }, [currentPage]);

  // Split content into pages when it changes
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

  // Set initial content from markdown loader
  useEffect(() => {
    if (markdownFiles.length > 0 && !content) {
      setContent(markdownFiles[0].content);
    }
  }, [markdownFiles, content]);

  // Touch gestures handler
  const { handleTouchStart, handleTouchEnd } = useTouchGestures({
    isMobile,
    pages,
    currentPage,
    toolbarVisible,
    onPageChange: setCurrentPage,
    onToolbarToggle: setToolbarVisible,
  });

  // Reset handler
  const handleReset = () => {
    setContent('');
    setPages([]);
    setCurrentPage(0);
    setImages(new Map());
    setMarkdownFiles([]);
    setError('');
  };

  // Grid open handler
  const handleGridOpen = () => {
    setGridSelectedIndex(currentPage);
    setSavedPageBeforeGrid(currentPage);
    setShowGrid(true);
  };

  // PDF generation handler
  const handlePDFGenerate = async (config: PDFConfig) => {
    setPdfGenerating(true);
    setPdfProgress(0);

    try {
      // Convert markdown pages to HTML pages
      const htmlPages = pages.map(page => parseMarkdown(page));
      
      const result = await generatePDF({
        pages: htmlPages,
        config,
        theme,
        onProgress: (progress) => {
          setPdfProgress(progress);
          console.log(`PDF generation progress: ${progress}%`);
        },
      });

      setPdfUrl(result.url);
      setShowPDFConfig(false);
      setShowPDFViewer(true);
    } catch (error) {
      console.error('PDF generation error:', error);
      alert(error instanceof Error ? error.message : 'Failed to generate PDF');
    } finally {
      setPdfGenerating(false);
      setPdfProgress(0);
    }
  };

  // PDF download handler
  const handlePDFDownload = () => {
    if (!pdfUrl) return;

    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = `${firstPageTitle || 'presentation'}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // PDF viewer close handler
  const handlePDFClose = () => {
    setShowPDFViewer(false);
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl('');
    }
  };

  // Cleanup PDF URL on unmount
  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    currentPage,
    pagesLength: pages.length,
    showGrid,
    showAIMode,
    showPDFConfig,
    showPDFViewer,
    contentRef,
    onPageChange: setCurrentPage,
    onGridOpen: handleGridOpen,
    onAIModeOpen: () => setShowAIMode(true),
    onPDFConfigOpen: () => setShowPDFConfig(true),
    onThemeToggle: cycleTheme,
    onCodeWrapToggle: () => setCodeWrap(prev => !prev),
    onMarginCycle: cycleMargin,
    onReset: handleReset,
  });

  // File drop handler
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

  // File select handler for mobile
  const handleFileSelect = async (file: File) => {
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
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${themeStyles.classes}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      {pages.length === 0 ? (
        <WelcomeScreen
          isMobile={isMobile}
          isLoading={isLoading}
          error={error}
          themeStyles={themeStyles}
          onAIModeOpen={() => setShowAIMode(true)}
          onFileSelect={handleFileSelect}
        />
      ) : (
        <div
          className="flex flex-col h-screen"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <Header
            isMobile={isMobile}
            currentPage={currentPage}
            pagesLength={pages.length}
            firstPageTitle={firstPageTitle}
            headerHovered={headerHovered}
            themeStyles={themeStyles}
            onMenuOpen={() => setShowMobileMenu(true)}
            onAIModeOpen={() => setShowAIMode(true)}
            onHeaderHover={setHeaderHovered}
          />

          <main className="flex-1 overflow-y-auto overflow-x-hidden" ref={contentRef}>
            <div className="px-4 md:px-8 py-4 md:py-8 flex justify-center">
              <div
                className="w-full"
                style={{
                  maxWidth: currentMargin.width === 'none' ? 'none' : currentMargin.width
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

          {!isMobile && <Footer themeStyles={themeStyles} codeWrap={codeWrap} />}

          {isMobile && toolbarVisible && (
            <MobileToolbar
              currentPage={currentPage}
              pagesLength={pages.length}
              themeStyles={themeStyles}
              visible={toolbarVisible}
              onNavigateFirst={() => setCurrentPage(0)}
              onNavigatePrev={() => setCurrentPage(prev => prev - 1)}
              onNavigateNext={() => setCurrentPage(prev => prev + 1)}
              onNavigateLast={() => setCurrentPage(pages.length - 1)}
              onGridOpen={handleGridOpen}
            />
          )}

          {showNotification && (
            <MarginNotification
              currentMargin={currentMargin}
              marginIndex={marginIndex}
              themeStyles={themeStyles}
            />
          )}

          {isMobile && showMobileMenu && (
            <MobileMenu
              themeStyles={themeStyles}
              codeWrap={codeWrap}
              marginIndex={marginIndex}
              onClose={() => setShowMobileMenu(false)}
              onThemeToggle={cycleTheme}
              onCodeWrapToggle={() => setCodeWrap(prev => !prev)}
              onMarginCycle={cycleMargin}
              onFullscreen={() => {
                if (document.fullscreenElement) {
                  document.exitFullscreen();
                } else {
                  document.documentElement.requestFullscreen();
                }
              }}
              onHelp={() => setShowMobileHelp(true)}
              onPDFExport={() => setShowPDFConfig(true)}
              onReset={handleReset}
            />
          )}

          {isMobile && showMobileHelp && (
            <MobileHelp
              themeStyles={themeStyles}
              onClose={() => setShowMobileHelp(false)}
            />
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
            setShowAIMode(false);
          }}
          initialContent={content || undefined}
          initialApiKey={aiApiKey}
          onApiKeyChange={setAiApiKey}
        />
      )}

      {showPDFConfig && (
        <PDFConfigModal
          themeStyles={themeStyles}
          onGenerate={handlePDFGenerate}
          onClose={() => setShowPDFConfig(false)}
          isGenerating={pdfGenerating}
          progress={pdfProgress}
        />
      )}

      {showPDFViewer && pdfUrl && (
        <PDFViewerModal
          pdfUrl={pdfUrl}
          themeStyles={themeStyles}
          onClose={handlePDFClose}
          onDownload={handlePDFDownload}
        />
      )}
    </div>
  );
}

export default App;
