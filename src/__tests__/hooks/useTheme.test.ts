import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from '../../app/hooks/useTheme';

describe('useTheme', () => {
  it('should initialize with default blue theme', () => {
    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe('blue');
  });

  it('should initialize with custom theme', () => {
    const { result } = renderHook(() => useTheme('dark'));

    expect(result.current.theme).toBe('dark');
  });

  it('should cycle theme from dark to light', () => {
    const { result } = renderHook(() => useTheme('dark'));

    act(() => {
      result.current.cycleTheme();
    });

    expect(result.current.theme).toBe('light');
  });

  it('should cycle theme from light to blue', () => {
    const { result } = renderHook(() => useTheme('light'));

    act(() => {
      result.current.cycleTheme();
    });

    expect(result.current.theme).toBe('blue');
  });

  it('should cycle theme from blue to dark', () => {
    const { result } = renderHook(() => useTheme('blue'));

    act(() => {
      result.current.cycleTheme();
    });

    expect(result.current.theme).toBe('dark');
  });

  it('should complete full cycle: dark -> light -> blue -> dark', () => {
    const { result } = renderHook(() => useTheme('dark'));

    act(() => result.current.cycleTheme());
    expect(result.current.theme).toBe('light');

    act(() => result.current.cycleTheme());
    expect(result.current.theme).toBe('blue');

    act(() => result.current.cycleTheme());
    expect(result.current.theme).toBe('dark');
  });

  it('should report isDark=true for dark theme', () => {
    const { result } = renderHook(() => useTheme('dark'));

    expect(result.current.isDark).toBe(true);
  });

  it('should report isDark=true for blue theme', () => {
    const { result } = renderHook(() => useTheme('blue'));

    expect(result.current.isDark).toBe(true);
  });

  it('should report isDark=false for light theme', () => {
    const { result } = renderHook(() => useTheme('light'));

    expect(result.current.isDark).toBe(false);
  });

  it('should provide themeStyles object', () => {
    const { result } = renderHook(() => useTheme('dark'));

    expect(result.current.themeStyles).toBeDefined();
    expect(result.current.themeStyles.classes).toBeDefined();
    expect(result.current.themeStyles.name).toBe('DARK');
  });

  it('should update themeStyles when theme changes', () => {
    const { result } = renderHook(() => useTheme('dark'));

    expect(result.current.themeStyles.name).toBe('DARK');

    act(() => {
      result.current.cycleTheme();
    });

    expect(result.current.themeStyles.name).toBe('LIGHT');
  });

  it('should allow direct theme setting via setTheme', () => {
    const { result } = renderHook(() => useTheme('dark'));

    act(() => {
      result.current.setTheme('light');
    });

    expect(result.current.theme).toBe('light');
  });
});

