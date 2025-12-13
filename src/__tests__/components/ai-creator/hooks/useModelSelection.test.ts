import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';

// We need to be able to control allowModelSelection for different tests
let mockAllowModelSelection = true;

// Mock the openaiClient module
vi.mock('../../../../utils/openaiClient', () => ({
  fetchAvailableModels: vi.fn(),
  get allowModelSelection() {
    return mockAllowModelSelection;
  },
  OpenAIModel: {},
}));

// Import after mock
import { useModelSelection } from '../../../../components/ai-creator/hooks/useModelSelection';
import * as openaiClient from '../../../../utils/openaiClient';

const mockFetchAvailableModels = vi.mocked(openaiClient.fetchAvailableModels);

describe('useModelSelection', () => {
  let originalConsoleError: typeof console.error;

  beforeEach(() => {
    vi.clearAllMocks();
    mockAllowModelSelection = true;
    // Suppress console.error for error handling tests
    originalConsoleError = console.error;
    console.error = vi.fn();
  });

  afterEach(() => {
    mockAllowModelSelection = true;
    console.error = originalConsoleError;
  });

  it('should initialize with default model gpt-4o', () => {
    const { result } = renderHook(() => useModelSelection(''));

    expect(result.current.selectedModel).toBe('gpt-4o');
    expect(result.current.availableModels).toEqual([]);
    expect(result.current.isLoadingModels).toBe(false);
  });

  it('should not fetch models when API key is empty', async () => {
    renderHook(() => useModelSelection(''));

    await waitFor(() => {
      expect(mockFetchAvailableModels).not.toHaveBeenCalled();
    });
  });

  it('should not fetch models when API key is whitespace', async () => {
    renderHook(() => useModelSelection('   '));

    await waitFor(() => {
      expect(mockFetchAvailableModels).not.toHaveBeenCalled();
    });
  });

  it('should fetch models when API key is provided', async () => {
    mockFetchAvailableModels.mockResolvedValue([
      { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
    ]);

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    await waitFor(() => {
      expect(mockFetchAvailableModels).toHaveBeenCalledWith('sk-test123');
    });

    expect(result.current.availableModels).toHaveLength(1);
  });

  it('should set loading state while fetching models', async () => {
    let resolvePromise: (value: openaiClient.OpenAIModel[]) => void;
    const promise = new Promise<openaiClient.OpenAIModel[]>((resolve) => {
      resolvePromise = resolve;
    });
    mockFetchAvailableModels.mockReturnValue(promise);

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    await waitFor(() => {
      expect(result.current.isLoadingModels).toBe(true);
    });

    await act(async () => {
      resolvePromise!([]);
    });

    await waitFor(() => {
      expect(result.current.isLoadingModels).toBe(false);
    });
  });

  it('should prefer GPT-5 if available', async () => {
    mockFetchAvailableModels.mockResolvedValue([
      { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
      { id: 'gpt-5', object: 'model', created: 1234567890, owned_by: 'openai' },
    ]);

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    await waitFor(() => {
      expect(result.current.selectedModel).toBe('gpt-5');
    });
  });

  it('should prefer GPT-5 variant names', async () => {
    mockFetchAvailableModels.mockResolvedValue([
      { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
      { id: 'GPT-5-turbo', object: 'model', created: 1234567890, owned_by: 'openai' },
    ]);

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    await waitFor(() => {
      expect(result.current.selectedModel).toBe('GPT-5-turbo');
    });
  });

  it('should fall back to gpt-4o if no GPT-5 and current selection exists', async () => {
    mockFetchAvailableModels.mockResolvedValue([
      { id: 'gpt-3.5-turbo', object: 'model', created: 1234567890, owned_by: 'openai' },
      { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
    ]);

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    await waitFor(() => {
      expect(result.current.selectedModel).toBe('gpt-4o');
    });
  });

  it('should fall back to gpt-4o-mini if gpt-4o not available', async () => {
    mockFetchAvailableModels.mockResolvedValue([
      { id: 'gpt-3.5-turbo', object: 'model', created: 1234567890, owned_by: 'openai' },
      { id: 'gpt-4o-mini', object: 'model', created: 1234567890, owned_by: 'openai' },
    ]);

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    await waitFor(() => {
      expect(result.current.selectedModel).toBe('gpt-4o-mini');
    });
  });

  it('should fall back to first model if neither gpt-4o nor gpt-4o-mini available', async () => {
    mockFetchAvailableModels.mockResolvedValue([
      { id: 'gpt-3.5-turbo', object: 'model', created: 1234567890, owned_by: 'openai' },
      { id: 'custom-model', object: 'model', created: 1234567890, owned_by: 'openai' },
    ]);

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    await waitFor(() => {
      expect(result.current.selectedModel).toBe('gpt-3.5-turbo');
    });
  });

  it('should keep current selection if it exists in fetched models', async () => {
    mockFetchAvailableModels.mockResolvedValue([
      { id: 'gpt-3.5-turbo', object: 'model', created: 1234567890, owned_by: 'openai' },
      { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
    ]);

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    // Default selection is gpt-4o which exists in the list
    await waitFor(() => {
      expect(result.current.selectedModel).toBe('gpt-4o');
    });
  });

  it('should handle empty models array', async () => {
    mockFetchAvailableModels.mockResolvedValue([]);

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    await waitFor(() => {
      expect(result.current.availableModels).toEqual([]);
      expect(result.current.selectedModel).toBe('gpt-4o'); // Keep default
    });
  });

  it('should handle fetch error gracefully', async () => {
    mockFetchAvailableModels.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    await waitFor(() => {
      expect(result.current.modelsFetchError).toBe('Network error');
      expect(result.current.availableModels).toEqual([]);
    });
  });

  it('should handle fetch error without message', async () => {
    mockFetchAvailableModels.mockRejectedValue({});

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    await waitFor(() => {
      expect(result.current.modelsFetchError).toBe('Failed to fetch models');
    });
  });

  it('should set fallback model on error if current selection is invalid', async () => {
    // First, set up a successful fetch to change selection
    mockFetchAvailableModels.mockResolvedValueOnce([
      { id: 'custom-model', object: 'model', created: 1234567890, owned_by: 'openai' },
    ]);

    const { result, rerender } = renderHook(
      ({ apiKey }) => useModelSelection(apiKey),
      { initialProps: { apiKey: 'key1' } }
    );

    await waitFor(() => {
      expect(result.current.selectedModel).toBe('custom-model');
    });

    // Now trigger an error on refetch - should fall back to AI_MODELS
    mockFetchAvailableModels.mockRejectedValueOnce(new Error('Failed'));

    rerender({ apiKey: 'key2' });

    await waitFor(() => {
      expect(result.current.modelsFetchError).toBe('Failed');
      // Should fall back to first model in AI_MODELS.openai
      expect(result.current.selectedModel).not.toBe('custom-model');
    });
  });

  it('should allow setting model via setSelectedModel', async () => {
    mockFetchAvailableModels.mockResolvedValue([
      { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
      { id: 'gpt-4o-mini', object: 'model', created: 1234567890, owned_by: 'openai' },
    ]);

    const { result } = renderHook(() => useModelSelection('sk-test123'));

    await waitFor(() => {
      expect(result.current.availableModels).toHaveLength(2);
    });

    act(() => {
      result.current.setSelectedModel('gpt-4o-mini');
    });

    await waitFor(() => {
      expect(result.current.selectedModel).toBe('gpt-4o-mini');
    });
  });

  it('should refetch models when API key changes', async () => {
    mockFetchAvailableModels.mockResolvedValue([
      { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
    ]);

    const { rerender } = renderHook(
      ({ apiKey }) => useModelSelection(apiKey),
      { initialProps: { apiKey: 'key1' } }
    );

    await waitFor(() => {
      expect(mockFetchAvailableModels).toHaveBeenCalledWith('key1');
    });

    rerender({ apiKey: 'key2' });

    await waitFor(() => {
      expect(mockFetchAvailableModels).toHaveBeenCalledWith('key2');
    });
  });

  it('should clear models when API key becomes empty', async () => {
    mockFetchAvailableModels.mockResolvedValue([
      { id: 'gpt-4o', object: 'model', created: 1234567890, owned_by: 'openai' },
    ]);

    const { result, rerender } = renderHook(
      ({ apiKey }) => useModelSelection(apiKey),
      { initialProps: { apiKey: 'sk-test123' } }
    );

    await waitFor(() => {
      expect(result.current.availableModels).toHaveLength(1);
    });

    rerender({ apiKey: '' });

    await waitFor(() => {
      expect(result.current.availableModels).toEqual([]);
      expect(result.current.modelsFetchError).toBeNull();
    });
  });

  describe('when allowModelSelection is false', () => {
    beforeEach(() => {
      mockAllowModelSelection = false;
    });

    it('should not fetch models', async () => {
      const { result } = renderHook(() => useModelSelection('sk-test123'));

      // Wait a tick
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
      });

      expect(mockFetchAvailableModels).not.toHaveBeenCalled();
      expect(result.current.availableModels).toEqual([]);
      expect(result.current.modelsFetchError).toBeNull();
      expect(result.current.selectedModel).toBe('gpt-4o');
    });

    it('should reset to defaults when allowModelSelection is false', async () => {
      const { result } = renderHook(() => useModelSelection('sk-test'));

      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
      });

      expect(result.current.availableModels).toEqual([]);
      expect(result.current.modelsFetchError).toBeNull();
      expect(result.current.selectedModel).toBe('gpt-4o');
    });
  });
});
