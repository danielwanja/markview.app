import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AICreatorMode } from '../../components/AICreatorMode';

// Mock the hooks
vi.mock('../../components/ai-creator/hooks/useApiKeyManagement', () => ({
  useApiKeyManagement: vi.fn(() => ({
    apiKey: 'test-api-key',
    isKeyStored: true,
    hasApiKey: true,
    updateApiKey: vi.fn(),
    saveKeyToLocalStorage: vi.fn(),
    clearStoredKey: vi.fn(),
  })),
}));

vi.mock('../../components/ai-creator/hooks/useModelSelection', () => ({
  useModelSelection: vi.fn(() => ({
    selectedModel: 'gpt-4o',
    availableModels: [],
    isLoadingModels: false,
    modelsFetchError: null,
    setSelectedModel: vi.fn(),
  })),
}));

vi.mock('../../components/ai-creator/hooks/useFormData', () => ({
  useFormData: vi.fn(() => ({
    formData: {
      topic: '',
      targetAudience: '',
      numberOfSlides: 10,
      keyPoints: [''],
      tone: 'professional',
      includeExamples: true,
      includeSpeakerNotes: true,
    },
    setFormData: vi.fn(),
    addKeyPoint: vi.fn(),
    updateKeyPoint: vi.fn(),
    removeKeyPoint: vi.fn(),
  })),
}));

vi.mock('../../components/ai-creator/hooks/useSlideGeneration', () => ({
  useSlideGeneration: vi.fn(() => ({
    generatedSlides: '',
    refinementPrompt: '',
    refinementHistory: [],
    includeSpeakerNotes: true,
    isGenerating: false,
    error: null,
    progressMessage: '',
    setRefinementPrompt: vi.fn(),
    setIncludeSpeakerNotes: vi.fn(),
    setError: vi.fn(),
    setGeneratedSlides: vi.fn(),
    generateSlides: vi.fn(),
    refineSlides: vi.fn(),
  })),
}));

// Mock step components
vi.mock('../../components/ai-creator/components/steps/ApiKeysStep', () => ({
  ApiKeysStep: ({ onContinue }: { onContinue: () => void }) => (
    <div data-testid="api-keys-step">
      <button onClick={onContinue}>Continue</button>
    </div>
  ),
}));

vi.mock('../../components/ai-creator/components/steps/GenerateStep', () => ({
  GenerateStep: ({ onGenerate, onBack }: { onGenerate: () => void; onBack: () => void }) => (
    <div data-testid="generate-step">
      <button onClick={onBack}>Back</button>
      <button onClick={onGenerate}>Generate</button>
    </div>
  ),
}));

vi.mock('../../components/ai-creator/components/steps/PreviewStep', () => ({
  PreviewStep: ({ onRefine, onBack, onPreview }: { onRefine: () => void; onBack: () => void; onPreview: () => void }) => (
    <div data-testid="preview-step">
      <button onClick={onBack}>Back</button>
      <button onClick={onRefine}>Refine</button>
      <button onClick={onPreview}>Preview</button>
    </div>
  ),
}));

vi.mock('../../components/ai-creator/components/steps/RefineStep', () => ({
  RefineStep: ({ onRefine, onBack }: { onRefine: () => void; onBack: () => void }) => (
    <div data-testid="refine-step">
      <button onClick={onBack}>Back</button>
      <button onClick={onRefine}>Apply Refinement</button>
    </div>
  ),
}));

vi.mock('../../components/ai-creator/components/ExitModal', () => ({
  ExitModal: ({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) => (
    <div data-testid="exit-modal">
      <button onClick={onCancel}>Cancel</button>
      <button onClick={onConfirm}>Exit Anyway</button>
    </div>
  ),
}));

describe('AICreatorMode', () => {
  const mockOnClose = vi.fn();
  const mockOnPreview = vi.fn();

  const defaultProps = {
    onClose: mockOnClose,
    onPreview: mockOnPreview,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render header', () => {
    render(<AICreatorMode {...defaultProps} />);

    expect(screen.getByText('AI Slide Generator')).toBeInTheDocument();
    expect(screen.getByText('Create professional presentations with AI')).toBeInTheDocument();
  });

  it('should start at api-keys step by default', () => {
    render(<AICreatorMode {...defaultProps} />);

    expect(screen.getByTestId('api-keys-step')).toBeInTheDocument();
  });

  it('should show exit modal when clicking exit button', () => {
    render(<AICreatorMode {...defaultProps} />);

    const exitButton = screen.getByText('Exit AI Mode');
    fireEvent.click(exitButton);

    expect(screen.getByTestId('exit-modal')).toBeInTheDocument();
  });

  it('should close exit modal when clicking cancel', () => {
    render(<AICreatorMode {...defaultProps} />);

    fireEvent.click(screen.getByText('Exit AI Mode'));
    expect(screen.getByTestId('exit-modal')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Cancel'));
    expect(screen.queryByTestId('exit-modal')).not.toBeInTheDocument();
  });

  it('should call onClose when confirming exit', () => {
    render(<AICreatorMode {...defaultProps} />);

    fireEvent.click(screen.getByText('Exit AI Mode'));
    fireEvent.click(screen.getByText('Exit Anyway'));

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should navigate to generate step from api-keys step', () => {
    render(<AICreatorMode {...defaultProps} />);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByTestId('generate-step')).toBeInTheDocument();
  });

  it('should navigate back from generate step to api-keys step', () => {
    render(<AICreatorMode {...defaultProps} />);

    // Go to generate step
    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByTestId('generate-step')).toBeInTheDocument();

    // Go back
    fireEvent.click(screen.getByText('Back'));
    expect(screen.getByTestId('api-keys-step')).toBeInTheDocument();
  });

  it('should start at refine step when initial content is provided', () => {
    render(
      <AICreatorMode 
        {...defaultProps} 
        initialContent="# Existing Content"
        initialApiKey="test-key"
      />
    );

    expect(screen.getByTestId('refine-step')).toBeInTheDocument();
  });

  it('should render mobile exit button icon', () => {
    const { container } = render(<AICreatorMode {...defaultProps} />);

    const xIcon = container.querySelector('svg');
    expect(xIcon).toBeInTheDocument();
  });
});

