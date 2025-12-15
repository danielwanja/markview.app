import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useMarkdownLoader } from '../../app/hooks/useMarkdownLoader';
import * as fileHandler from '../../utils/fileHandler';

// Mock the fileHandler module
vi.mock('../../utils/fileHandler', () => ({
  handleZipFile: vi.fn(),
}));

describe('useMarkdownLoader', () => {
  const originalLocation = window.location;
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = mockFetch;
    
    // Mock window.location
    Object.defineProperty(window, 'location', {
      value: { pathname: '/' },
      writable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      value: originalLocation,
      writable: true,
    });
  });

  describe('initial state', () => {
    it('should return initial state with empty values', () => {
      const { result } = renderHook(() => useMarkdownLoader());

      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBe('');
      expect(result.current.images).toBeInstanceOf(Map);
      expect(result.current.images.size).toBe(0);
      expect(result.current.markdownFiles).toEqual([]);
    });

    it('should provide setter functions', () => {
      const { result } = renderHook(() => useMarkdownLoader());

      expect(typeof result.current.setIsLoading).toBe('function');
      expect(typeof result.current.setError).toBe('function');
      expect(typeof result.current.setImages).toBe('function');
      expect(typeof result.current.setMarkdownFiles).toBe('function');
    });
  });

  describe('URL path handling', () => {
    it('should not load anything when path does not start with /@/', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/some/other/path' },
        writable: true,
      });

      const { result } = renderHook(() => useMarkdownLoader());

      // Wait a tick for useEffect to run
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });

      expect(mockFetch).not.toHaveBeenCalled();
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBe('');
    });

    it('should set error when no file URL is provided after /@/', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/' },
        writable: true,
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toBe('No file URL provided in the path');
      });
    });

    it('should set error for invalid URL encoding', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/%E0%A4%A' }, // Invalid percent encoding
        writable: true,
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toBe('Invalid URL encoding in path');
      });
    });

    it('should set error when URL does not start with http:// or https://', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/ftp://example.com/file.md' },
        writable: true,
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toBe('File URL must start with http:// or https://');
      });
    });

    it('should decode URL-encoded paths', async () => {
      const encodedUrl = encodeURIComponent('https://example.com/file.md');
      Object.defineProperty(window, 'location', {
        value: { pathname: `/@/${encodedUrl}` },
        writable: true,
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'text/markdown' }),
        text: () => Promise.resolve('# Hello'),
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith('https://example.com/file.md');
      });
    });
  });

  describe('HTTP error handling', () => {
    it('should handle 404 error', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/notfound.md' },
        writable: true,
      });

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toContain('File not found');
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('should handle 403 error', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/forbidden.md' },
        writable: true,
      });

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 403,
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toContain('Access denied');
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('should handle other HTTP errors', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/error.md' },
        writable: true,
      });

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toContain('Failed to load file (HTTP 500)');
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('markdown file loading', () => {
    it('should load markdown file from URL', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/presentation.md' },
        writable: true,
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'text/markdown' }),
        text: () => Promise.resolve('# My Presentation\n\nSlide content'),
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.markdownFiles).toHaveLength(1);
        expect(result.current.markdownFiles[0].content).toBe('# My Presentation\n\nSlide content');
        expect(result.current.markdownFiles[0].name).toBe('downloaded.md');
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('should set error for empty markdown file', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/empty.md' },
        writable: true,
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'text/markdown' }),
        text: () => Promise.resolve(''),
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toBe('The markdown file is empty');
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('should set error for whitespace-only markdown file', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/whitespace.md' },
        writable: true,
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'text/markdown' }),
        text: () => Promise.resolve('   \n\t\n  '),
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toBe('The markdown file is empty');
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('ZIP file loading', () => {
    it('should detect ZIP file by extension', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/presentation.zip' },
        writable: true,
      });

      const mockBlob = new Blob(['fake zip content'], { type: 'application/zip' });
      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'application/octet-stream' }),
        blob: () => Promise.resolve(mockBlob),
      });

      const mockHandleZipFile = vi.mocked(fileHandler.handleZipFile);
      mockHandleZipFile.mockResolvedValueOnce({
        markdownFiles: [{ name: 'readme.md', content: '# Test', path: 'readme.md' }],
        images: new Map([['image.png', 'data:image/png;base64,abc']]),
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(mockHandleZipFile).toHaveBeenCalled();
        expect(result.current.markdownFiles).toHaveLength(1);
        expect(result.current.images.size).toBe(1);
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('should detect ZIP file by content-type application/zip', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/download' },
        writable: true,
      });

      const mockBlob = new Blob(['fake zip content'], { type: 'application/zip' });
      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'application/zip' }),
        blob: () => Promise.resolve(mockBlob),
      });

      const mockHandleZipFile = vi.mocked(fileHandler.handleZipFile);
      mockHandleZipFile.mockResolvedValueOnce({
        markdownFiles: [{ name: 'slides.md', content: '# Slides', path: 'slides.md' }],
        images: new Map(),
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(mockHandleZipFile).toHaveBeenCalled();
        expect(result.current.markdownFiles).toHaveLength(1);
      });
    });

    it('should detect ZIP file by content-type application/x-zip-compressed', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/archive' },
        writable: true,
      });

      const mockBlob = new Blob(['fake zip content']);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'application/x-zip-compressed' }),
        blob: () => Promise.resolve(mockBlob),
      });

      const mockHandleZipFile = vi.mocked(fileHandler.handleZipFile);
      mockHandleZipFile.mockResolvedValueOnce({
        markdownFiles: [{ name: 'doc.md', content: '# Doc', path: 'doc.md' }],
        images: new Map(),
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(mockHandleZipFile).toHaveBeenCalled();
      });
    });

    it('should set error when ZIP contains no markdown files', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/images-only.zip' },
        writable: true,
      });

      const mockBlob = new Blob(['fake zip content']);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'application/zip' }),
        blob: () => Promise.resolve(mockBlob),
      });

      const mockHandleZipFile = vi.mocked(fileHandler.handleZipFile);
      mockHandleZipFile.mockResolvedValueOnce({
        markdownFiles: [],
        images: new Map([['img.png', 'data:image/png;base64,abc']]),
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toBe('No markdown files found in the ZIP archive');
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('should handle ZIP processing error', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/corrupted.zip' },
        writable: true,
      });

      const mockBlob = new Blob(['corrupted data']);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'application/zip' }),
        blob: () => Promise.resolve(mockBlob),
      });

      const mockHandleZipFile = vi.mocked(fileHandler.handleZipFile);
      mockHandleZipFile.mockRejectedValueOnce(new Error('Invalid ZIP format'));

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toContain('Error processing ZIP file');
        expect(result.current.error).toContain('Invalid ZIP format');
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('network error handling', () => {
    it('should handle CORS/network errors', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://cors-blocked.com/file.md' },
        writable: true,
      });

      const networkError = new TypeError('Failed to fetch');
      mockFetch.mockRejectedValueOnce(networkError);

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toContain('Network error');
        expect(result.current.error).toContain('CORS restrictions');
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('should handle generic fetch errors', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/file.md' },
        writable: true,
      });

      mockFetch.mockRejectedValueOnce(new Error('Connection timeout'));

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toContain('Error loading file');
        expect(result.current.error).toContain('Connection timeout');
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('should handle unknown error types', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/file.md' },
        writable: true,
      });

      mockFetch.mockRejectedValueOnce('Unknown error string');

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.error).toContain('Unknown error');
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('setter functions', () => {
    it('should update isLoading via setIsLoading', async () => {
      const { result } = renderHook(() => useMarkdownLoader());

      act(() => {
        result.current.setIsLoading(true);
      });

      expect(result.current.isLoading).toBe(true);

      act(() => {
        result.current.setIsLoading(false);
      });

      expect(result.current.isLoading).toBe(false);
    });

    it('should update error via setError', async () => {
      const { result } = renderHook(() => useMarkdownLoader());

      act(() => {
        result.current.setError('Custom error message');
      });

      expect(result.current.error).toBe('Custom error message');
    });

    it('should update images via setImages', async () => {
      const { result } = renderHook(() => useMarkdownLoader());

      const newImages = new Map([
        ['img1.png', 'data:image/png;base64,abc'],
        ['img2.jpg', 'data:image/jpeg;base64,xyz'],
      ]);

      act(() => {
        result.current.setImages(newImages);
      });

      expect(result.current.images.size).toBe(2);
      expect(result.current.images.get('img1.png')).toBe('data:image/png;base64,abc');
    });

    it('should update markdownFiles via setMarkdownFiles', async () => {
      const { result } = renderHook(() => useMarkdownLoader());

      const newFiles = [
        { name: 'file1.md', content: '# File 1', path: 'file1.md' },
        { name: 'file2.md', content: '# File 2', path: 'file2.md' },
      ];

      act(() => {
        result.current.setMarkdownFiles(newFiles);
      });

      expect(result.current.markdownFiles).toHaveLength(2);
      expect(result.current.markdownFiles[0].name).toBe('file1.md');
    });
  });

  describe('loading state', () => {
    it('should set isLoading to true while fetching', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/slow.md' },
        writable: true,
      });

      let resolvePromise: (value: unknown) => void;
      const slowPromise = new Promise(resolve => {
        resolvePromise = resolve;
      });

      mockFetch.mockReturnValueOnce(slowPromise);

      const { result } = renderHook(() => useMarkdownLoader());

      // Wait for the loading state to be set
      await waitFor(() => {
        expect(result.current.isLoading).toBe(true);
      });

      // Resolve the fetch
      resolvePromise!({
        ok: true,
        headers: new Headers({ 'content-type': 'text/plain' }),
        text: () => Promise.resolve('# Content'),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('edge cases', () => {
    it('should handle missing content-type header', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/file.md' },
        writable: true,
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers(), // No content-type
        text: () => Promise.resolve('# Markdown content'),
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(result.current.markdownFiles).toHaveLength(1);
        expect(result.current.error).toBe('');
      });
    });

    it('should handle URL with special characters', async () => {
      const specialUrl = 'https://example.com/path/to/file with spaces.md';
      const encodedUrl = encodeURIComponent(specialUrl);
      
      Object.defineProperty(window, 'location', {
        value: { pathname: `/@/${encodedUrl}` },
        writable: true,
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'text/markdown' }),
        text: () => Promise.resolve('# Test'),
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(specialUrl);
      });
    });

    it('should handle uppercase ZIP extension', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/@/https://example.com/archive.ZIP' },
        writable: true,
      });

      const mockBlob = new Blob(['zip content']);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Headers({}),
        blob: () => Promise.resolve(mockBlob),
      });

      const mockHandleZipFile = vi.mocked(fileHandler.handleZipFile);
      mockHandleZipFile.mockResolvedValueOnce({
        markdownFiles: [{ name: 'test.md', content: '# Test', path: 'test.md' }],
        images: new Map(),
      });

      const { result } = renderHook(() => useMarkdownLoader());

      await waitFor(() => {
        expect(mockHandleZipFile).toHaveBeenCalled();
      });
    });
  });
});

