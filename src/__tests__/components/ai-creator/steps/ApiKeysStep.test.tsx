import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ApiKeysStep } from '../../../../components/ai-creator/components/steps/ApiKeysStep';

// Mock the openaiClient to control allowModelSelection
vi.mock('../../../../utils/openaiClient', () => ({
  allowModelSelection: true,
  OpenAIModel: {},
}));

describe('ApiKeysStep', () => {
  const defaultProps = {
    apiKey: '',
    isKeyStored: false,
    hasApiKey: false,
    selectedModel: 'gpt-4o',
    availableModels: [],
    isLoadingModels: false,
    modelsFetchError: null,
    onApiKeyChange: vi.fn(),
    onSaveKey: vi.fn(),
    onClearKey: vi.fn(),
    onModelChange: vi.fn(),
    onContinue: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render API Configuration title', () => {
    render(<ApiKeysStep {...defaultProps} />);

    expect(screen.getByText('API Configuration')).toBeInTheDocument();
  });

  it('should render privacy notice', () => {
    render(<ApiKeysStep {...defaultProps} />);

    expect(screen.getByText(/API Key Usage & Privacy Notice/)).toBeInTheDocument();
  });

  it('should render API key input field', () => {
    render(<ApiKeysStep {...defaultProps} />);

    expect(screen.getByPlaceholderText('Enter your OpenAI API key...')).toBeInTheDocument();
  });

  it('should call onApiKeyChange when typing in input', () => {
    render(<ApiKeysStep {...defaultProps} />);

    const input = screen.getByPlaceholderText('Enter your OpenAI API key...');
    fireEvent.change(input, { target: { value: 'sk-test123' } });

    expect(defaultProps.onApiKeyChange).toHaveBeenCalledWith('sk-test123');
  });

  it('should show Save button when key is not stored', () => {
    render(<ApiKeysStep {...defaultProps} apiKey="sk-test123" />);

    expect(screen.getByTitle('Save key to local storage')).toBeInTheDocument();
  });

  it('should show Clear button when key is stored', () => {
    render(<ApiKeysStep {...defaultProps} apiKey="sk-test123" isKeyStored={true} />);

    expect(screen.getByTitle('Clear stored key')).toBeInTheDocument();
  });

  it('should call onSaveKey when Save button clicked', () => {
    render(<ApiKeysStep {...defaultProps} apiKey="sk-test123" />);

    fireEvent.click(screen.getByTitle('Save key to local storage'));

    expect(defaultProps.onSaveKey).toHaveBeenCalled();
  });

  it('should call onClearKey when Clear button clicked', () => {
    render(<ApiKeysStep {...defaultProps} apiKey="sk-test123" isKeyStored={true} />);

    fireEvent.click(screen.getByTitle('Clear stored key'));

    expect(defaultProps.onClearKey).toHaveBeenCalled();
  });

  it('should disable Save button when API key is empty', () => {
    render(<ApiKeysStep {...defaultProps} apiKey="" />);

    const saveButton = screen.getByTitle('Save key to local storage');
    expect(saveButton).toBeDisabled();
  });

  it('should show local storage notice when key is stored', () => {
    render(<ApiKeysStep {...defaultProps} isKeyStored={true} />);

    expect(screen.getByText('Local Storage Notice')).toBeInTheDocument();
  });

  it('should not show local storage notice when key is not stored', () => {
    render(<ApiKeysStep {...defaultProps} isKeyStored={false} />);

    expect(screen.queryByText('Local Storage Notice')).not.toBeInTheDocument();
  });

  it('should show step-by-step guide when no API key', () => {
    render(<ApiKeysStep {...defaultProps} hasApiKey={false} />);

    expect(screen.getByText(/Step-by-Step: Get an OpenAI API Key/)).toBeInTheDocument();
  });

  it('should not show step-by-step guide when has API key', () => {
    render(<ApiKeysStep {...defaultProps} hasApiKey={true} />);

    expect(screen.queryByText(/Step-by-Step: Get an OpenAI API Key/)).not.toBeInTheDocument();
  });

  it('should disable Continue button when no API key', () => {
    render(<ApiKeysStep {...defaultProps} hasApiKey={false} />);

    const continueButton = screen.getByText('Continue to Generation');
    expect(continueButton).toBeDisabled();
  });

  it('should enable Continue button when has API key', () => {
    render(<ApiKeysStep {...defaultProps} hasApiKey={true} />);

    const continueButton = screen.getByText('Continue to Generation');
    expect(continueButton).not.toBeDisabled();
  });

  it('should call onContinue when Continue button clicked', () => {
    render(<ApiKeysStep {...defaultProps} hasApiKey={true} />);

    fireEvent.click(screen.getByText('Continue to Generation'));

    expect(defaultProps.onContinue).toHaveBeenCalled();
  });

  it('should show "Continue to Refinement" when initialContent is provided', () => {
    render(<ApiKeysStep {...defaultProps} initialContent="# Test" hasApiKey={true} />);

    expect(screen.getByText('Continue to Refinement')).toBeInTheDocument();
  });

  it('should show refinement notice when initialContent is provided', () => {
    render(<ApiKeysStep {...defaultProps} initialContent="# Test" />);

    expect(screen.getByText('Refine Your Presentation')).toBeInTheDocument();
  });

  it('should show "Saved" indicator when key is stored', () => {
    render(<ApiKeysStep {...defaultProps} isKeyStored={true} apiKey="sk-test" />);

    expect(screen.getByText('Saved')).toBeInTheDocument();
  });

  it('should render link to OpenAI', () => {
    render(<ApiKeysStep {...defaultProps} />);

    expect(screen.getByText(/Get your API key from OpenAI/)).toBeInTheDocument();
  });

  describe('Model Selection (allowModelSelection = true)', () => {
    it('should render model selection label', () => {
      render(<ApiKeysStep {...defaultProps} />);

      expect(screen.getByText('SELECT MODEL')).toBeInTheDocument();
    });

    it('should show "Enter API key first" when no API key', () => {
      render(<ApiKeysStep {...defaultProps} hasApiKey={false} isLoadingModels={false} />);

      expect(screen.getByText('Enter API key first')).toBeInTheDocument();
    });

    it('should show "Loading models..." when loading', () => {
      render(<ApiKeysStep {...defaultProps} hasApiKey={true} isLoadingModels={true} />);

      expect(screen.getByText('Loading models...')).toBeInTheDocument();
    });

    it('should disable model select when no API key', () => {
      render(<ApiKeysStep {...defaultProps} hasApiKey={false} />);

      const select = screen.getByRole('combobox');
      expect(select).toBeDisabled();
    });

    it('should disable model select when loading models', () => {
      render(<ApiKeysStep {...defaultProps} hasApiKey={true} isLoadingModels={true} />);

      const select = screen.getByRole('combobox');
      expect(select).toBeDisabled();
    });

    it('should enable model select when has API key and not loading', () => {
      render(<ApiKeysStep {...defaultProps} hasApiKey={true} isLoadingModels={false} />);

      const select = screen.getByRole('combobox');
      expect(select).not.toBeDisabled();
    });

    it('should show fallback models from AI_MODELS when no available models fetched', () => {
      render(<ApiKeysStep {...defaultProps} hasApiKey={true} isLoadingModels={false} availableModels={[]} />);

      // Should show fallback models from AI_MODELS.openai
      const select = screen.getByRole('combobox');
      expect(select.querySelectorAll('option').length).toBeGreaterThan(0);
    });

    it('should show available models when fetched', () => {
      const availableModels = [
        { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
        { id: 'gpt-4o-mini', object: 'model', created: 1234567890, owned_by: 'openai' },
        { id: 'gpt-3.5-turbo', object: 'model', created: 1234567890, owned_by: 'openai' },
      ];

      render(<ApiKeysStep {...defaultProps} hasApiKey={true} isLoadingModels={false} availableModels={availableModels} />);

      expect(screen.getByText('gpt-4o')).toBeInTheDocument();
      expect(screen.getByText('gpt-4o-mini')).toBeInTheDocument();
      expect(screen.getByText('gpt-3.5-turbo')).toBeInTheDocument();
    });

    it('should call onModelChange when model is selected', () => {
      const availableModels = [
        { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
        { id: 'gpt-4o-mini', object: 'model', created: 1234567890, owned_by: 'openai' },
      ];

      render(<ApiKeysStep {...defaultProps} hasApiKey={true} availableModels={availableModels} />);

      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'gpt-4o-mini' } });

      expect(defaultProps.onModelChange).toHaveBeenCalledWith('gpt-4o-mini');
    });

    it('should show model fetch error when present', () => {
      render(<ApiKeysStep {...defaultProps} hasApiKey={true} modelsFetchError="Network error" />);

      expect(screen.getByText(/Could not fetch models: Network error/)).toBeInTheDocument();
      expect(screen.getByText(/Using fallback list/)).toBeInTheDocument();
    });

    it('should show helper text when no API key', () => {
      render(<ApiKeysStep {...defaultProps} hasApiKey={false} />);

      expect(screen.getByText('Model selection will be enabled after entering your API key')).toBeInTheDocument();
    });

    it('should show model count when models are available', () => {
      const availableModels = [
        { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
        { id: 'gpt-4o-mini', object: 'model', created: 1234567890, owned_by: 'openai' },
        { id: 'gpt-3.5-turbo', object: 'model', created: 1234567890, owned_by: 'openai' },
      ];

      render(<ApiKeysStep {...defaultProps} hasApiKey={true} availableModels={availableModels} />);

      expect(screen.getByText(/Showing 3 available models for your API key/)).toBeInTheDocument();
    });

    it('should show singular "model" when only one model available', () => {
      const availableModels = [
        { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
      ];

      render(<ApiKeysStep {...defaultProps} hasApiKey={true} availableModels={availableModels} />);

      expect(screen.getByText(/Showing 1 available model for your API key/)).toBeInTheDocument();
    });

    it('should not show model count helper text when no available models', () => {
      render(<ApiKeysStep {...defaultProps} hasApiKey={true} availableModels={[]} />);

      expect(screen.queryByText(/Showing .* available model/)).not.toBeInTheDocument();
    });

    it('should not show "enter API key first" helper when has API key', () => {
      render(<ApiKeysStep {...defaultProps} hasApiKey={true} />);

      expect(screen.queryByText('Model selection will be enabled after entering your API key')).not.toBeInTheDocument();
    });
  });

  describe('Edge cases', () => {
    it('should handle whitespace-only API key for save button', () => {
      render(<ApiKeysStep {...defaultProps} apiKey="   " />);

      const saveButton = screen.getByTitle('Save key to local storage');
      expect(saveButton).toBeDisabled();
    });

    it('should show refine text in description when initialContent provided', () => {
      render(<ApiKeysStep {...defaultProps} initialContent="# Existing Slides" />);

      expect(screen.getByText(/refine your presentation/)).toBeInTheDocument();
    });

    it('should show generate text in description when no initialContent', () => {
      render(<ApiKeysStep {...defaultProps} />);

      expect(screen.getByText(/generate slides/)).toBeInTheDocument();
    });
  });
});
