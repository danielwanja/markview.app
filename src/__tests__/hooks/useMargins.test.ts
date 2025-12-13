import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMargins } from '../../app/hooks/useMargins';
import { MARGIN_PRESETS } from '../../app/constants/margins';

describe('useMargins', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should initialize with first margin preset', () => {
    const { result } = renderHook(() => useMargins());

    expect(result.current.marginIndex).toBe(0);
    expect(result.current.currentMargin).toBe(MARGIN_PRESETS[0]);
  });

  it('should cycle to next margin preset', () => {
    const { result } = renderHook(() => useMargins());

    act(() => {
      result.current.cycleMargin();
    });

    expect(result.current.marginIndex).toBe(1);
    expect(result.current.currentMargin).toBe(MARGIN_PRESETS[1]);
  });

  it('should wrap around to first preset after last', () => {
    const { result } = renderHook(() => useMargins());

    // Cycle through all presets
    for (let i = 0; i < MARGIN_PRESETS.length; i++) {
      act(() => {
        result.current.cycleMargin();
      });
    }

    expect(result.current.marginIndex).toBe(0);
    expect(result.current.currentMargin).toBe(MARGIN_PRESETS[0]);
  });

  it('should show notification when cycling', () => {
    const { result } = renderHook(() => useMargins());

    expect(result.current.showNotification).toBe(false);

    act(() => {
      result.current.cycleMargin();
    });

    expect(result.current.showNotification).toBe(true);
  });

  it('should auto-hide notification after 2 seconds', () => {
    const { result } = renderHook(() => useMargins());

    act(() => {
      result.current.cycleMargin();
    });

    expect(result.current.showNotification).toBe(true);

    // Advance timers by 2 seconds
    act(() => {
      vi.advanceTimersByTime(2100);
    });

    expect(result.current.showNotification).toBe(false);
  });

  it('should allow direct index setting via setMarginIndex', () => {
    const { result } = renderHook(() => useMargins());

    act(() => {
      result.current.setMarginIndex(3);
    });

    expect(result.current.marginIndex).toBe(3);
    expect(result.current.currentMargin).toBe(MARGIN_PRESETS[3]);
  });

  it('should keep currentMargin in sync with marginIndex', () => {
    const { result } = renderHook(() => useMargins());

    for (let i = 0; i < MARGIN_PRESETS.length; i++) {
      act(() => {
        result.current.setMarginIndex(i);
      });

      expect(result.current.currentMargin).toBe(MARGIN_PRESETS[i]);
    }
  });
});

