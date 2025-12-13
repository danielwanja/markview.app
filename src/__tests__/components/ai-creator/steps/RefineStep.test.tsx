import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RefineStep } from '../../../../components/ai-creator/components/steps/RefineStep';

describe('RefineStep', () => {
  const defaultProps = {
    refinementPrompt: '',
    refinementHistory: [],
    includeSpeakerNotes: true,
    isGenerating: false,
    error: null,
    progressMessage: '',
    onPromptChange: vi.fn(),
    onSpeakerNotesChange: vi.fn(),
    onRefine: vi.fn(),
    onBack: vi.fn(),
    onClearError: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render Refine Your Presentation title', () => {
    render(<RefineStep {...defaultProps} />);

    expect(screen.getByText('Refine Your Presentation')).toBeInTheDocument();
  });

  it('should render Back button', () => {
    render(<RefineStep {...defaultProps} />);

    expect(screen.getByText('Back to Preview')).toBeInTheDocument();
  });

  it('should call onBack when Back button clicked', () => {
    render(<RefineStep {...defaultProps} />);

    fireEvent.click(screen.getByText('Back to Preview'));

    expect(defaultProps.onBack).toHaveBeenCalled();
  });

  it('should render refinement instructions textarea', () => {
    render(<RefineStep {...defaultProps} />);

    expect(screen.getByPlaceholderText(/Add more technical details/)).toBeInTheDocument();
  });

  it('should call onPromptChange when typing in textarea', () => {
    render(<RefineStep {...defaultProps} />);

    const textarea = screen.getByPlaceholderText(/Add more technical details/);
    fireEvent.change(textarea, { target: { value: 'Make it shorter' } });

    expect(defaultProps.onPromptChange).toHaveBeenCalledWith('Make it shorter');
  });

  it('should render example refinement suggestions', () => {
    render(<RefineStep {...defaultProps} />);

    expect(screen.getByText('EXAMPLE REFINEMENTS:')).toBeInTheDocument();
    expect(screen.getByText(/Add more specific examples/)).toBeInTheDocument();
  });

  it('should set prompt when clicking example suggestion', () => {
    render(<RefineStep {...defaultProps} />);

    const exampleButton = screen.getByText(/Add more specific examples and case studies/);
    fireEvent.click(exampleButton);

    expect(defaultProps.onPromptChange).toHaveBeenCalledWith(
      'Add more specific examples and case studies to each slide'
    );
  });

  it('should render include speaker notes checkbox', () => {
    render(<RefineStep {...defaultProps} />);

    expect(screen.getByLabelText('Include speaker notes')).toBeInTheDocument();
  });

  it('should call onSpeakerNotesChange when checkbox toggled', () => {
    render(<RefineStep {...defaultProps} />);

    fireEvent.click(screen.getByLabelText('Include speaker notes'));

    expect(defaultProps.onSpeakerNotesChange).toHaveBeenCalledWith(false);
  });

  it('should disable Apply Refinement button when prompt is empty', () => {
    render(<RefineStep {...defaultProps} />);

    expect(screen.getByText('Apply Refinement')).toBeDisabled();
  });

  it('should enable Apply Refinement button when prompt is not empty', () => {
    render(<RefineStep {...defaultProps} refinementPrompt="Make it shorter" />);

    expect(screen.getByText('Apply Refinement')).not.toBeDisabled();
  });

  it('should call onRefine when Apply Refinement button clicked', () => {
    render(<RefineStep {...defaultProps} refinementPrompt="Make it shorter" />);

    fireEvent.click(screen.getByText('Apply Refinement'));

    expect(defaultProps.onRefine).toHaveBeenCalled();
  });

  it('should show "Refining Slides..." when generating', () => {
    render(<RefineStep {...defaultProps} refinementPrompt="test" isGenerating={true} />);

    expect(screen.getByText('Refining Slides...')).toBeInTheDocument();
  });

  it('should disable button when generating', () => {
    render(<RefineStep {...defaultProps} refinementPrompt="test" isGenerating={true} />);

    expect(screen.getByText('Refining Slides...')).toBeDisabled();
  });

  it('should show progress message when provided', () => {
    render(<RefineStep {...defaultProps} progressMessage="Refining your presentation..." />);

    expect(screen.getByText('Refining your presentation...')).toBeInTheDocument();
  });

  it('should show error when provided', () => {
    const error = { message: 'Rate limit exceeded', code: 'RATE_LIMIT', isRetryable: true };
    render(<RefineStep {...defaultProps} error={error} />);

    expect(screen.getByText('Rate limit exceeded')).toBeInTheDocument();
  });

  it('should not show previous refinements when history is empty', () => {
    render(<RefineStep {...defaultProps} />);

    expect(screen.queryByText('PREVIOUS REFINEMENTS:')).not.toBeInTheDocument();
  });

  it('should show previous refinements when history is not empty', () => {
    const history = [
      { prompt: 'First refinement', timestamp: new Date() },
      { prompt: 'Second refinement', timestamp: new Date() },
    ];

    render(<RefineStep {...defaultProps} refinementHistory={history} />);

    expect(screen.getByText('PREVIOUS REFINEMENTS:')).toBeInTheDocument();
    expect(screen.getByText('1. First refinement')).toBeInTheDocument();
    expect(screen.getByText('2. Second refinement')).toBeInTheDocument();
  });

  it('should render all example refinement buttons', () => {
    render(<RefineStep {...defaultProps} />);

    const buttons = [
      /Make the content more technical/,
      /Simplify the language/,
      /Add statistics/,
      /Make the tone more inspiring/,
    ];

    buttons.forEach(buttonText => {
      expect(screen.getByText(buttonText)).toBeInTheDocument();
    });
  });
});

