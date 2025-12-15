import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useApiKeyManagement } from '../../../../components/ai-creator/hooks/useApiKeyManagement';

describe('useApiKeyManagement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with empty API key when no initial provided', () => {
    const { result } = renderHook(() => useApiKeyManagement({}));

    expect(result.current.apiKey).toBe('');
    expect(result.current.hasApiKey).toBe(false);
  });

  it('should initialize with initial API key', () => {
    const { result } = renderHook(() => 
      useApiKeyManagement({ initialApiKey: 'test-key-123' })
    );

    expect(result.current.apiKey).toBe('test-key-123');
    expect(result.current.hasApiKey).toBe(true);
    expect(result.current.isKeyStored).toBe(true);
  });

  it('should update API key via updateApiKey', () => {
    const { result } = renderHook(() => useApiKeyManagement({}));

    act(() => {
      result.current.updateApiKey('new-key');
    });

    expect(result.current.apiKey).toBe('new-key');
    expect(result.current.hasApiKey).toBe(true);
  });

  it('should call onApiKeyChange callback when updating API key', () => {
    const onApiKeyChange = vi.fn();
    const { result } = renderHook(() => 
      useApiKeyManagement({ onApiKeyChange })
    );

    act(() => {
      result.current.updateApiKey('callback-key');
    });

    expect(onApiKeyChange).toHaveBeenCalledWith('callback-key');
  });

  it('should report hasApiKey false for whitespace-only key', () => {
    const { result } = renderHook(() => useApiKeyManagement({}));

    act(() => {
      result.current.updateApiKey('   ');
    });

    expect(result.current.hasApiKey).toBe(false);
  });

  it('should report hasApiKey true for non-empty key', () => {
    const { result } = renderHook(() => useApiKeyManagement({}));

    act(() => {
      result.current.updateApiKey('sk-valid-key');
    });

    expect(result.current.hasApiKey).toBe(true);
  });

  it('should set isKeyStored to true after saveKeyToLocalStorage', () => {
    const { result } = renderHook(() => useApiKeyManagement({}));

    act(() => {
      result.current.updateApiKey('key-to-save');
    });

    act(() => {
      result.current.saveKeyToLocalStorage();
    });

    expect(result.current.isKeyStored).toBe(true);
  });

  it('should set isKeyStored to false after clearStoredKey', () => {
    const { result } = renderHook(() => 
      useApiKeyManagement({ initialApiKey: 'initial' })
    );

    expect(result.current.isKeyStored).toBe(true);

    act(() => {
      result.current.clearStoredKey();
    });

    expect(result.current.isKeyStored).toBe(false);
  });

  it('should not update isKeyStored when saving empty key', () => {
    const { result } = renderHook(() => useApiKeyManagement({}));

    expect(result.current.isKeyStored).toBe(false);

    act(() => {
      result.current.updateApiKey('   ');
    });

    act(() => {
      result.current.saveKeyToLocalStorage();
    });

    expect(result.current.isKeyStored).toBe(false);
  });
});

