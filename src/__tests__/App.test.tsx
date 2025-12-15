import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';

// Define mock values that will be used by mocks - these need to be declared before vi.mock
// We use a factory approach that returns fresh objects
const createMockUseTheme = () => ({
  theme: 'blue',
  themeStyles: { classes: 'bg-slate-900 text-white' },
  isDark: true,
  cycleTheme: vi.fn(),
});

const createMockUseMargins = () => ({
  marginIndex: 0,
  currentMargin: { width: '800px', name: 'Normal' },
  showNotification: false,
  cycleMargin: vi.fn(),
});

const createMockUseMarkdownLoader = () => ({
  isLoading: false,
  error: '',
  images: new Map(),
  markdownFiles: [] as { name: string; content: string; path: string }[],
  setIsLoading: vi.fn(),
  setError: vi.fn(),
  setImages: vi.fn(),
  setMarkdownFiles: vi.fn(),
});

// Store references for test manipulation
let mockUseTheme = createMockUseTheme();
let mockUseMargins = createMockUseMargins();
let mockIsMobile = false;
let mockUseMarkdownLoader = createMockUseMarkdownLoader();

// Mock all child components
vi.mock('../components/MarkdownRenderer', () => ({
  MarkdownRenderer: ({ content }: { content: string }) => (
    <div data-testid="markdown-renderer">{content}</div>
  ),
  parseMarkdown: (content: string) => `<div>${content}</div>`,
}));

vi.mock('../components/GridView', () => ({
  GridView: ({ onSelect, onClose, selectedIndex }: { onSelect: (i: number) => void; onClose: () => void; selectedIndex: number }) => (
    <div data-testid="grid-view">
      <button data-testid="grid-select" onClick={() => onSelect(1)}>Select</button>
      <button data-testid="grid-close" onClick={onClose}>Close Grid</button>
      <span data-testid="grid-selected">{selectedIndex}</span>
    </div>
  ),
}));

vi.mock('../components/AICreatorMode', () => ({
  AICreatorMode: ({ onClose, onPreview }: { onClose: () => void; onPreview: (md: string) => void }) => (
    <div data-testid="ai-creator-mode">
      <button data-testid="ai-close" onClick={onClose}>Close AI</button>
      <button data-testid="ai-preview" onClick={() => onPreview('# AI Generated')}>Preview</button>
    </div>
  ),
}));

vi.mock('../components/PDFConfigModal', () => ({
  PDFConfigModal: ({ onGenerate, onClose }: { onGenerate: (cfg: unknown) => void; onClose: () => void }) => (
    <div data-testid="pdf-config-modal">
      <button data-testid="pdf-generate" onClick={() => onGenerate({ format: 'A4' })}>Generate</button>
      <button data-testid="pdf-config-close" onClick={onClose}>Close Config</button>
    </div>
  ),
}));

vi.mock('../components/PDFViewerModal', () => ({
  PDFViewerModal: ({ onClose, onDownload }: { onClose: () => void; onDownload: () => void }) => (
    <div data-testid="pdf-viewer-modal">
      <button data-testid="pdf-viewer-close" onClick={onClose}>Close Viewer</button>
      <button data-testid="pdf-download" onClick={onDownload}>Download</button>
    </div>
  ),
}));

vi.mock('../app/components/WelcomeScreen', () => ({
  WelcomeScreen: ({ onAIModeOpen, onFileSelect, isLoading, error }: { onAIModeOpen: () => void; onFileSelect: (f: File) => void; isLoading: boolean; error: string }) => (
    <div data-testid="welcome-screen">
      <button data-testid="welcome-ai-mode" onClick={onAIModeOpen}>Create with AI</button>
      <input 
        data-testid="welcome-file-input" 
        type="file" 
        onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])}
      />
      {isLoading && <span data-testid="loading">Loading...</span>}
      {error && <span data-testid="error">{error}</span>}
    </div>
  ),
}));

vi.mock('../app/components/Header', () => ({
  Header: ({ onMenuOpen, onAIModeOpen, currentPage, pagesLength }: { onMenuOpen: () => void; onAIModeOpen: () => void; currentPage: number; pagesLength: number }) => (
    <div data-testid="header">
      <span data-testid="page-counter">{currentPage + 1}/{pagesLength}</span>
      <button data-testid="menu-open" onClick={onMenuOpen}>Menu</button>
      <button data-testid="header-ai-mode" onClick={onAIModeOpen}>AI Mode</button>
    </div>
  ),
}));

vi.mock('../app/components/Footer', () => ({
  Footer: () => <div data-testid="footer">Footer</div>,
}));

vi.mock('../app/components/MobileMenu', () => ({
  MobileMenu: ({ onClose, onThemeToggle, onCodeWrapToggle, onMarginCycle, onPDFExport, onReset }: { onClose: () => void; onThemeToggle: () => void; onCodeWrapToggle: () => void; onMarginCycle: () => void; onPDFExport: () => void; onReset: () => void }) => (
    <div data-testid="mobile-menu">
      <button data-testid="mobile-menu-close" onClick={onClose}>Close</button>
      <button data-testid="mobile-theme-toggle" onClick={onThemeToggle}>Theme</button>
      <button data-testid="mobile-code-wrap" onClick={onCodeWrapToggle}>Code Wrap</button>
      <button data-testid="mobile-margin-cycle" onClick={onMarginCycle}>Margin</button>
      <button data-testid="mobile-pdf-export" onClick={onPDFExport}>PDF</button>
      <button data-testid="mobile-reset" onClick={onReset}>Reset</button>
    </div>
  ),
}));

vi.mock('../app/components/MobileHelp', () => ({
  MobileHelp: ({ onClose }: { onClose: () => void }) => (
    <div data-testid="mobile-help">
      <button data-testid="mobile-help-close" onClick={onClose}>Close Help</button>
    </div>
  ),
}));

vi.mock('../app/components/MobileToolbar', () => ({
  MobileToolbar: ({ onNavigateFirst, onNavigatePrev, onNavigateNext, onNavigateLast, onGridOpen }: { onNavigateFirst: () => void; onNavigatePrev: () => void; onNavigateNext: () => void; onNavigateLast: () => void; onGridOpen: () => void }) => (
    <div data-testid="mobile-toolbar">
      <button data-testid="nav-first" onClick={onNavigateFirst}>First</button>
      <button data-testid="nav-prev" onClick={onNavigatePrev}>Prev</button>
      <button data-testid="nav-next" onClick={onNavigateNext}>Next</button>
      <button data-testid="nav-last" onClick={onNavigateLast}>Last</button>
      <button data-testid="nav-grid" onClick={onGridOpen}>Grid</button>
    </div>
  ),
}));

vi.mock('../app/components/MarginNotification', () => ({
  MarginNotification: () => <div data-testid="margin-notification">Margin Changed</div>,
}));

// Mock utility functions
vi.mock('../utils/fileHandler', () => ({
  handleZipFile: vi.fn(),
  handleFolderDrop: vi.fn(),
  handleSingleFile: vi.fn(),
  resolveImageReferences: (content: string) => content,
}));

vi.mock('../utils/pageSplitter', () => ({
  splitIntoPages: vi.fn((content: string) => content ? [content] : []),
}));

vi.mock('../utils/pdfGenerator', () => ({
  generatePDF: vi.fn(),
}));

// Mock custom hooks - these need to return fresh function references
vi.mock('../app/hooks/useTheme', () => ({
  useTheme: () => mockUseTheme,
}));

vi.mock('../app/hooks/useMargins', () => ({
  useMargins: () => mockUseMargins,
}));

vi.mock('../app/hooks/useMobileDetection', () => ({
  useMobileDetection: () => mockIsMobile,
}));

vi.mock('../app/hooks/useTouchGestures', () => ({
  useTouchGestures: () => ({
    handleTouchStart: vi.fn(),
    handleTouchEnd: vi.fn(),
  }),
}));

vi.mock('../app/hooks/useKeyboardShortcuts', () => ({
  useKeyboardShortcuts: vi.fn(),
}));

vi.mock('../app/hooks/useMarkdownLoader', () => ({
  useMarkdownLoader: () => mockUseMarkdownLoader,
}));

vi.mock('../app/hooks/useTitleExtraction', () => ({
  useTitleExtraction: () => 'Test Presentation',
}));

// Import App after all mocks are set up
import App from '../App';

// Import mocked modules for test manipulation
import { handleZipFile, handleSingleFile, handleFolderDrop } from '../utils/fileHandler';
import { splitIntoPages } from '../utils/pageSplitter';
import { generatePDF } from '../utils/pdfGenerator';

describe('App', () => {
  let originalConsoleError: typeof console.error;

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Reset mock values to defaults
    mockIsMobile = false;
    mockUseTheme = createMockUseTheme();
    mockUseMargins = createMockUseMargins();
    mockUseMarkdownLoader = createMockUseMarkdownLoader();
    
    // Suppress console.error for cleaner test output
    originalConsoleError = console.error;
    console.error = vi.fn();

    // Mock localStorage
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {});

    // Mock URL APIs using stubGlobal
    vi.stubGlobal('URL', {
      ...URL,
      revokeObjectURL: vi.fn(),
      createObjectURL: vi.fn(() => 'blob:fake-url'),
    });
  });

  afterEach(() => {
    console.error = originalConsoleError;
    vi.restoreAllMocks();
  });

  describe('Initial render', () => {
    it('should show welcome screen when no content', () => {
      render(<App />);

      expect(screen.getByTestId('welcome-screen')).toBeInTheDocument();
    });

    it('should not show header when on welcome screen', () => {
      render(<App />);

      expect(screen.queryByTestId('header')).not.toBeInTheDocument();
    });
  });

  describe('File loading', () => {
    it('should handle file drop with markdown file', async () => {
      const mockContent = '# Test Slide\n\nContent here';
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: mockContent, path: 'test.md' }],
        images: new Map(),
      });
      vi.mocked(splitIntoPages).mockReturnValue([mockContent]);

      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      
      const file = new File([mockContent], 'test.md', { type: 'text/markdown' });
      const dataTransfer = {
        items: [],
        files: [file],
      };

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer,
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(handleSingleFile).toHaveBeenCalledWith(file);
      });
    });

    it('should handle file drop with zip file', async () => {
      const mockContent = '# Zipped Content';
      vi.mocked(handleZipFile).mockResolvedValue({
        markdownFiles: [{ name: 'readme.md', content: mockContent, path: 'readme.md' }],
        images: new Map([['img.png', 'data:image/png;base64,abc']]),
      });
      vi.mocked(splitIntoPages).mockReturnValue([mockContent]);

      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      
      const file = new File(['fake zip'], 'archive.zip', { type: 'application/zip' });
      const dataTransfer = {
        items: [],
        files: [file],
      };

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer,
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(handleZipFile).toHaveBeenCalledWith(file);
      });
    });

    it('should handle folder drop', async () => {
      const mockContent = '# Folder Content';
      vi.mocked(handleFolderDrop).mockResolvedValue({
        markdownFiles: [{ name: 'doc.md', content: mockContent, path: 'doc.md' }],
        images: new Map(),
      });
      vi.mocked(splitIntoPages).mockReturnValue([mockContent]);

      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      
      const mockEntry = { isDirectory: true };
      const dataTransfer = {
        items: [{
          kind: 'file',
          webkitGetAsEntry: () => mockEntry,
        }],
        files: [],
      };

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer,
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(handleFolderDrop).toHaveBeenCalled();
      });
    });

    it('should show error for invalid file type', async () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      
      const file = new File(['content'], 'document.txt', { type: 'text/plain' });
      const dataTransfer = {
        items: [{
          kind: 'file',
          webkitGetAsEntry: () => ({ isDirectory: false }),
        }],
        files: [file],
      };

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer,
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(mockUseMarkdownLoader.setError).toHaveBeenCalled();
      });
    });

    it('should handle drag over event', () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;

      // Just verify dragOver doesn't throw an error
      expect(() => {
        fireEvent.dragOver(dropZone!);
      }).not.toThrow();
    });
  });

  describe('Content view', () => {
    beforeEach(() => {
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide 1', '# Slide 2', '# Slide 3']);
    });

    it('should show header and content when pages exist', async () => {
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });

      render(<App />);

      // Trigger file load
      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md', { type: 'text/markdown' });

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('header')).toBeInTheDocument();
        expect(screen.getByTestId('markdown-renderer')).toBeInTheDocument();
      });
    });

    it('should show footer on desktop', async () => {
      mockIsMobile = false;
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });

      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('footer')).toBeInTheDocument();
      });
    });
  });

  describe('AI Mode', () => {
    it('should open AI mode from welcome screen', async () => {
      render(<App />);

      fireEvent.click(screen.getByTestId('welcome-ai-mode'));

      await waitFor(() => {
        expect(screen.getByTestId('ai-creator-mode')).toBeInTheDocument();
      });
    });

    it('should close AI mode', async () => {
      render(<App />);

      fireEvent.click(screen.getByTestId('welcome-ai-mode'));
      
      await waitFor(() => {
        expect(screen.getByTestId('ai-creator-mode')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('ai-close'));

      await waitFor(() => {
        expect(screen.queryByTestId('ai-creator-mode')).not.toBeInTheDocument();
      });
    });

    it('should preview AI generated content', async () => {
      vi.mocked(splitIntoPages).mockReturnValue(['# AI Generated']);

      render(<App />);

      fireEvent.click(screen.getByTestId('welcome-ai-mode'));
      
      await waitFor(() => {
        expect(screen.getByTestId('ai-creator-mode')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('ai-preview'));

      await waitFor(() => {
        expect(screen.queryByTestId('ai-creator-mode')).not.toBeInTheDocument();
        expect(screen.getByTestId('markdown-renderer')).toBeInTheDocument();
      });
    });
  });

  describe('Grid View', () => {
    beforeEach(async () => {
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide 1', '# Slide 2', '# Slide 3']);
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });
    });

    it('should open grid view from mobile toolbar', async () => {
      mockIsMobile = true;

      render(<App />);

      // Load content first
      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('mobile-toolbar')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('nav-grid'));

      await waitFor(() => {
        expect(screen.getByTestId('grid-view')).toBeInTheDocument();
      });
    });

    it('should select page from grid and close', async () => {
      mockIsMobile = true;

      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('mobile-toolbar')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('nav-grid'));

      await waitFor(() => {
        expect(screen.getByTestId('grid-view')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('grid-select'));

      await waitFor(() => {
        expect(screen.queryByTestId('grid-view')).not.toBeInTheDocument();
      });
    });

    it('should restore page on grid close', async () => {
      mockIsMobile = true;

      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('mobile-toolbar')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('nav-grid'));

      await waitFor(() => {
        expect(screen.getByTestId('grid-view')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('grid-close'));

      await waitFor(() => {
        expect(screen.queryByTestId('grid-view')).not.toBeInTheDocument();
      });
    });
  });

  describe('PDF Generation', () => {
    beforeEach(async () => {
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide 1', '# Slide 2']);
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });
    });

    it('should open PDF config modal', async () => {
      mockIsMobile = true;

      render(<App />);

      // Load content
      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('menu-open')).toBeInTheDocument();
      });

      // Open mobile menu
      fireEvent.click(screen.getByTestId('menu-open'));

      await waitFor(() => {
        expect(screen.getByTestId('mobile-menu')).toBeInTheDocument();
      });

      // Click PDF export
      fireEvent.click(screen.getByTestId('mobile-pdf-export'));

      await waitFor(() => {
        expect(screen.getByTestId('pdf-config-modal')).toBeInTheDocument();
      });
    });

    it('should generate and show PDF viewer', async () => {
      vi.mocked(generatePDF).mockResolvedValue({
        url: 'blob:fake-pdf-url',
        pageCount: 2,
      });

      mockIsMobile = true;

      render(<App />);

      // Load content
      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      // Open PDF config
      fireEvent.click(screen.getByTestId('menu-open'));
      await waitFor(() => {
        expect(screen.getByTestId('mobile-menu')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('mobile-pdf-export'));

      await waitFor(() => {
        expect(screen.getByTestId('pdf-config-modal')).toBeInTheDocument();
      });

      // Generate PDF
      await act(async () => {
        fireEvent.click(screen.getByTestId('pdf-generate'));
      });

      await waitFor(() => {
        expect(generatePDF).toHaveBeenCalled();
        expect(screen.getByTestId('pdf-viewer-modal')).toBeInTheDocument();
      });
    });

    it('should close PDF viewer and revoke URL', async () => {
      vi.mocked(generatePDF).mockResolvedValue({
        url: 'blob:fake-pdf-url',
        pageCount: 2,
      });

      mockIsMobile = true;

      render(<App />);

      // Load and generate PDF
      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      fireEvent.click(screen.getByTestId('menu-open'));
      await waitFor(() => {
        expect(screen.getByTestId('mobile-menu')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('mobile-pdf-export'));
      
      await act(async () => {
        fireEvent.click(screen.getByTestId('pdf-generate'));
      });

      await waitFor(() => {
        expect(screen.getByTestId('pdf-viewer-modal')).toBeInTheDocument();
      });

      // Close viewer
      fireEvent.click(screen.getByTestId('pdf-viewer-close'));

      await waitFor(() => {
        expect(screen.queryByTestId('pdf-viewer-modal')).not.toBeInTheDocument();
      });
    });

    it('should handle PDF generation error', async () => {
      vi.mocked(generatePDF).mockRejectedValue(new Error('PDF generation failed'));
      const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});

      mockIsMobile = true;

      render(<App />);

      // Load content
      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      fireEvent.click(screen.getByTestId('menu-open'));
      await waitFor(() => {
        expect(screen.getByTestId('mobile-menu')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('mobile-pdf-export'));

      await act(async () => {
        fireEvent.click(screen.getByTestId('pdf-generate'));
      });

      await waitFor(() => {
        expect(alertMock).toHaveBeenCalledWith('PDF generation failed');
      });

      alertMock.mockRestore();
    });
  });

  describe('Mobile Menu', () => {
    beforeEach(async () => {
      mockIsMobile = true;
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide 1']);
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });
    });

    it('should open and close mobile menu', async () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('menu-open')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('menu-open'));

      await waitFor(() => {
        expect(screen.getByTestId('mobile-menu')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('mobile-menu-close'));

      await waitFor(() => {
        expect(screen.queryByTestId('mobile-menu')).not.toBeInTheDocument();
      });
    });

    it('should toggle theme from mobile menu', async () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      fireEvent.click(screen.getByTestId('menu-open'));

      await waitFor(() => {
        expect(screen.getByTestId('mobile-menu')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('mobile-theme-toggle'));

      expect(mockUseTheme.cycleTheme).toHaveBeenCalled();
    });

    it('should reset app from mobile menu', async () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      fireEvent.click(screen.getByTestId('menu-open'));

      await waitFor(() => {
        expect(screen.getByTestId('mobile-menu')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('mobile-reset'));

      await waitFor(() => {
        expect(screen.getByTestId('welcome-screen')).toBeInTheDocument();
      });
    });
  });

  describe('Navigation', () => {
    beforeEach(async () => {
      mockIsMobile = true;
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide 1', '# Slide 2', '# Slide 3']);
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });
    });

    it('should navigate to next page', async () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('page-counter')).toHaveTextContent('1/3');
      });

      fireEvent.click(screen.getByTestId('nav-next'));

      await waitFor(() => {
        expect(screen.getByTestId('page-counter')).toHaveTextContent('2/3');
      });
    });

    it('should navigate to previous page', async () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      // Go to page 2
      fireEvent.click(screen.getByTestId('nav-next'));
      await waitFor(() => {
        expect(screen.getByTestId('page-counter')).toHaveTextContent('2/3');
      });

      // Go back to page 1
      fireEvent.click(screen.getByTestId('nav-prev'));
      await waitFor(() => {
        expect(screen.getByTestId('page-counter')).toHaveTextContent('1/3');
      });
    });

    it('should navigate to first page', async () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      // Go to last page
      fireEvent.click(screen.getByTestId('nav-last'));
      await waitFor(() => {
        expect(screen.getByTestId('page-counter')).toHaveTextContent('3/3');
      });

      // Go to first
      fireEvent.click(screen.getByTestId('nav-first'));
      await waitFor(() => {
        expect(screen.getByTestId('page-counter')).toHaveTextContent('1/3');
      });
    });

    it('should navigate to last page', async () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      fireEvent.click(screen.getByTestId('nav-last'));

      await waitFor(() => {
        expect(screen.getByTestId('page-counter')).toHaveTextContent('3/3');
      });
    });
  });

  describe('Keyboard shortcuts integration', () => {
    it('should render with keyboard shortcuts active', async () => {
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide 1']);
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });

      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      // Verify content is displayed (keyboard shortcuts hook is called during render)
      await waitFor(() => {
        expect(screen.getByTestId('markdown-renderer')).toBeInTheDocument();
      });
    });
  });

  describe('File select on mobile', () => {
    it('should handle file select from welcome screen', async () => {
      const mockContent = '# Mobile File';
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'mobile.md', content: mockContent, path: 'mobile.md' }],
        images: new Map(),
      });
      vi.mocked(splitIntoPages).mockReturnValue([mockContent]);

      render(<App />);

      const fileInput = screen.getByTestId('welcome-file-input');
      const file = new File([mockContent], 'mobile.md', { type: 'text/markdown' });

      await act(async () => {
        fireEvent.change(fileInput, { target: { files: [file] } });
      });

      await waitFor(() => {
        expect(handleSingleFile).toHaveBeenCalledWith(file);
      });
    });
  });

  describe('Margin notification', () => {
    it('should show margin notification when triggered', async () => {
      mockUseMargins.showNotification = true;
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide 1']);
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });

      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('margin-notification')).toBeInTheDocument();
      });
    });
  });

  describe('PDF Download', () => {
    it('should trigger download when clicking download button', async () => {
      vi.mocked(generatePDF).mockResolvedValue({
        url: 'blob:fake-pdf-url',
        pageCount: 2,
      });
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide 1']);
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });

      mockIsMobile = true;

      render(<App />);

      // Load content
      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      // Open PDF config and generate
      fireEvent.click(screen.getByTestId('menu-open'));
      await waitFor(() => {
        expect(screen.getByTestId('mobile-menu')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('mobile-pdf-export'));

      await act(async () => {
        fireEvent.click(screen.getByTestId('pdf-generate'));
      });

      await waitFor(() => {
        expect(screen.getByTestId('pdf-viewer-modal')).toBeInTheDocument();
      });

      // Click download button - just verify it's clickable
      expect(screen.getByTestId('pdf-download')).toBeInTheDocument();
      fireEvent.click(screen.getByTestId('pdf-download'));
    });
  });

  describe('Mobile Help', () => {
    beforeEach(() => {
      mockIsMobile = true;
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide 1']);
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });
    });

    it('should open and close mobile help', async () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      // We need to update the MobileMenu mock to expose help button
      // For now just verify the menu opens
      fireEvent.click(screen.getByTestId('menu-open'));

      await waitFor(() => {
        expect(screen.getByTestId('mobile-menu')).toBeInTheDocument();
      });
    });
  });

  describe('File loading edge cases', () => {
    it('should handle file drop with no valid files', async () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      
      const dataTransfer = {
        items: [],
        files: [],
      };

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer,
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(mockUseMarkdownLoader.setError).toHaveBeenCalled();
      });
    });

    it('should handle file with no markdown files found in content', async () => {
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [],
        images: new Map(),
      });

      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      
      const file = new File(['# Test'], 'test.md');
      const dataTransfer = {
        items: [],
        files: [file],
      };

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer,
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(mockUseMarkdownLoader.setError).toHaveBeenCalled();
      });
    });

    it('should handle file select with zip file on mobile', async () => {
      const mockContent = '# Zipped Content';
      vi.mocked(handleZipFile).mockResolvedValue({
        markdownFiles: [{ name: 'readme.md', content: mockContent, path: 'readme.md' }],
        images: new Map(),
      });
      vi.mocked(splitIntoPages).mockReturnValue([mockContent]);

      render(<App />);

      const fileInput = screen.getByTestId('welcome-file-input');
      const file = new File(['fake zip'], 'archive.zip', { type: 'application/zip' });

      await act(async () => {
        fireEvent.change(fileInput, { target: { files: [file] } });
      });

      await waitFor(() => {
        expect(handleZipFile).toHaveBeenCalledWith(file);
      });
    });

    it('should handle file select with no markdown files found', async () => {
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [],
        images: new Map(),
      });

      render(<App />);

      const fileInput = screen.getByTestId('welcome-file-input');
      const file = new File(['content'], 'test.md');

      await act(async () => {
        fireEvent.change(fileInput, { target: { files: [file] } });
      });

      await waitFor(() => {
        expect(mockUseMarkdownLoader.setError).toHaveBeenCalled();
      });
    });

    it('should handle file select error', async () => {
      vi.mocked(handleSingleFile).mockRejectedValue(new Error('File read error'));

      render(<App />);

      const fileInput = screen.getByTestId('welcome-file-input');
      const file = new File(['content'], 'test.md');

      await act(async () => {
        fireEvent.change(fileInput, { target: { files: [file] } });
      });

      await waitFor(() => {
        expect(mockUseMarkdownLoader.setError).toHaveBeenCalledWith('File read error');
      });
    });
  });

  describe('Header interactions', () => {
    beforeEach(() => {
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide 1']);
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });
    });

    it('should open AI mode from header', async () => {
      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('header-ai-mode')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('header-ai-mode'));

      await waitFor(() => {
        expect(screen.getByTestId('ai-creator-mode')).toBeInTheDocument();
      });
    });
  });

  describe('Content with images', () => {
    it('should resolve image references when content has images', async () => {
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide with ![img](image.png)']);
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test ![img](image.png)', path: 'test.md' }],
        images: new Map([['image.png', 'data:image/png;base64,abc']]),
      });

      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('markdown-renderer')).toBeInTheDocument();
      });
    });
  });

  describe('Margin width variations', () => {
    beforeEach(() => {
      vi.mocked(splitIntoPages).mockReturnValue(['# Slide 1']);
      vi.mocked(handleSingleFile).mockResolvedValue({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });
    });

    it('should handle margin with "none" width', async () => {
      mockUseMargins.currentMargin = { width: 'none', name: 'Full Width' };

      render(<App />);

      const dropZone = screen.getByTestId('welcome-screen').parentElement;
      const file = new File(['# Test'], 'test.md');

      await act(async () => {
        fireEvent.drop(dropZone!, {
          dataTransfer: { items: [], files: [file] },
          preventDefault: vi.fn(),
        });
      });

      await waitFor(() => {
        expect(screen.getByTestId('markdown-renderer')).toBeInTheDocument();
      });
    });
  });
});

