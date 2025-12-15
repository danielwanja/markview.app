import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GenerateStep } from '../../../../components/ai-creator/components/steps/GenerateStep';

describe('GenerateStep', () => {
  const defaultFormData = {
    topic: '',
    targetAudience: '',
    numberOfSlides: 10,
    keyPoints: [''],
    tone: 'professional' as const,
    includeExamples: true,
    includeSpeakerNotes: true,
  };

  const defaultProps = {
    formData: defaultFormData,
    isGenerating: false,
    error: null,
    progressMessage: '',
    onFormDataChange: vi.fn(),
    onAddKeyPoint: vi.fn(),
    onUpdateKeyPoint: vi.fn(),
    onRemoveKeyPoint: vi.fn(),
    onGenerate: vi.fn(),
    onBack: vi.fn(),
    onClearError: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render Generate Presentation title', () => {
    render(<GenerateStep {...defaultProps} />);

    expect(screen.getByRole('heading', { name: 'Generate Presentation' })).toBeInTheDocument();
  });

  it('should render Back button', () => {
    render(<GenerateStep {...defaultProps} />);

    expect(screen.getByText('Back to API Settings')).toBeInTheDocument();
  });

  it('should call onBack when Back button clicked', () => {
    render(<GenerateStep {...defaultProps} />);

    fireEvent.click(screen.getByText('Back to API Settings'));

    expect(defaultProps.onBack).toHaveBeenCalled();
  });

  it('should render topic input', () => {
    render(<GenerateStep {...defaultProps} />);

    expect(screen.getByPlaceholderText(/Introduction to Machine Learning/)).toBeInTheDocument();
  });

  it('should call onFormDataChange when topic changes', () => {
    render(<GenerateStep {...defaultProps} />);

    const input = screen.getByPlaceholderText(/Introduction to Machine Learning/);
    fireEvent.change(input, { target: { value: 'New Topic' } });

    expect(defaultProps.onFormDataChange).toHaveBeenCalled();
  });

  it('should render target audience input', () => {
    render(<GenerateStep {...defaultProps} />);

    expect(screen.getByPlaceholderText(/Software engineers, Business executives/)).toBeInTheDocument();
  });

  it('should render number of slides input', () => {
    render(<GenerateStep {...defaultProps} />);

    expect(screen.getByDisplayValue('10')).toBeInTheDocument();
  });

  it('should render tone select', () => {
    render(<GenerateStep {...defaultProps} />);

    expect(screen.getByDisplayValue('Professional')).toBeInTheDocument();
  });

  it('should render key points input', () => {
    render(<GenerateStep {...defaultProps} />);

    expect(screen.getByPlaceholderText('Key point 1...')).toBeInTheDocument();
  });

  it('should call onUpdateKeyPoint when key point changes', () => {
    render(<GenerateStep {...defaultProps} />);

    const input = screen.getByPlaceholderText('Key point 1...');
    fireEvent.change(input, { target: { value: 'New point' } });

    expect(defaultProps.onUpdateKeyPoint).toHaveBeenCalledWith(0, 'New point');
  });

  it('should call onAddKeyPoint when Add Key Point button clicked', () => {
    render(<GenerateStep {...defaultProps} />);

    fireEvent.click(screen.getByText('+ Add Key Point'));

    expect(defaultProps.onAddKeyPoint).toHaveBeenCalled();
  });

  it('should show remove button when multiple key points exist', () => {
    const formDataWithMultiplePoints = {
      ...defaultFormData,
      keyPoints: ['Point 1', 'Point 2'],
    };

    render(<GenerateStep {...defaultProps} formData={formDataWithMultiplePoints} />);

    const removeButtons = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('svg')?.classList.contains('w-4')
    );
    expect(removeButtons.length).toBeGreaterThan(0);
  });

  it('should render include examples checkbox', () => {
    render(<GenerateStep {...defaultProps} />);

    expect(screen.getByLabelText('Include examples and case studies')).toBeInTheDocument();
  });

  it('should render include speaker notes checkbox', () => {
    render(<GenerateStep {...defaultProps} />);

    expect(screen.getByLabelText('Include speaker notes')).toBeInTheDocument();
  });

  it('should disable Generate button when topic is empty', () => {
    render(<GenerateStep {...defaultProps} />);

    expect(screen.getByRole('button', { name: 'Generate Presentation' })).toBeDisabled();
  });

  it('should disable Generate button when target audience is empty', () => {
    const formData = { ...defaultFormData, topic: 'Test Topic' };
    render(<GenerateStep {...defaultProps} formData={formData} />);

    expect(screen.getByRole('button', { name: 'Generate Presentation' })).toBeDisabled();
  });

  it('should enable Generate button when form is valid', () => {
    const formData = {
      ...defaultFormData,
      topic: 'Test Topic',
      targetAudience: 'Developers',
    };
    render(<GenerateStep {...defaultProps} formData={formData} />);

    expect(screen.getByRole('button', { name: 'Generate Presentation' })).not.toBeDisabled();
  });

  it('should call onGenerate when Generate button clicked', () => {
    const formData = {
      ...defaultFormData,
      topic: 'Test Topic',
      targetAudience: 'Developers',
    };
    render(<GenerateStep {...defaultProps} formData={formData} />);

    fireEvent.click(screen.getByRole('button', { name: 'Generate Presentation' }));

    expect(defaultProps.onGenerate).toHaveBeenCalled();
  });

  it('should show "Generating Slides..." when generating', () => {
    const formData = {
      ...defaultFormData,
      topic: 'Test Topic',
      targetAudience: 'Developers',
    };
    render(<GenerateStep {...defaultProps} formData={formData} isGenerating={true} />);

    expect(screen.getByText('Generating Slides...')).toBeInTheDocument();
  });

  it('should disable Generate button when generating', () => {
    const formData = {
      ...defaultFormData,
      topic: 'Test Topic',
      targetAudience: 'Developers',
    };
    render(<GenerateStep {...defaultProps} formData={formData} isGenerating={true} />);

    expect(screen.getByText('Generating Slides...')).toBeDisabled();
  });

  it('should show progress message when provided', () => {
    render(<GenerateStep {...defaultProps} progressMessage="Generating your presentation..." />);

    expect(screen.getByText('Generating your presentation...')).toBeInTheDocument();
  });

  it('should show error when provided', () => {
    const error = { message: 'API Error', code: 'API_ERROR', isRetryable: true };
    render(<GenerateStep {...defaultProps} error={error} />);

    expect(screen.getByText('API Error')).toBeInTheDocument();
  });
});

