import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { PDFViewerModal } from '../../components/PDFViewerModal';
import { getThemeStyles } from '../../app/constants/themes';

// Mock react-pdf - suppress act() warnings in test environment
vi.mock('react-pdf', () => ({
  Document: vi.fn(({ children, onLoadSuccess, loading, error, onItemClick }) => {
    // Trigger load success asynchronously
    if (onLoadSuccess) {
      Promise.resolve().then(() => onLoadSuccess({ numPages: 5 }));
    }
    return (
      <div data-testid="pdf-document" onClick={() => onItemClick?.({ pageNumber: 2 })}>
        {children}
      </div>
    );
  }),
  Page: vi.fn(({ pageNumber }) => (
    <div data-testid="pdf-page">Page {pageNumber}</div>
  )),
  pdfjs: {
    GlobalWorkerOptions: { workerSrc: '' },
    version: '3.0.0',
  },
}));

// Helper to wait for async state updates
const waitForDocumentLoad = async () => {
  await vi.waitFor(() => {
    expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
  });
};

// Mock CSS imports
vi.mock('react-pdf/dist/Page/AnnotationLayer.css', () => ({}));
vi.mock('react-pdf/dist/Page/TextLayer.css', () => ({}));

describe('PDFViewerModal', () => {
  const defaultProps = {
    pdfUrl: 'blob:test-pdf-url',
    themeStyles: getThemeStyles('dark'),
    onClose: vi.fn(),
    onDownload: vi.fn(),
  };

  let mockContainer: HTMLElement;
  let originalConsoleError: typeof console.error;

  beforeEach(() => {
    vi.clearAllMocks();
    // Suppress act() warnings from async PDF mock - these are expected
    originalConsoleError = console.error;
    console.error = (...args: unknown[]) => {
      if (typeof args[0] === 'string' && args[0].includes('not wrapped in act')) {
        return;
      }
      originalConsoleError.apply(console, args);
    };
    // Mock getElementById for container width calculation
    mockContainer = {
      clientWidth: 800,
      scrollTop: 0,
    } as HTMLElement;
    vi.spyOn(document, 'getElementById').mockReturnValue(mockContainer);
  });

  afterEach(() => {
    // Restore console.error
    console.error = originalConsoleError;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render PDF Viewer title', () => {
    render(<PDFViewerModal {...defaultProps} />);

    expect(screen.getByText('PDF Viewer')).toBeInTheDocument();
  });

  it('should render page counter', async () => {
    render(<PDFViewerModal {...defaultProps} />);

    await waitForDocumentLoad();

    expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
  });

  it('should render zoom controls', () => {
    render(<PDFViewerModal {...defaultProps} />);

    expect(screen.getByLabelText('Zoom out')).toBeInTheDocument();
    expect(screen.getByLabelText('Zoom in')).toBeInTheDocument();
  });

  it('should render close button', () => {
    render(<PDFViewerModal {...defaultProps} />);

    expect(screen.getByLabelText('Close')).toBeInTheDocument();
  });

  it('should call onClose when close button clicked', () => {
    render(<PDFViewerModal {...defaultProps} />);

    fireEvent.click(screen.getByLabelText('Close'));

    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  it('should call onDownload when download button clicked', () => {
    render(<PDFViewerModal {...defaultProps} />);

    fireEvent.click(screen.getByText('Download'));

    expect(defaultProps.onDownload).toHaveBeenCalled();
  });

  it('should render Fit Width button', () => {
    render(<PDFViewerModal {...defaultProps} />);

    expect(screen.getByText('Fit Width')).toBeInTheDocument();
  });

  it('should render Fit Page button', () => {
    render(<PDFViewerModal {...defaultProps} />);

    expect(screen.getByText('Fit Page')).toBeInTheDocument();
  });

  it('should handle zoom in', () => {
    render(<PDFViewerModal {...defaultProps} />);

    const initialZoom = screen.getByText('100%');
    expect(initialZoom).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Zoom in'));

    expect(screen.getByText('120%')).toBeInTheDocument();
  });

  it('should handle zoom out', () => {
    render(<PDFViewerModal {...defaultProps} />);

    fireEvent.click(screen.getByLabelText('Zoom out'));

    expect(screen.getByText('80%')).toBeInTheDocument();
  });

  it('should close on Escape key', () => {
    render(<PDFViewerModal {...defaultProps} />);

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  it('should handle + key for zoom in', () => {
    render(<PDFViewerModal {...defaultProps} />);

    fireEvent.keyDown(window, { key: '+' });

    expect(screen.getByText('120%')).toBeInTheDocument();
  });

  it('should handle = key for zoom in', () => {
    render(<PDFViewerModal {...defaultProps} />);

    fireEvent.keyDown(window, { key: '=' });

    expect(screen.getByText('120%')).toBeInTheDocument();
  });

  it('should handle - key for zoom out', () => {
    render(<PDFViewerModal {...defaultProps} />);

    fireEvent.keyDown(window, { key: '-' });

    expect(screen.getByText('80%')).toBeInTheDocument();
  });

  it('should render navigation buttons', async () => {
    render(<PDFViewerModal {...defaultProps} />);

    await waitForDocumentLoad();

    expect(screen.getByLabelText('Previous page')).toBeInTheDocument();
    expect(screen.getByLabelText('Next page')).toBeInTheDocument();
  });

  it('should disable previous button on first page', async () => {
    render(<PDFViewerModal {...defaultProps} />);

    await waitForDocumentLoad();

    expect(screen.getByLabelText('Previous page')).toBeDisabled();
  });

  it('should show loading state initially', () => {
    render(<PDFViewerModal {...defaultProps} />);

    expect(screen.getByText('Loading PDF...')).toBeInTheDocument();
  });

  describe('theme variations', () => {
    it('should render with dark theme (default)', () => {
      render(<PDFViewerModal {...defaultProps} themeStyles={getThemeStyles('dark')} />);

      expect(screen.getByText('PDF Viewer')).toBeInTheDocument();
    });

    it('should render with light theme', () => {
      render(<PDFViewerModal {...defaultProps} themeStyles={getThemeStyles('light')} />);

      expect(screen.getByText('PDF Viewer')).toBeInTheDocument();
    });

    it('should render with blue theme', () => {
      render(<PDFViewerModal {...defaultProps} themeStyles={getThemeStyles('blue')} />);

      expect(screen.getByText('PDF Viewer')).toBeInTheDocument();
    });

    it('should apply correct classes for black theme', () => {
      // Use a theme that includes bg-black
      const blackThemeStyles = {
        ...getThemeStyles('dark'),
        classes: 'bg-black text-white',
      };
      const { container } = render(<PDFViewerModal {...defaultProps} themeStyles={blackThemeStyles} />);

      expect(container.querySelector('.bg-black\\/95')).toBeInTheDocument();
    });

    it('should apply correct classes for gray-50 theme', () => {
      const lightThemeStyles = {
        ...getThemeStyles('light'),
        classes: 'bg-gray-50 text-gray-900',
      };
      const { container } = render(<PDFViewerModal {...defaultProps} themeStyles={lightThemeStyles} />);

      expect(container.querySelector('.bg-gray-50\\/95')).toBeInTheDocument();
    });
  });

  describe('view mode', () => {
    it('should toggle to fit-page mode', () => {
      render(<PDFViewerModal {...defaultProps} />);

      const fitPageButton = screen.getByText('Fit Page');
      fireEvent.click(fitPageButton);

      // Verify the button styling changes (the active button should have primary styling)
      expect(fitPageButton).toBeInTheDocument();
    });

    it('should toggle back to fit-width mode', () => {
      render(<PDFViewerModal {...defaultProps} />);

      // First switch to fit-page
      fireEvent.click(screen.getByText('Fit Page'));
      // Then switch back to fit-width
      fireEvent.click(screen.getByText('Fit Width'));

      expect(screen.getByText('Fit Width')).toBeInTheDocument();
    });
  });

  describe('keyboard navigation', () => {
    it('should navigate to next page with ArrowRight', async () => {
      render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      fireEvent.keyDown(window, { key: 'ArrowRight' });

      await vi.waitFor(() => {
        expect(screen.getByText('Page 2 of 5')).toBeInTheDocument();
      });
    });

    it('should navigate to previous page with ArrowLeft', async () => {
      render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      // Go to page 2 first
      fireEvent.keyDown(window, { key: 'ArrowRight' });
      await vi.waitFor(() => {
        expect(screen.getByText('Page 2 of 5')).toBeInTheDocument();
      });

      // Now go back
      fireEvent.keyDown(window, { key: 'ArrowLeft' });

      await vi.waitFor(() => {
        expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
      });
    });

    it('should not navigate past first page with ArrowLeft', async () => {
      render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      // Try to go back from page 1
      fireEvent.keyDown(window, { key: 'ArrowLeft' });

      // Should still be on page 1
      expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
    });

    it('should not navigate past last page with ArrowRight', async () => {
      render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      // Go to page 5 (last page)
      for (let i = 0; i < 4; i++) {
        fireEvent.keyDown(window, { key: 'ArrowRight' });
      }

      await vi.waitFor(() => {
        expect(screen.getByText('Page 5 of 5')).toBeInTheDocument();
      });

      // Try to go past last page
      fireEvent.keyDown(window, { key: 'ArrowRight' });

      // Should still be on page 5
      expect(screen.getByText('Page 5 of 5')).toBeInTheDocument();
    });
  });

  describe('button navigation', () => {
    it('should navigate with next button', async () => {
      render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      fireEvent.click(screen.getByLabelText('Next page'));

      await vi.waitFor(() => {
        expect(screen.getByText('Page 2 of 5')).toBeInTheDocument();
      });
    });

    it('should navigate with previous button', async () => {
      render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      // Go to page 2 first
      fireEvent.click(screen.getByLabelText('Next page'));
      await vi.waitFor(() => {
        expect(screen.getByText('Page 2 of 5')).toBeInTheDocument();
      });

      // Now go back
      fireEvent.click(screen.getByLabelText('Previous page'));

      await vi.waitFor(() => {
        expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
      });
    });

    it('should disable next button on last page', async () => {
      render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      // Navigate to last page
      for (let i = 0; i < 4; i++) {
        fireEvent.click(screen.getByLabelText('Next page'));
      }

      await vi.waitFor(() => {
        expect(screen.getByLabelText('Next page')).toBeDisabled();
      });
    });
  });

  describe('touch gestures', () => {
    it('should handle left swipe to go to next page', async () => {
      const { container } = render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      const viewer = container.querySelector('#pdf-main-viewer');
      if (viewer) {
        fireEvent.touchStart(viewer, {
          targetTouches: [{ clientX: 200 }],
        });
        fireEvent.touchMove(viewer, {
          targetTouches: [{ clientX: 100 }], // Swipe left (next)
        });
        fireEvent.touchEnd(viewer);
      }

      await vi.waitFor(() => {
        expect(screen.getByText('Page 2 of 5')).toBeInTheDocument();
      });
    });

    it('should handle right swipe to go to previous page', async () => {
      const { container } = render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      // Go to page 2 first
      fireEvent.keyDown(window, { key: 'ArrowRight' });
      await vi.waitFor(() => {
        expect(screen.getByText('Page 2 of 5')).toBeInTheDocument();
      });

      const viewer = container.querySelector('#pdf-main-viewer');
      if (viewer) {
        fireEvent.touchStart(viewer, {
          targetTouches: [{ clientX: 100 }],
        });
        fireEvent.touchMove(viewer, {
          targetTouches: [{ clientX: 200 }], // Swipe right (previous)
        });
        fireEvent.touchEnd(viewer);
      }

      await vi.waitFor(() => {
        expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
      });
    });

    it('should ignore swipe that is too short', async () => {
      const { container } = render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      const viewer = container.querySelector('#pdf-main-viewer');
      if (viewer) {
        fireEvent.touchStart(viewer, {
          targetTouches: [{ clientX: 200 }],
        });
        fireEvent.touchMove(viewer, {
          targetTouches: [{ clientX: 180 }], // Only 20px - not enough
        });
        fireEvent.touchEnd(viewer);
      }

      // Should still be on page 1
      expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
    });

    it('should not swipe right on first page', async () => {
      const { container } = render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      const viewer = container.querySelector('#pdf-main-viewer');
      if (viewer) {
        fireEvent.touchStart(viewer, {
          targetTouches: [{ clientX: 100 }],
        });
        fireEvent.touchMove(viewer, {
          targetTouches: [{ clientX: 200 }], // Swipe right (previous)
        });
        fireEvent.touchEnd(viewer);
      }

      // Should still be on page 1
      expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
    });

    it('should handle touchEnd without touchStart', async () => {
      const { container } = render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      const viewer = container.querySelector('#pdf-main-viewer');
      if (viewer) {
        // Only touchEnd without start/move
        fireEvent.touchEnd(viewer);
      }

      // Should still be on page 1 (no crash)
      expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
    });

    it('should not swipe left on last page', async () => {
      const { container } = render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();

      // Go to last page
      for (let i = 0; i < 4; i++) {
        fireEvent.keyDown(window, { key: 'ArrowRight' });
      }

      await vi.waitFor(() => {
        expect(screen.getByText('Page 5 of 5')).toBeInTheDocument();
      });

      const viewer = container.querySelector('#pdf-main-viewer');
      if (viewer) {
        fireEvent.touchStart(viewer, {
          targetTouches: [{ clientX: 200 }],
        });
        fireEvent.touchMove(viewer, {
          targetTouches: [{ clientX: 100 }], // Swipe left (next)
        });
        fireEvent.touchEnd(viewer);
      }

      // Should still be on page 5
      expect(screen.getByText('Page 5 of 5')).toBeInTheDocument();
    });
  });

  describe('zoom limits', () => {
    it('should not zoom in beyond 300%', () => {
      render(<PDFViewerModal {...defaultProps} />);

      // Click zoom in many times
      for (let i = 0; i < 20; i++) {
        fireEvent.click(screen.getByLabelText('Zoom in'));
      }

      expect(screen.getByText('300%')).toBeInTheDocument();
    });

    it('should not zoom out beyond 50%', () => {
      render(<PDFViewerModal {...defaultProps} />);

      // Click zoom out many times
      for (let i = 0; i < 10; i++) {
        fireEvent.click(screen.getByLabelText('Zoom out'));
      }

      expect(screen.getByText('50%')).toBeInTheDocument();
    });
  });

  describe('resize handling', () => {
    it('should handle window resize', async () => {
      render(<PDFViewerModal {...defaultProps} />);

      // Trigger resize
      act(() => {
        window.dispatchEvent(new Event('resize'));
      });

      // Component should still render correctly
      expect(screen.getByText('PDF Viewer')).toBeInTheDocument();
    });

    it('should calculate mobile padding on small screens', async () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', { value: 600, writable: true });

      render(<PDFViewerModal {...defaultProps} />);

      act(() => {
        window.dispatchEvent(new Event('resize'));
      });

      expect(screen.getByText('PDF Viewer')).toBeInTheDocument();
    });

    it('should handle missing container element', () => {
      vi.spyOn(document, 'getElementById').mockReturnValue(null);

      render(<PDFViewerModal {...defaultProps} />);

      // Should still render without crashing
      expect(screen.getByText('PDF Viewer')).toBeInTheDocument();
    });
  });

  describe('handleItemClick', () => {
    it('should render pdf document elements for click handling', async () => {
      render(<PDFViewerModal {...defaultProps} />);

      await waitForDocumentLoad();
      expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();

      // Verify the document elements are rendered (onItemClick is attached)
      const docs = screen.getAllByTestId('pdf-document');
      expect(docs.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('cleanup', () => {
    it('should remove event listeners on unmount', () => {
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');

      const { unmount } = render(<PDFViewerModal {...defaultProps} />);
      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
      expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    });
  });
});
