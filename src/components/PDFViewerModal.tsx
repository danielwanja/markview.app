import { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { Download, ZoomIn, ZoomOut, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { ThemeStyles } from '../app/constants/themes';

// Import react-pdf CSS for text layer and annotation layer support
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerModalProps {
  pdfUrl: string;
  themeStyles: ThemeStyles;
  onClose: () => void;
  onDownload: () => void;
}

type ViewMode = 'fit-width' | 'fit-page';

export function PDFViewerModal({ pdfUrl, themeStyles, onClose, onDownload }: PDFViewerModalProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [viewMode, setViewMode] = useState<ViewMode>('fit-width');
  const [containerWidth, setContainerWidth] = useState<number>(800);
  const [loading, setLoading] = useState<boolean>(true);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  useEffect(() => {
    const handleResize = () => {
      const container = document.getElementById('pdf-main-viewer');
      if (container) {
        // On mobile, use more of the available width
        const isMobileView = window.innerWidth < 768;
        const padding = isMobileView ? 16 : 40;
        setContainerWidth(container.clientWidth - padding);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else if (e.key === 'ArrowRight' && currentPage < numPages) {
        setCurrentPage(currentPage + 1);
      } else if (e.key === '+' || e.key === '=') {
        handleZoomIn();
      } else if (e.key === '-') {
        handleZoomOut();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, numPages, scale]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setLoading(false);
  };

  // Minimum swipe distance (in px) to trigger navigation
  const minSwipeDistance = 50;

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && currentPage < numPages) {
      // Swipe left = next page
      setCurrentPage(currentPage + 1);
    } else if (isRightSwipe && currentPage > 1) {
      // Swipe right = previous page
      setCurrentPage(currentPage - 1);
    }

    // Reset touch states
    setTouchStart(null);
    setTouchEnd(null);
  };

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.2, 3.0));
    setViewMode('fit-width');
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.2, 0.5));
    setViewMode('fit-width');
  };

  const getPageWidth = () => {
    if (viewMode === 'fit-width') {
      return containerWidth * scale;
    }
    return undefined;
  };

  const getPageHeight = () => {
    if (viewMode === 'fit-page') {
      return (window.innerHeight - 180) * scale;
    }
    return undefined;
  };

  const handleItemClick = ({ pageNumber, pageIndex }: { pageNumber?: string | number; pageIndex?: number }) => {
    // react-pdf may pass pageNumber (1-based) or pageIndex (0-based)
    // This handler suppresses warnings about internal links in the PDF viewer
    // Note: TOC links work in downloaded PDFs but not in the in-app viewer
    // because react-pdf only renders one page at a time
    let page: number;
    
    if (pageNumber !== undefined) {
      page = typeof pageNumber === 'string' ? parseInt(pageNumber, 10) : pageNumber;
    } else if (pageIndex !== undefined) {
      page = pageIndex + 1; // Convert 0-based index to 1-based page number
    } else {
      return; // No valid page information
    }
    
    if (page >= 1 && page <= numPages) {
      setCurrentPage(page);
      
      // Scroll the main viewer to top when navigating
      const viewer = document.getElementById('pdf-main-viewer');
      if (viewer) {
        viewer.scrollTop = 0;
      }
    }
  };

  const themeBg = themeStyles.classes.includes('bg-black')
    ? 'bg-black/95'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'bg-gray-50/95'
    : 'bg-slate-900/95';

  const themeViewerBg = themeStyles.classes.includes('bg-black')
    ? 'bg-gray-900'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'bg-gray-200'
    : 'bg-slate-800';

  const themeSidebarBg = themeStyles.classes.includes('bg-black')
    ? 'bg-black'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'bg-white'
    : 'bg-slate-900';

  const themeCardBorder = themeStyles.border;

  const themeThumbnailBorder = themeStyles.classes.includes('bg-black')
    ? 'border-green-700'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'border-gray-300'
    : 'border-cyan-700';

  const themeThumbnailActive = themeStyles.classes.includes('bg-black')
    ? 'ring-2 ring-green-500 border-green-500'
    : themeStyles.classes.includes('bg-gray-50')
    ? 'ring-2 ring-blue-600 border-blue-600'
    : 'ring-2 ring-cyan-500 border-cyan-500';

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
    <div className={`fixed inset-0 z-50 ${themeBg} backdrop-blur-sm transition-colors duration-250`}>
      <div className="h-screen flex flex-col">
        <div className={`flex items-center justify-between px-3 md:px-6 py-3 md:py-4 border-b ${themeCardBorder} ${themeSidebarBg} backdrop-blur-sm`}>
          <div>
            <h1 className={`text-lg md:text-xl font-mono font-bold ${themeStyles.title}`}>PDF Viewer</h1>
            <p className={`text-xs md:text-sm font-mono ${themeStyles.textSecondary}`}>
              Page {currentPage} of {numPages}
            </p>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {/* View mode buttons - hidden on mobile */}
            <button
              onClick={() => setViewMode('fit-width')}
              className={`hidden md:block px-3 py-2 rounded-lg border font-mono text-sm font-bold transition-all ${
                viewMode === 'fit-width' ? themeButtonPrimary : themeButtonSecondary
              }`}
            >
              Fit Width
            </button>

            <button
              onClick={() => setViewMode('fit-page')}
              className={`hidden md:block px-3 py-2 rounded-lg border font-mono text-sm font-bold transition-all ${
                viewMode === 'fit-page' ? themeButtonPrimary : themeButtonSecondary
              }`}
            >
              Fit Page
            </button>

            {/* Zoom controls - simplified on mobile */}
            <div className={`flex items-center gap-1 md:gap-2 px-2 md:px-3 py-1 md:py-2 rounded-lg border ${themeCardBorder}`}>
              <button
                onClick={handleZoomOut}
                className={`p-1 rounded hover:opacity-80 transition-opacity ${themeStyles.accent}`}
                aria-label="Zoom out"
              >
                <ZoomOut className="w-3 h-3 md:w-4 md:h-4" />
              </button>
              <span className={`font-mono text-xs md:text-sm ${themeStyles.title} min-w-[2.5rem] md:min-w-[3rem] text-center`}>
                {Math.round(scale * 100)}%
              </span>
              <button
                onClick={handleZoomIn}
                className={`p-1 rounded hover:opacity-80 transition-opacity ${themeStyles.accent}`}
                aria-label="Zoom in"
              >
                <ZoomIn className="w-3 h-3 md:w-4 md:h-4" />
              </button>
            </div>

            {/* Download button - icon only on mobile */}
            <button
              onClick={onDownload}
              className={`px-2 md:px-4 py-2 rounded-lg font-mono font-bold transition-all flex items-center gap-2 ${themeButtonPrimary}`}
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">Download</span>
            </button>

            {/* Close button */}
            <button
              onClick={onClose}
              className={`p-2 rounded-lg border transition-all ${themeButtonSecondary}`}
              aria-label="Close"
            >
              <X className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Thumbnail sidebar - hidden on mobile */}
          <div className={`hidden md:block w-64 border-r ${themeCardBorder} ${themeSidebarBg} overflow-y-auto`}>
            <div className="p-4 space-y-3">
              <Document 
                file={pdfUrl} 
                loading={<div className="text-center text-gray-500 text-xs py-4">Loading thumbnails...</div>}
                onItemClick={handleItemClick}
              >
                {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
                  <div
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`cursor-pointer rounded-lg border-2 overflow-hidden transition-all ${
                      pageNum === currentPage ? themeThumbnailActive : themeThumbnailBorder
                    } hover:opacity-80 mb-3`}
                  >
                    <div className="bg-white">
                      <Page
                        pageNumber={pageNum}
                        width={220}
                        scale={0.8}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />
                    </div>
                    <div className={`px-2 py-1 text-center text-xs font-mono ${themeStyles.textSecondary}`}>
                      Page {pageNum}
                    </div>
                  </div>
                ))}
              </Document>
            </div>
          </div>

          <div 
            className={`flex-1 ${themeViewerBg} overflow-auto`} 
            id="pdf-main-viewer"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div className="min-h-full flex flex-col items-center py-4 md:py-8 px-2 md:px-0">
              {loading && (
                <div className={`text-center py-20 ${themeStyles.textSecondary}`}>
                  <div className="w-12 h-12 border-4 border-current border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="font-mono text-sm md:text-base">Loading PDF...</p>
                </div>
              )}

              <Document
                file={pdfUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                onItemClick={handleItemClick}
                loading=""
                error={
                  <div className={`text-center py-20 ${themeStyles.errorBg} rounded-lg px-8`}>
                    <p className="font-mono text-sm md:text-base">Failed to load PDF</p>
                  </div>
                }
              >
                <div className="bg-white shadow-2xl max-w-full">
                  <Page
                    pageNumber={currentPage}
                    width={getPageWidth()}
                    height={getPageHeight()}
                    renderTextLayer={true}
                    renderAnnotationLayer={true}
                  />
                </div>
              </Document>

              <div className={`flex items-center gap-3 md:gap-4 mt-4 md:mt-6 px-3 md:px-4 py-2 md:py-3 rounded-lg border ${themeCardBorder} ${themeSidebarBg}`}>
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`p-1.5 md:p-2 rounded transition-all ${themeStyles.accent} disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-80`}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
                </button>

                <span className={`font-mono text-xs md:text-sm ${themeStyles.title}`}>
                  Page {currentPage} / {numPages}
                </span>

                <button
                  onClick={() => setCurrentPage(Math.min(numPages, currentPage + 1))}
                  disabled={currentPage === numPages}
                  className={`p-1.5 md:p-2 rounded transition-all ${themeStyles.accent} disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-80`}
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
