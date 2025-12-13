import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PreviewStep } from '../../../../components/ai-creator/components/steps/PreviewStep';

describe('PreviewStep', () => {
  const defaultProps = {
    generatedSlides: '# Test Slide\n\nThis is content',
    refinementHistory: [],
    onBack: vi.fn(),
    onRefine: vi.fn(),
    onDownload: vi.fn(),
    onPreview: vi.fn(),
    onSlidesChange: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render Generated Presentation title', () => {
    render(<PreviewStep {...defaultProps} />);

    expect(screen.getByText('Generated Presentation')).toBeInTheDocument();
  });

  it('should render Back button', () => {
    render(<PreviewStep {...defaultProps} />);

    expect(screen.getByText('Back to Edit')).toBeInTheDocument();
  });

  it('should call onBack when Back button clicked', () => {
    render(<PreviewStep {...defaultProps} />);

    fireEvent.click(screen.getByText('Back to Edit'));

    expect(defaultProps.onBack).toHaveBeenCalled();
  });

  it('should render Refine with AI button', () => {
    render(<PreviewStep {...defaultProps} />);

    expect(screen.getByText('Refine with AI')).toBeInTheDocument();
  });

  it('should call onRefine when Refine button clicked', () => {
    render(<PreviewStep {...defaultProps} />);

    fireEvent.click(screen.getByText('Refine with AI'));

    expect(defaultProps.onRefine).toHaveBeenCalled();
  });

  it('should render Download MD button', () => {
    render(<PreviewStep {...defaultProps} />);

    expect(screen.getByText('Download MD')).toBeInTheDocument();
  });

  it('should call onDownload when Download button clicked', () => {
    render(<PreviewStep {...defaultProps} />);

    fireEvent.click(screen.getByText('Download MD'));

    expect(defaultProps.onDownload).toHaveBeenCalled();
  });

  it('should render Preview in Viewer button', () => {
    render(<PreviewStep {...defaultProps} />);

    expect(screen.getByText('Preview in Viewer')).toBeInTheDocument();
  });

  it('should call onPreview when Preview button clicked', () => {
    render(<PreviewStep {...defaultProps} />);

    fireEvent.click(screen.getByText('Preview in Viewer'));

    expect(defaultProps.onPreview).toHaveBeenCalled();
  });

  it('should render textarea with generated slides', () => {
    render(<PreviewStep {...defaultProps} />);

    const textarea = screen.getByPlaceholderText('Generated slides will appear here...');
    expect(textarea).toHaveValue('# Test Slide\n\nThis is content');
  });

  it('should call onSlidesChange when textarea content changes', () => {
    render(<PreviewStep {...defaultProps} />);

    const textarea = screen.getByPlaceholderText('Generated slides will appear here...');
    fireEvent.change(textarea, { target: { value: '# Updated Slide' } });

    expect(defaultProps.onSlidesChange).toHaveBeenCalledWith('# Updated Slide');
  });

  it('should not show refinement history when empty', () => {
    render(<PreviewStep {...defaultProps} />);

    expect(screen.queryByText('Refinement History')).not.toBeInTheDocument();
  });

  it('should show refinement history when not empty', () => {
    const history = [
      { prompt: 'Make it shorter', timestamp: new Date('2024-01-01') },
      { prompt: 'Add examples', timestamp: new Date('2024-01-02') },
    ];

    render(<PreviewStep {...defaultProps} refinementHistory={history} />);

    expect(screen.getByText('Refinement History')).toBeInTheDocument();
    expect(screen.getByText('Make it shorter')).toBeInTheDocument();
    expect(screen.getByText('Add examples')).toBeInTheDocument();
  });

  it('should display instruction text', () => {
    render(<PreviewStep {...defaultProps} />);

    expect(screen.getByText(/Edit the content below/)).toBeInTheDocument();
  });
});

