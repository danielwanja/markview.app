import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WelcomeScreen } from '../../../app/components/WelcomeScreen';
import { getThemeStyles } from '../../../app/constants/themes';

describe('WelcomeScreen', () => {
  const defaultProps = {
    isMobile: false,
    isLoading: false,
    error: '',
    themeStyles: getThemeStyles('dark'),
    onAIModeOpen: vi.fn(),
    onFileSelect: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('loading state', () => {
    it('should show loading spinner when isLoading is true', () => {
      render(<WelcomeScreen {...defaultProps} isLoading={true} />);

      expect(screen.getByText('Loading markdown file...')).toBeInTheDocument();
    });

    it('should show loading animation', () => {
      const { container } = render(<WelcomeScreen {...defaultProps} isLoading={true} />);

      expect(container.querySelector('.animate-spin')).toBeInTheDocument();
    });
  });

  describe('error state', () => {
    it('should show error message when error prop is set', () => {
      render(<WelcomeScreen {...defaultProps} error="File not found" />);

      expect(screen.getByText('Error Loading Markdown')).toBeInTheDocument();
      expect(screen.getByText('File not found')).toBeInTheDocument();
    });

    it('should show MARKVIEW.APP title on error', () => {
      render(<WelcomeScreen {...defaultProps} error="Some error" />);

      expect(screen.getByText('MARKVIEW.APP')).toBeInTheDocument();
    });

    it('should show fallback instruction on error', () => {
      render(<WelcomeScreen {...defaultProps} error="Error" />);

      expect(screen.getByText(/You can still drop a markdown file/)).toBeInTheDocument();
    });
  });

  describe('desktop mode', () => {
    it('should render MARKVIEW.APP title', () => {
      render(<WelcomeScreen {...defaultProps} />);

      expect(screen.getByText('MARKVIEW.APP')).toBeInTheDocument();
    });

    it('should render main tagline', () => {
      render(<WelcomeScreen {...defaultProps} />);

      expect(screen.getByText('Transform Markdown into Beautiful Presentations')).toBeInTheDocument();
    });

    it('should render Create with AI button', () => {
      render(<WelcomeScreen {...defaultProps} />);

      expect(screen.getByText('Create with AI')).toBeInTheDocument();
    });

    it('should call onAIModeOpen when Create with AI button clicked', () => {
      render(<WelcomeScreen {...defaultProps} />);

      fireEvent.click(screen.getByText('Create with AI'));

      expect(defaultProps.onAIModeOpen).toHaveBeenCalledTimes(1);
    });

    it('should render feature highlights', () => {
      render(<WelcomeScreen {...defaultProps} />);

      expect(screen.getByText('Lightning Fast Rendering')).toBeInTheDocument();
      expect(screen.getByText('Present Anywhere, Anytime')).toBeInTheDocument();
      expect(screen.getByText('Export Professional PDFs')).toBeInTheDocument();
      expect(screen.getByText('AI-Powered Creation')).toBeInTheDocument();
    });

    it('should render keyboard shortcuts section', () => {
      render(<WelcomeScreen {...defaultProps} />);

      expect(screen.getByText('Keyboard Shortcuts')).toBeInTheDocument();
    });

    it('should render drop zone instruction', () => {
      render(<WelcomeScreen {...defaultProps} />);

      expect(screen.getByText('Drop your markdown file here')).toBeInTheDocument();
    });

    it('should render footer with company link', () => {
      render(<WelcomeScreen {...defaultProps} />);

      expect(screen.getByText('Nouvelles Solutions, Inc.')).toBeInTheDocument();
    });

    it('should render URL load instructions', () => {
      render(<WelcomeScreen {...defaultProps} />);

      expect(screen.getByText('Load from URL:')).toBeInTheDocument();
    });
  });

  describe('mobile mode', () => {
    it('should render MARKVIEW.APP title on mobile', () => {
      render(<WelcomeScreen {...defaultProps} isMobile={true} />);

      expect(screen.getByText('MARKVIEW.APP')).toBeInTheDocument();
    });

    it('should render Choose Markdown File button on mobile', () => {
      render(<WelcomeScreen {...defaultProps} isMobile={true} />);

      expect(screen.getByText('Choose Markdown File')).toBeInTheDocument();
    });

    it('should call onFileSelect when file is selected on mobile', () => {
      render(<WelcomeScreen {...defaultProps} isMobile={true} />);

      const fileInput = document.querySelector('input[type="file"]');
      const file = new File(['# Test'], 'test.md', { type: 'text/markdown' });

      fireEvent.change(fileInput!, { target: { files: [file] } });

      expect(defaultProps.onFileSelect).toHaveBeenCalledWith(file);
    });

    it('should render touch gestures section on mobile', () => {
      render(<WelcomeScreen {...defaultProps} isMobile={true} />);

      expect(screen.getByText('Touch Gestures:')).toBeInTheDocument();
    });

    it('should render mobile feature highlights', () => {
      render(<WelcomeScreen {...defaultProps} isMobile={true} />);

      expect(screen.getByText('Lightning Fast')).toBeInTheDocument();
      expect(screen.getByText('Present Anywhere')).toBeInTheDocument();
      expect(screen.getByText('Export to PDF')).toBeInTheDocument();
    });
  });

  describe('themes', () => {
    it('should render with dark theme', () => {
      render(<WelcomeScreen {...defaultProps} themeStyles={getThemeStyles('dark')} />);

      expect(screen.getByText('MARKVIEW.APP')).toBeInTheDocument();
    });

    it('should render with light theme', () => {
      render(<WelcomeScreen {...defaultProps} themeStyles={getThemeStyles('light')} />);

      expect(screen.getByText('MARKVIEW.APP')).toBeInTheDocument();
    });

    it('should render with blue theme', () => {
      render(<WelcomeScreen {...defaultProps} themeStyles={getThemeStyles('blue')} />);

      expect(screen.getByText('MARKVIEW.APP')).toBeInTheDocument();
    });
  });
});

