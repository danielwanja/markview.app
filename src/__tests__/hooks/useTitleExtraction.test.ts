import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useTitleExtraction } from '../../app/hooks/useTitleExtraction';

describe('useTitleExtraction', () => {
  it('should return empty string for empty pages array', () => {
    const { result } = renderHook(() => useTitleExtraction([]));

    expect(result.current).toBe('');
  });

  it('should extract H1 title from first page', async () => {
    const pages = ['# My Presentation Title\n\nSome content here'];

    const { result } = renderHook(() => useTitleExtraction(pages));

    await waitFor(() => {
      expect(result.current).toBe('My Presentation Title');
    });
  });

  it('should extract H1 title even with leading content', async () => {
    const pages = ['Some intro text\n\n# The Main Title\n\nMore content'];

    const { result } = renderHook(() => useTitleExtraction(pages));

    await waitFor(() => {
      expect(result.current).toBe('The Main Title');
    });
  });

  it('should fallback to H2 if no H1 found', async () => {
    const pages = ['## Secondary Heading\n\nContent'];

    const { result } = renderHook(() => useTitleExtraction(pages));

    await waitFor(() => {
      expect(result.current).toBe('Secondary Heading');
    });
  });

  it('should fallback to any heading level if no H1 found', async () => {
    const pages = ['### Third Level Title\n\nContent'];

    const { result } = renderHook(() => useTitleExtraction(pages));

    await waitFor(() => {
      expect(result.current).toBe('Third Level Title');
    });
  });

  it('should fallback to first non-empty line if no headings', async () => {
    const pages = ['Just some plain text\nSecond line'];

    const { result } = renderHook(() => useTitleExtraction(pages));

    await waitFor(() => {
      expect(result.current).toBe('Just some plain text');
    });
  });

  it('should trim whitespace from extracted title', async () => {
    const pages = ['#   Title With Extra Spaces   '];

    const { result } = renderHook(() => useTitleExtraction(pages));

    await waitFor(() => {
      expect(result.current).toBe('Title With Extra Spaces');
    });
  });

  it('should truncate long first lines to 50 characters', async () => {
    const longText = 'This is a very long first line that exceeds fifty characters and should be truncated';
    const pages = [longText];

    const { result } = renderHook(() => useTitleExtraction(pages));

    await waitFor(() => {
      expect(result.current.length).toBeLessThanOrEqual(50);
    });
  });

  it('should skip empty lines when finding fallback title', async () => {
    const pages = ['\n\n\nActual content here'];

    const { result } = renderHook(() => useTitleExtraction(pages));

    await waitFor(() => {
      expect(result.current).toBe('Actual content here');
    });
  });

  it('should prefer H1 over other heading levels', async () => {
    const pages = ['## H2 First\n\n# The H1 Title\n\n### H3 Here'];

    const { result } = renderHook(() => useTitleExtraction(pages));

    await waitFor(() => {
      expect(result.current).toBe('The H1 Title');
    });
  });

  it('should update when pages change', async () => {
    const { result, rerender } = renderHook(
      ({ pages }) => useTitleExtraction(pages),
      { initialProps: { pages: ['# Initial Title'] } }
    );

    await waitFor(() => {
      expect(result.current).toBe('Initial Title');
    });

    rerender({ pages: ['# Updated Title'] });

    await waitFor(() => {
      expect(result.current).toBe('Updated Title');
    });
  });
});

