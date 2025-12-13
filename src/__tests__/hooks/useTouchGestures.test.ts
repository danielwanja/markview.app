import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTouchGestures } from '../../app/hooks/useTouchGestures';

describe('useTouchGestures', () => {
  const mockProps = {
    isMobile: true,
    pages: ['Page 1', 'Page 2', 'Page 3'],
    currentPage: 1,
    toolbarVisible: true,
    onPageChange: vi.fn(),
    onToolbarToggle: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createTouchEvent = (clientX: number, clientY: number) => ({
    touches: [{ clientX, clientY }],
    changedTouches: [{ clientX, clientY }],
  } as unknown as React.TouchEvent);

  it('should swipe left to go to next page', () => {
    const { result } = renderHook(() => useTouchGestures(mockProps));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(200, 100));
    });

    act(() => {
      result.current.handleTouchEnd(createTouchEvent(100, 100)); // Swipe left (200 -> 100)
    });

    expect(mockProps.onPageChange).toHaveBeenCalledWith(2);
  });

  it('should swipe right to go to previous page', () => {
    const { result } = renderHook(() => useTouchGestures(mockProps));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(100, 100));
    });

    act(() => {
      result.current.handleTouchEnd(createTouchEvent(200, 100)); // Swipe right (100 -> 200)
    });

    expect(mockProps.onPageChange).toHaveBeenCalledWith(0);
  });

  it('should not navigate left on first page', () => {
    const { result } = renderHook(() => useTouchGestures({
      ...mockProps,
      currentPage: 0,
    }));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(100, 100));
    });

    act(() => {
      result.current.handleTouchEnd(createTouchEvent(200, 100)); // Swipe right
    });

    expect(mockProps.onPageChange).not.toHaveBeenCalled();
  });

  it('should not navigate right on last page', () => {
    const { result } = renderHook(() => useTouchGestures({
      ...mockProps,
      currentPage: 2,
    }));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(200, 100));
    });

    act(() => {
      result.current.handleTouchEnd(createTouchEvent(100, 100)); // Swipe left
    });

    expect(mockProps.onPageChange).not.toHaveBeenCalled();
  });

  it('should swipe up to show toolbar when hidden', () => {
    const { result } = renderHook(() => useTouchGestures({
      ...mockProps,
      toolbarVisible: false,
    }));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(100, 200));
    });

    act(() => {
      result.current.handleTouchEnd(createTouchEvent(100, 100)); // Swipe up (200 -> 100)
    });

    expect(mockProps.onToolbarToggle).toHaveBeenCalledWith(true);
  });

  it('should swipe down to hide toolbar when visible', () => {
    const { result } = renderHook(() => useTouchGestures({
      ...mockProps,
      toolbarVisible: true,
    }));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(100, 100));
    });

    act(() => {
      result.current.handleTouchEnd(createTouchEvent(100, 200)); // Swipe down (100 -> 200)
    });

    expect(mockProps.onToolbarToggle).toHaveBeenCalledWith(false);
  });

  it('should not toggle toolbar on swipe up when already visible', () => {
    const { result } = renderHook(() => useTouchGestures({
      ...mockProps,
      toolbarVisible: true,
    }));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(100, 200));
    });

    act(() => {
      result.current.handleTouchEnd(createTouchEvent(100, 100)); // Swipe up
    });

    // onToolbarToggle should not be called because horizontal swipe is shorter
    expect(mockProps.onToolbarToggle).not.toHaveBeenCalled();
  });

  it('should ignore small swipes below minimum distance', () => {
    const { result } = renderHook(() => useTouchGestures(mockProps));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(100, 100));
    });

    act(() => {
      result.current.handleTouchEnd(createTouchEvent(130, 100)); // Only 30px swipe
    });

    expect(mockProps.onPageChange).not.toHaveBeenCalled();
    expect(mockProps.onToolbarToggle).not.toHaveBeenCalled();
  });

  it('should not handle gestures when not mobile', () => {
    const { result } = renderHook(() => useTouchGestures({
      ...mockProps,
      isMobile: false,
    }));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(200, 100));
    });

    act(() => {
      result.current.handleTouchEnd(createTouchEvent(100, 100));
    });

    expect(mockProps.onPageChange).not.toHaveBeenCalled();
  });

  it('should not handle gestures when pages are empty', () => {
    const { result } = renderHook(() => useTouchGestures({
      ...mockProps,
      pages: [],
    }));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(200, 100));
    });

    act(() => {
      result.current.handleTouchEnd(createTouchEvent(100, 100));
    });

    expect(mockProps.onPageChange).not.toHaveBeenCalled();
  });

  it('should prefer horizontal swipe over vertical when horizontal is larger', () => {
    const { result } = renderHook(() => useTouchGestures(mockProps));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(200, 100));
    });

    act(() => {
      // Horizontal: 100px, Vertical: 60px - horizontal wins
      result.current.handleTouchEnd(createTouchEvent(100, 160));
    });

    expect(mockProps.onPageChange).toHaveBeenCalledWith(2);
    expect(mockProps.onToolbarToggle).not.toHaveBeenCalled();
  });

  it('should prefer vertical swipe over horizontal when vertical is larger', () => {
    const { result } = renderHook(() => useTouchGestures({
      ...mockProps,
      toolbarVisible: false,
    }));

    act(() => {
      result.current.handleTouchStart(createTouchEvent(100, 200));
    });

    act(() => {
      // Horizontal: 30px, Vertical: 100px - vertical wins
      result.current.handleTouchEnd(createTouchEvent(130, 100));
    });

    expect(mockProps.onToolbarToggle).toHaveBeenCalledWith(true);
    expect(mockProps.onPageChange).not.toHaveBeenCalled();
  });
});

