import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PDFConfigModal } from '../../components/PDFConfigModal';
import { getThemeStyles } from '../../app/constants/themes';

describe('PDFConfigModal', () => {
  const mockThemeStyles = getThemeStyles('dark');
  const mockOnGenerate = vi.fn();
  const mockOnClose = vi.fn();

  const defaultProps = {
    themeStyles: mockThemeStyles,
    onGenerate: mockOnGenerate,
    onClose: mockOnClose,
    isGenerating: false,
    progress: 0,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render modal title', () => {
    render(<PDFConfigModal {...defaultProps} />);

    expect(screen.getByText('Export to PDF')).toBeInTheDocument();
  });

  it('should render orientation options', () => {
    render(<PDFConfigModal {...defaultProps} />);

    expect(screen.getByText('Landscape')).toBeInTheDocument();
    expect(screen.getByText('Portrait')).toBeInTheDocument();
  });

  it('should render layout options', () => {
    render(<PDFConfigModal {...defaultProps} />);

    expect(screen.getByText('New Page Per Slide')).toBeInTheDocument();
    expect(screen.getByText('Continuous')).toBeInTheDocument();
  });

  it('should render TOC checkbox', () => {
    render(<PDFConfigModal {...defaultProps} />);

    expect(screen.getByText('Include Table of Contents')).toBeInTheDocument();
  });

  it('should default to landscape orientation', () => {
    render(<PDFConfigModal {...defaultProps} />);

    const landscapeRadio = screen.getByRole('radio', { name: /landscape/i });
    expect(landscapeRadio).toBeChecked();
  });

  it('should default to newpage layout', () => {
    render(<PDFConfigModal {...defaultProps} />);

    const newpageRadio = screen.getByRole('radio', { name: /new page per slide/i });
    expect(newpageRadio).toBeChecked();
  });

  it('should change orientation when clicking portrait', () => {
    render(<PDFConfigModal {...defaultProps} />);

    const portraitRadio = screen.getByRole('radio', { name: /portrait/i });
    fireEvent.click(portraitRadio);

    expect(portraitRadio).toBeChecked();
  });

  it('should change layout when clicking continuous', () => {
    render(<PDFConfigModal {...defaultProps} />);

    const continuousRadio = screen.getByRole('radio', { name: /continuous/i });
    fireEvent.click(continuousRadio);

    expect(continuousRadio).toBeChecked();
  });

  it('should toggle TOC checkbox', () => {
    render(<PDFConfigModal {...defaultProps} />);

    const tocCheckbox = screen.getByRole('checkbox');
    expect(tocCheckbox).not.toBeChecked();

    fireEvent.click(tocCheckbox);

    expect(tocCheckbox).toBeChecked();
  });

  it('should show preview with current config', () => {
    render(<PDFConfigModal {...defaultProps} />);

    expect(screen.getByText(/Orientation: Landscape/)).toBeInTheDocument();
    expect(screen.getByText(/Layout: New page per slide/)).toBeInTheDocument();
    expect(screen.getByText(/Table of Contents: No/)).toBeInTheDocument();
  });

  it('should call onGenerate with config when Generate button clicked', () => {
    render(<PDFConfigModal {...defaultProps} />);

    fireEvent.click(screen.getByText('Generate PDF'));

    expect(mockOnGenerate).toHaveBeenCalledWith({
      orientation: 'landscape',
      layout: 'newpage',
      includeTOC: false,
    });
  });

  it('should call onClose when Cancel button clicked', () => {
    render(<PDFConfigModal {...defaultProps} />);

    fireEvent.click(screen.getByText('Cancel'));

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when clicking close icon', () => {
    render(<PDFConfigModal {...defaultProps} />);

    fireEvent.click(screen.getByLabelText('Close'));

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when clicking backdrop (not generating)', () => {
    const { container } = render(<PDFConfigModal {...defaultProps} />);

    const backdrop = container.querySelector('.fixed.inset-0');
    fireEvent.click(backdrop!);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should not call onClose when clicking backdrop while generating', () => {
    const { container } = render(
      <PDFConfigModal {...defaultProps} isGenerating={true} />
    );

    const backdrop = container.querySelector('.fixed.inset-0');
    fireEvent.click(backdrop!);

    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('should disable buttons while generating', () => {
    render(<PDFConfigModal {...defaultProps} isGenerating={true} />);

    expect(screen.getByText('Cancel')).toBeDisabled();
    expect(screen.getByLabelText('Close')).toBeDisabled();
  });

  it('should show progress while generating', () => {
    render(
      <PDFConfigModal {...defaultProps} isGenerating={true} progress={45.5} />
    );

    expect(screen.getByText(/Generating/)).toBeInTheDocument();
    expect(screen.getByText(/45.50%/)).toBeInTheDocument();
  });

  it('should render with light theme', () => {
    render(
      <PDFConfigModal {...defaultProps} themeStyles={getThemeStyles('light')} />
    );

    expect(screen.getByText('Export to PDF')).toBeInTheDocument();
  });

  it('should render with blue theme', () => {
    render(
      <PDFConfigModal {...defaultProps} themeStyles={getThemeStyles('blue')} />
    );

    expect(screen.getByText('Export to PDF')).toBeInTheDocument();
  });

  it('should pass complete config with all options', () => {
    render(<PDFConfigModal {...defaultProps} />);

    // Change orientation
    fireEvent.click(screen.getByRole('radio', { name: /portrait/i }));
    
    // Change layout
    fireEvent.click(screen.getByRole('radio', { name: /continuous/i }));
    
    // Enable TOC
    fireEvent.click(screen.getByRole('checkbox'));
    
    // Generate
    fireEvent.click(screen.getByText('Generate PDF'));

    expect(mockOnGenerate).toHaveBeenCalledWith({
      orientation: 'portrait',
      layout: 'continuous',
      includeTOC: true,
    });
  });
});

