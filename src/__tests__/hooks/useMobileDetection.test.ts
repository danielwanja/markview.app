import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMobileDetection } from '../../app/hooks/useMobileDetection';

describe('useMobileDetection', () => {
  const originalWindow = { ...window };
  let resizeCallback: (() => void) | null = null;

  beforeEach(() => {
    // Mock addEventListener to capture resize callback
    vi.spyOn(window, 'addEventListener').mockImplementation((event, callback) => {
      if (event === 'resize') {
        resizeCallback = callback as () => void;
      }
    });
    vi.spyOn(window, 'removeEventListener').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resizeCallback = null;
    // Restore original window properties
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: originalWindow.innerWidth,
    });
  });

  it('should return false for desktop (large screen, no touch)', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1920,
    });
    Object.defineProperty(window, 'ontouchstart', {
      writable: true,
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(navigator, 'maxTouchPoints', {
      writable: true,
      configurable: true,
      value: 0,
    });

    const { result } = renderHook(() => useMobileDetection());

    expect(result.current).toBe(false);
  });

  it('should return false for large screen with touch', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1920,
    });
    Object.defineProperty(window, 'ontouchstart', {
      writable: true,
      configurable: true,
      value: () => {},
    });

    const { result } = renderHook(() => useMobileDetection());

    // Large screen should return false even with touch
    expect(result.current).toBe(false);
  });

  it('should return true for small screen with touch', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768,
    });
    Object.defineProperty(window, 'ontouchstart', {
      writable: true,
      configurable: true,
      value: () => {},
    });

    const { result } = renderHook(() => useMobileDetection());

    expect(result.current).toBe(true);
  });

  it('should return false for small screen without touch', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768,
    });
    // Delete ontouchstart to simulate no touch support
    delete (window as any).ontouchstart;
    Object.defineProperty(navigator, 'maxTouchPoints', {
      writable: true,
      configurable: true,
      value: 0,
    });

    const { result } = renderHook(() => useMobileDetection());

    // Should be false because no touch support, even with small screen
    expect(result.current).toBe(false);
  });

  it('should detect touch via maxTouchPoints', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768,
    });
    Object.defineProperty(window, 'ontouchstart', {
      writable: true,
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(navigator, 'maxTouchPoints', {
      writable: true,
      configurable: true,
      value: 5,
    });

    const { result } = renderHook(() => useMobileDetection());

    expect(result.current).toBe(true);
  });

  it('should add resize event listener on mount', () => {
    renderHook(() => useMobileDetection());

    expect(window.addEventListener).toHaveBeenCalledWith('resize', expect.any(Function));
  });

  it('should remove resize event listener on unmount', () => {
    const { unmount } = renderHook(() => useMobileDetection());

    unmount();

    expect(window.removeEventListener).toHaveBeenCalledWith('resize', expect.any(Function));
  });

  it('should update on window resize', () => {
    // Start with desktop size
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1920,
    });
    Object.defineProperty(window, 'ontouchstart', {
      writable: true,
      configurable: true,
      value: () => {},
    });

    const { result } = renderHook(() => useMobileDetection());

    expect(result.current).toBe(false);

    // Simulate resize to mobile size
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768,
    });

    act(() => {
      if (resizeCallback) {
        resizeCallback();
      }
    });

    expect(result.current).toBe(true);
  });
});

