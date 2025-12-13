import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useKeyboardShortcuts } from '../../app/hooks/useKeyboardShortcuts';
import { createRef, RefObject } from 'react';

describe('useKeyboardShortcuts', () => {
  const mockProps = {
    currentPage: 1,
    pagesLength: 5,
    showGrid: false,
    showAIMode: false,
    showPDFConfig: false,
    showPDFViewer: false,
    contentRef: createRef<HTMLDivElement>(),
    onPageChange: vi.fn(),
    onGridOpen: vi.fn(),
    onAIModeOpen: vi.fn(),
    onPDFConfigOpen: vi.fn(),
    onThemeToggle: vi.fn(),
    onCodeWrapToggle: vi.fn(),
    onMarginCycle: vi.fn(),
    onReset: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const dispatchKeyEvent = (key: string, options: Partial<KeyboardEventInit> = {}) => {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      ...options,
    });
    window.dispatchEvent(event);
  };

  it('should call onThemeToggle when pressing "t"', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('t');

    expect(mockProps.onThemeToggle).toHaveBeenCalledTimes(1);
  });

  it('should call onAIModeOpen when pressing "r"', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('r');

    expect(mockProps.onAIModeOpen).toHaveBeenCalledTimes(1);
  });

  it('should call onPDFConfigOpen when pressing "p"', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('p');

    expect(mockProps.onPDFConfigOpen).toHaveBeenCalledTimes(1);
  });

  it('should call onMarginCycle when pressing "m"', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('m');

    expect(mockProps.onMarginCycle).toHaveBeenCalledTimes(1);
  });

  it('should call onGridOpen when pressing "Escape"', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('Escape');

    expect(mockProps.onGridOpen).toHaveBeenCalledTimes(1);
  });

  it('should call onCodeWrapToggle when pressing "w"', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('w');

    expect(mockProps.onCodeWrapToggle).toHaveBeenCalledTimes(1);
  });

  it('should navigate to previous page on ArrowLeft', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('ArrowLeft');

    expect(mockProps.onPageChange).toHaveBeenCalledWith(0);
  });

  it('should navigate to next page on ArrowRight', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('ArrowRight');

    expect(mockProps.onPageChange).toHaveBeenCalledWith(2);
  });

  it('should navigate to first page on Home', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('Home');

    expect(mockProps.onPageChange).toHaveBeenCalledWith(0);
  });

  it('should navigate to last page on End', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('End');

    expect(mockProps.onPageChange).toHaveBeenCalledWith(4);
  });

  it('should navigate to next page on Space', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent(' ');

    expect(mockProps.onPageChange).toHaveBeenCalledWith(2);
  });

  it('should call onReset on Ctrl+C', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('c', { ctrlKey: true });

    expect(mockProps.onReset).toHaveBeenCalledTimes(1);
  });

  it('should NOT call onReset on Cmd+C (Mac copy)', () => {
    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('c', { metaKey: true });

    expect(mockProps.onReset).not.toHaveBeenCalled();
  });

  it('should not handle shortcuts when showGrid is true', () => {
    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      showGrid: true,
    }));

    dispatchKeyEvent('ArrowRight');

    // Theme toggle should still work
    expect(mockProps.onPageChange).not.toHaveBeenCalled();
  });

  it('should not handle shortcuts when showAIMode is true', () => {
    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      showAIMode: true,
    }));

    dispatchKeyEvent('ArrowRight');

    expect(mockProps.onPageChange).not.toHaveBeenCalled();
  });

  it('should not handle shortcuts when pagesLength is 0', () => {
    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      pagesLength: 0,
    }));

    dispatchKeyEvent('ArrowRight');

    expect(mockProps.onPageChange).not.toHaveBeenCalled();
  });

  it('should not navigate left when on first page', () => {
    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      currentPage: 0,
    }));

    dispatchKeyEvent('ArrowLeft');

    expect(mockProps.onPageChange).not.toHaveBeenCalled();
  });

  it('should not navigate right when on last page', () => {
    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      currentPage: 4,
      pagesLength: 5,
    }));

    dispatchKeyEvent('ArrowRight');

    expect(mockProps.onPageChange).not.toHaveBeenCalled();
  });

  it('should not navigate with Space when on last page', () => {
    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      currentPage: 4,
      pagesLength: 5,
    }));

    dispatchKeyEvent(' ');

    expect(mockProps.onPageChange).not.toHaveBeenCalled();
  });

  it('should allow theme toggle even when showGrid is true', () => {
    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      showGrid: true,
    }));

    dispatchKeyEvent('t');

    expect(mockProps.onThemeToggle).toHaveBeenCalledTimes(1);
  });

  it('should scroll down on ArrowDown', () => {
    const mockDiv = {
      scrollBy: vi.fn(),
      clientHeight: 500,
    };
    const contentRef = { current: mockDiv as unknown as HTMLDivElement };

    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      contentRef,
    }));

    dispatchKeyEvent('ArrowDown');

    expect(mockDiv.scrollBy).toHaveBeenCalledWith({
      top: 100,
      behavior: 'smooth',
    });
  });

  it('should scroll up on ArrowUp', () => {
    const mockDiv = {
      scrollBy: vi.fn(),
      clientHeight: 500,
    };
    const contentRef = { current: mockDiv as unknown as HTMLDivElement };

    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      contentRef,
    }));

    dispatchKeyEvent('ArrowUp');

    expect(mockDiv.scrollBy).toHaveBeenCalledWith({
      top: -100,
      behavior: 'smooth',
    });
  });

  it('should page down on PageDown', () => {
    const mockDiv = {
      scrollBy: vi.fn(),
      clientHeight: 500,
    };
    const contentRef = { current: mockDiv as unknown as HTMLDivElement };

    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      contentRef,
    }));

    dispatchKeyEvent('PageDown');

    expect(mockDiv.scrollBy).toHaveBeenCalledWith({
      top: 450, // 500 * 0.9
      behavior: 'smooth',
    });
  });

  it('should page up on PageUp', () => {
    const mockDiv = {
      scrollBy: vi.fn(),
      clientHeight: 500,
    };
    const contentRef = { current: mockDiv as unknown as HTMLDivElement };

    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      contentRef,
    }));

    dispatchKeyEvent('PageUp');

    expect(mockDiv.scrollBy).toHaveBeenCalledWith({
      top: -450, // -500 * 0.9
      behavior: 'smooth',
    });
  });

  it('should not handle shortcuts when focused on input element', () => {
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();

    renderHook(() => useKeyboardShortcuts(mockProps));

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
    });
    Object.defineProperty(event, 'target', { value: input });
    window.dispatchEvent(event);

    // Should not navigate because we're in an input
    expect(mockProps.onPageChange).not.toHaveBeenCalled();

    document.body.removeChild(input);
  });

  it('should not handle shortcuts when focused on textarea', () => {
    const textarea = document.createElement('textarea');
    document.body.appendChild(textarea);
    textarea.focus();

    renderHook(() => useKeyboardShortcuts(mockProps));

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
    });
    Object.defineProperty(event, 'target', { value: textarea });
    window.dispatchEvent(event);

    expect(mockProps.onPageChange).not.toHaveBeenCalled();

    document.body.removeChild(textarea);
  });

  it('should handle fullscreen toggle with "f" key', () => {
    const mockRequestFullscreen = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(document.documentElement, 'requestFullscreen', {
      value: mockRequestFullscreen,
      configurable: true,
    });

    // Start without fullscreen
    Object.defineProperty(document, 'fullscreenElement', {
      value: null,
      configurable: true,
    });

    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('f');

    expect(mockRequestFullscreen).toHaveBeenCalled();
  });

  it('should exit fullscreen with "f" key when already fullscreen', () => {
    const mockExitFullscreen = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(document, 'exitFullscreen', {
      value: mockExitFullscreen,
      configurable: true,
    });

    // Simulate fullscreen mode
    Object.defineProperty(document, 'fullscreenElement', {
      value: document.documentElement,
      configurable: true,
    });

    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('f');

    expect(mockExitFullscreen).toHaveBeenCalled();
  });

  it('should open help link with "h" key', () => {
    const mockWindowOpen = vi.fn();
    const originalWindowOpen = window.open;
    window.open = mockWindowOpen;

    renderHook(() => useKeyboardShortcuts(mockProps));

    dispatchKeyEvent('h');

    expect(mockWindowOpen).toHaveBeenCalledWith(
      expect.stringContaining('markview.app'),
      '_blank'
    );

    window.open = originalWindowOpen;
  });

  it('should cleanup event listener on unmount', () => {
    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');

    const { unmount } = renderHook(() => useKeyboardShortcuts(mockProps));

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));

    removeEventListenerSpy.mockRestore();
  });

  it('should not scroll when contentRef.current is null', () => {
    const contentRef = { current: null };

    renderHook(() => useKeyboardShortcuts({
      ...mockProps,
      contentRef: contentRef as RefObject<HTMLDivElement>,
    }));

    // Should not throw
    dispatchKeyEvent('ArrowDown');
    dispatchKeyEvent('PageDown');
  });
});

