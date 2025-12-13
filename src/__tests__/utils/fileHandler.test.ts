import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  resolveImageReferences,
  handleZipFile,
  handleFolderDrop,
  handleSingleFile,
} from '../../utils/fileHandler';
import JSZip from 'jszip';

// Mock JSZip
vi.mock('jszip', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      loadAsync: vi.fn(),
    })),
  };
});

describe('fileHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('resolveImageReferences', () => {
    it('should resolve relative image paths', () => {
      const markdown = '![Alt text](images/photo.png)';
      const markdownPath = 'docs/readme.md';
      const images = new Map([
        ['docs/images/photo.png', 'data:image/png;base64,abc123'],
      ]);

      const result = resolveImageReferences(markdown, markdownPath, images);

      expect(result).toContain('data:image/png;base64,abc123');
    });

    it('should preserve absolute HTTP URLs', () => {
      const markdown = '![Logo](https://example.com/logo.png)';
      const result = resolveImageReferences(markdown, 'readme.md', new Map());

      expect(result).toBe('![Logo](https://example.com/logo.png)');
    });

    it('should preserve absolute HTTPS URLs', () => {
      const markdown = '![Logo](http://example.com/logo.png)';
      const result = resolveImageReferences(markdown, 'readme.md', new Map());

      expect(result).toBe('![Logo](http://example.com/logo.png)');
    });

    it('should preserve data URLs', () => {
      const dataUrl = 'data:image/png;base64,existingdata';
      const markdown = `![Image](${dataUrl})`;
      const result = resolveImageReferences(markdown, 'readme.md', new Map());

      expect(result).toContain(dataUrl);
    });

    it('should handle multiple images in content', () => {
      const markdown = `
# Gallery

![Image 1](img1.png)
![Image 2](img2.jpg)
`;
      const images = new Map([
        ['img1.png', 'data:image/png;base64,img1data'],
        ['img2.jpg', 'data:image/jpeg;base64,img2data'],
      ]);

      const result = resolveImageReferences(markdown, 'readme.md', images);

      expect(result).toContain('data:image/png;base64,img1data');
      expect(result).toContain('data:image/jpeg;base64,img2data');
    });

    it('should preserve alt text when resolving images', () => {
      const markdown = '![My descriptive alt text](photo.png)';
      const images = new Map([['photo.png', 'data:image/png;base64,abc']]);

      const result = resolveImageReferences(markdown, 'readme.md', images);

      expect(result).toContain('My descriptive alt text');
    });

    it('should handle images in subdirectories', () => {
      const markdown = '![Photo](assets/images/photo.png)';
      const markdownPath = 'project/docs/readme.md';
      const images = new Map([
        ['project/docs/assets/images/photo.png', 'data:image/png;base64,subdir'],
      ]);

      const result = resolveImageReferences(markdown, markdownPath, images);

      expect(result).toContain('data:image/png;base64,subdir');
    });

    it('should fallback to matching by filename when full path not found', () => {
      const markdown = '![Logo](logo.png)';
      const images = new Map([
        ['some/nested/path/logo.png', 'data:image/png;base64,fallback'],
      ]);

      const result = resolveImageReferences(markdown, 'readme.md', images);

      expect(result).toContain('data:image/png;base64,fallback');
    });

    it('should preserve original reference when image not found', () => {
      const markdown = '![Missing](notfound.png)';
      const result = resolveImageReferences(markdown, 'readme.md', new Map());

      expect(result).toBe('![Missing](notfound.png)');
    });

    it('should handle markdown without any images', () => {
      const markdown = '# Title\n\nSome text without images.';
      const result = resolveImageReferences(markdown, 'readme.md', new Map());

      expect(result).toBe(markdown);
    });

    it('should handle empty alt text', () => {
      const markdown = '![](image.png)';
      const images = new Map([['image.png', 'data:image/png;base64,noalt']]);

      const result = resolveImageReferences(markdown, 'readme.md', images);

      expect(result).toContain('![]');
      expect(result).toContain('data:image/png;base64,noalt');
    });

    it('should handle markdown file at root level (no directory)', () => {
      const markdown = '![Image](photo.png)';
      const markdownPath = 'readme.md';
      const images = new Map([['photo.png', 'data:image/png;base64,root']]);

      const result = resolveImageReferences(markdown, markdownPath, images);

      expect(result).toContain('data:image/png;base64,root');
    });

    it('should handle absolute image paths starting with /', () => {
      const markdown = '![Image](/images/logo.png)';
      const images = new Map([['/images/logo.png', 'data:image/png;base64,absolute']]);

      const result = resolveImageReferences(markdown, 'docs/readme.md', images);

      expect(result).toContain('data:image/png;base64,absolute');
    });

    it('should normalize backslashes in paths', () => {
      const markdown = '![Image](images\\photo.png)';
      const markdownPath = 'docs/readme.md';
      const images = new Map([
        ['docs/images/photo.png', 'data:image/png;base64,backslash'],
      ]);

      const result = resolveImageReferences(markdown, markdownPath, images);

      expect(result).toContain('data:image/png;base64,backslash');
    });
  });

  describe('handleZipFile', () => {
    it('should process ZIP file with markdown and images', async () => {
      const mockZipInstance = {
        loadAsync: vi.fn().mockResolvedValue({
          files: {
            'readme.md': {
              dir: false,
              async: vi.fn().mockResolvedValue('# Hello World'),
            },
            'images/': {
              dir: true,
            },
            'images/logo.png': {
              dir: false,
              async: vi.fn().mockImplementation((type: string) => {
                if (type === 'blob') {
                  return Promise.resolve(new Blob(['fake image'], { type: 'image/png' }));
                }
                return Promise.resolve('');
              }),
            },
          },
        }),
      };

      vi.mocked(JSZip).mockImplementation(() => mockZipInstance as unknown as JSZip);

      // Mock FileReader
      const mockFileReader = {
        readAsDataURL: vi.fn(),
        onload: null as (() => void) | null,
        onerror: null as (() => void) | null,
        result: 'data:image/png;base64,fakedata',
      };
      vi.spyOn(global, 'FileReader').mockImplementation(
        () => mockFileReader as unknown as FileReader
      );

      const file = new File(['fake zip content'], 'test.zip', { type: 'application/zip' });

      const resultPromise = handleZipFile(file);

      // Trigger the onload callback
      await new Promise(resolve => setTimeout(resolve, 0));
      if (mockFileReader.onload) {
        mockFileReader.onload();
      }

      const result = await resultPromise;

      expect(result.markdownFiles).toHaveLength(1);
      expect(result.markdownFiles[0].name).toBe('readme.md');
      expect(result.markdownFiles[0].content).toBe('# Hello World');
    });

    it('should handle ZIP with multiple markdown files', async () => {
      const mockZipInstance = {
        loadAsync: vi.fn().mockResolvedValue({
          files: {
            'docs/intro.md': {
              dir: false,
              async: vi.fn().mockResolvedValue('# Intro'),
            },
            'docs/chapter1.md': {
              dir: false,
              async: vi.fn().mockResolvedValue('# Chapter 1'),
            },
            'docs/chapter2.markdown': {
              dir: false,
              async: vi.fn().mockResolvedValue('# Chapter 2'),
            },
          },
        }),
      };

      vi.mocked(JSZip).mockImplementation(() => mockZipInstance as unknown as JSZip);

      const file = new File(['content'], 'archive.zip', { type: 'application/zip' });
      const result = await handleZipFile(file);

      expect(result.markdownFiles).toHaveLength(3);
      expect(result.markdownFiles.map(f => f.name)).toContain('intro.md');
      expect(result.markdownFiles.map(f => f.name)).toContain('chapter1.md');
      expect(result.markdownFiles.map(f => f.name)).toContain('chapter2.markdown');
    });

    it('should handle ZIP with various image formats', async () => {
      const createImageEntry = () => ({
        dir: false,
        async: vi.fn().mockImplementation((type: string) => {
          if (type === 'blob') {
            return Promise.resolve(new Blob(['fake'], { type: 'image/png' }));
          }
          return Promise.resolve('');
        }),
      });

      const mockZipInstance = {
        loadAsync: vi.fn().mockResolvedValue({
          files: {
            'images/photo.jpg': createImageEntry(),
            'images/icon.jpeg': createImageEntry(),
            'images/logo.png': createImageEntry(),
            'images/animation.gif': createImageEntry(),
            'images/vector.svg': createImageEntry(),
            'images/modern.webp': createImageEntry(),
            'images/bitmap.bmp': createImageEntry(),
          },
        }),
      };

      vi.mocked(JSZip).mockImplementation(() => mockZipInstance as unknown as JSZip);

      const mockFileReader = {
        readAsDataURL: vi.fn(),
        onload: null as (() => void) | null,
        result: 'data:image/png;base64,test',
      };
      vi.spyOn(global, 'FileReader').mockImplementation(
        () => mockFileReader as unknown as FileReader
      );

      const file = new File(['content'], 'images.zip', { type: 'application/zip' });
      const resultPromise = handleZipFile(file);

      // Trigger all onload callbacks
      await new Promise(resolve => setTimeout(resolve, 10));
      for (let i = 0; i < 7; i++) {
        if (mockFileReader.onload) {
          mockFileReader.onload();
        }
        await new Promise(resolve => setTimeout(resolve, 0));
      }

      const result = await resultPromise;

      expect(result.images.size).toBe(7);
    });

    it('should skip directories in ZIP', async () => {
      const mockZipInstance = {
        loadAsync: vi.fn().mockResolvedValue({
          files: {
            'docs/': { dir: true },
            'images/': { dir: true },
            'docs/readme.md': {
              dir: false,
              async: vi.fn().mockResolvedValue('# Content'),
            },
          },
        }),
      };

      vi.mocked(JSZip).mockImplementation(() => mockZipInstance as unknown as JSZip);

      const file = new File(['content'], 'test.zip', { type: 'application/zip' });
      const result = await handleZipFile(file);

      expect(result.markdownFiles).toHaveLength(1);
    });

    it('should normalize paths in ZIP entries', async () => {
      const mockZipInstance = {
        loadAsync: vi.fn().mockResolvedValue({
          files: {
            'DOCS\\README.MD': {
              dir: false,
              async: vi.fn().mockResolvedValue('# Test'),
            },
          },
        }),
      };

      vi.mocked(JSZip).mockImplementation(() => mockZipInstance as unknown as JSZip);

      const file = new File(['content'], 'test.zip', { type: 'application/zip' });
      const result = await handleZipFile(file);

      expect(result.markdownFiles).toHaveLength(1);
      expect(result.markdownFiles[0].path).toBe('docs/readme.md');
    });
  });

  describe('handleSingleFile', () => {
    it('should handle .md file', async () => {
      const file = new File(['# Hello World'], 'test.md', { type: 'text/markdown' });
      const result = await handleSingleFile(file);

      expect(result.markdownFiles).toHaveLength(1);
      expect(result.markdownFiles[0].name).toBe('test.md');
      expect(result.markdownFiles[0].content).toBe('# Hello World');
      expect(result.images.size).toBe(0);
    });

    it('should handle .markdown file', async () => {
      const file = new File(['# Markdown'], 'doc.markdown', { type: 'text/markdown' });
      const result = await handleSingleFile(file);

      expect(result.markdownFiles).toHaveLength(1);
      expect(result.markdownFiles[0].name).toBe('doc.markdown');
    });

    it('should handle uppercase .MD extension', async () => {
      const file = new File(['# Content'], 'README.MD', { type: 'text/markdown' });
      const result = await handleSingleFile(file);

      expect(result.markdownFiles).toHaveLength(1);
    });

    it('should throw error for non-markdown file', async () => {
      const file = new File(['content'], 'document.txt', { type: 'text/plain' });

      await expect(handleSingleFile(file)).rejects.toThrow(
        'File must be a markdown file (.md or .markdown)'
      );
    });

    it('should throw error for image file', async () => {
      const file = new File(['binary'], 'photo.png', { type: 'image/png' });

      await expect(handleSingleFile(file)).rejects.toThrow(
        'File must be a markdown file (.md or .markdown)'
      );
    });

    it('should normalize file path', async () => {
      const file = new File(['# Test'], 'README.MD', { type: 'text/markdown' });
      const result = await handleSingleFile(file);

      expect(result.markdownFiles[0].path).toBe('readme.md');
    });
  });

  describe('handleFolderDrop', () => {
    it('should process dropped files', async () => {
      const mockFile = new File(['# Hello'], 'readme.md', { type: 'text/markdown' });
      
      const mockFileEntry: Partial<FileSystemFileEntry> = {
        isFile: true,
        isDirectory: false,
        name: 'readme.md',
        file: (callback: (file: File) => void) => callback(mockFile),
      };

      const mockItem = {
        kind: 'file',
        webkitGetAsEntry: () => mockFileEntry as FileSystemEntry,
      };

      const mockItems = {
        length: 1,
        [0]: mockItem,
      } as unknown as DataTransferItemList;

      const result = await handleFolderDrop(mockItems);

      expect(result.markdownFiles).toHaveLength(1);
      expect(result.markdownFiles[0].content).toBe('# Hello');
    });

    it('should traverse directory structure', async () => {
      const mockMdFile = new File(['# Content'], 'doc.md', { type: 'text/markdown' });
      const mockImgBlob = new Blob(['fake image'], { type: 'image/png' });
      const mockImgFile = new File([mockImgBlob], 'image.png', { type: 'image/png' });

      const mockMdEntry: Partial<FileSystemFileEntry> = {
        isFile: true,
        isDirectory: false,
        name: 'doc.md',
        file: (callback: (file: File) => void) => callback(mockMdFile),
      };

      const mockImgEntry: Partial<FileSystemFileEntry> = {
        isFile: true,
        isDirectory: false,
        name: 'image.png',
        file: (callback: (file: File) => void) => callback(mockImgFile),
      };

      const mockDirEntry: Partial<FileSystemDirectoryEntry> = {
        isFile: false,
        isDirectory: true,
        name: 'docs',
        createReader: () => ({
          readEntries: (callback: (entries: FileSystemEntry[]) => void) => {
            callback([mockMdEntry as FileSystemEntry, mockImgEntry as FileSystemEntry]);
          },
        }) as FileSystemDirectoryReader,
      };

      const mockItem = {
        kind: 'file',
        webkitGetAsEntry: () => mockDirEntry as FileSystemEntry,
      };

      const mockItems = {
        length: 1,
        [0]: mockItem,
      } as unknown as DataTransferItemList;

      // Mock FileReader for image processing
      const mockFileReader = {
        readAsDataURL: vi.fn(),
        onload: null as (() => void) | null,
        result: 'data:image/png;base64,test',
      };
      vi.spyOn(global, 'FileReader').mockImplementation(
        () => mockFileReader as unknown as FileReader
      );

      const resultPromise = handleFolderDrop(mockItems);

      // Trigger FileReader onload
      await new Promise(resolve => setTimeout(resolve, 10));
      if (mockFileReader.onload) {
        mockFileReader.onload();
      }

      const result = await resultPromise;

      expect(result.markdownFiles).toHaveLength(1);
      expect(result.markdownFiles[0].path).toContain('docs/doc.md');
    });

    it('should skip non-file items', async () => {
      const mockItem = {
        kind: 'string', // Not a file
        webkitGetAsEntry: () => null,
      };

      const mockItems = {
        length: 1,
        [0]: mockItem,
      } as unknown as DataTransferItemList;

      const result = await handleFolderDrop(mockItems);

      expect(result.markdownFiles).toHaveLength(0);
      expect(result.images.size).toBe(0);
    });

    it('should handle null entry from webkitGetAsEntry', async () => {
      const mockItem = {
        kind: 'file',
        webkitGetAsEntry: () => null,
      };

      const mockItems = {
        length: 1,
        [0]: mockItem,
      } as unknown as DataTransferItemList;

      const result = await handleFolderDrop(mockItems);

      expect(result.markdownFiles).toHaveLength(0);
    });

    it('should handle multiple dropped items', async () => {
      const mockFile1 = new File(['# File 1'], 'file1.md', { type: 'text/markdown' });
      const mockFile2 = new File(['# File 2'], 'file2.md', { type: 'text/markdown' });

      const mockEntry1: Partial<FileSystemFileEntry> = {
        isFile: true,
        isDirectory: false,
        name: 'file1.md',
        file: (callback: (file: File) => void) => callback(mockFile1),
      };

      const mockEntry2: Partial<FileSystemFileEntry> = {
        isFile: true,
        isDirectory: false,
        name: 'file2.md',
        file: (callback: (file: File) => void) => callback(mockFile2),
      };

      const mockItems = {
        length: 2,
        [0]: {
          kind: 'file',
          webkitGetAsEntry: () => mockEntry1 as FileSystemEntry,
        },
        [1]: {
          kind: 'file',
          webkitGetAsEntry: () => mockEntry2 as FileSystemEntry,
        },
      } as unknown as DataTransferItemList;

      const result = await handleFolderDrop(mockItems);

      expect(result.markdownFiles).toHaveLength(2);
    });

    it('should skip non-markdown/non-image files', async () => {
      const mockFile = new File(['content'], 'document.txt', { type: 'text/plain' });

      const mockEntry: Partial<FileSystemFileEntry> = {
        isFile: true,
        isDirectory: false,
        name: 'document.txt',
        file: (callback: (file: File) => void) => callback(mockFile),
      };

      const mockItem = {
        kind: 'file',
        webkitGetAsEntry: () => mockEntry as FileSystemEntry,
      };

      const mockItems = {
        length: 1,
        [0]: mockItem,
      } as unknown as DataTransferItemList;

      const result = await handleFolderDrop(mockItems);

      expect(result.markdownFiles).toHaveLength(0);
      expect(result.images.size).toBe(0);
    });

    it('should handle nested directories', async () => {
      const mockFile = new File(['# Nested'], 'nested.md', { type: 'text/markdown' });

      const mockFileEntry: Partial<FileSystemFileEntry> = {
        isFile: true,
        isDirectory: false,
        name: 'nested.md',
        file: (callback: (file: File) => void) => callback(mockFile),
      };

      const mockInnerDir: Partial<FileSystemDirectoryEntry> = {
        isFile: false,
        isDirectory: true,
        name: 'inner',
        createReader: () => ({
          readEntries: (callback: (entries: FileSystemEntry[]) => void) => {
            callback([mockFileEntry as FileSystemEntry]);
          },
        }) as FileSystemDirectoryReader,
      };

      const mockOuterDir: Partial<FileSystemDirectoryEntry> = {
        isFile: false,
        isDirectory: true,
        name: 'outer',
        createReader: () => ({
          readEntries: (callback: (entries: FileSystemEntry[]) => void) => {
            callback([mockInnerDir as FileSystemEntry]);
          },
        }) as FileSystemDirectoryReader,
      };

      const mockItem = {
        kind: 'file',
        webkitGetAsEntry: () => mockOuterDir as FileSystemEntry,
      };

      const mockItems = {
        length: 1,
        [0]: mockItem,
      } as unknown as DataTransferItemList;

      const result = await handleFolderDrop(mockItems);

      expect(result.markdownFiles).toHaveLength(1);
      expect(result.markdownFiles[0].path).toContain('outer/inner/nested.md');
    });
  });

  describe('helper functions coverage', () => {
    describe('isMarkdownFile', () => {
      it('should detect .md extension', async () => {
        const file = new File(['content'], 'test.md');
        const result = await handleSingleFile(file);
        expect(result.markdownFiles).toHaveLength(1);
      });

      it('should detect .MARKDOWN extension (case insensitive)', async () => {
        const file = new File(['content'], 'test.MARKDOWN');
        const result = await handleSingleFile(file);
        expect(result.markdownFiles).toHaveLength(1);
      });
    });

    describe('isImageFile', () => {
      it('should detect various image extensions via ZIP', async () => {
        const extensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.bmp'];

        for (const ext of extensions) {
          const createImageEntry = () => ({
            dir: false,
            async: vi.fn().mockImplementation((type: string) => {
              if (type === 'blob') {
                return Promise.resolve(new Blob(['fake']));
              }
              return Promise.resolve('');
            }),
          });

          const mockZipInstance = {
            loadAsync: vi.fn().mockResolvedValue({
              files: {
                [`image${ext}`]: createImageEntry(),
              },
            }),
          };

          vi.mocked(JSZip).mockImplementation(() => mockZipInstance as unknown as JSZip);

          const mockFileReader = {
            readAsDataURL: vi.fn(),
            onload: null as (() => void) | null,
            result: 'data:image/png;base64,test',
          };
          vi.spyOn(global, 'FileReader').mockImplementation(
            () => mockFileReader as unknown as FileReader
          );

          const file = new File(['content'], 'test.zip');
          const resultPromise = handleZipFile(file);

          await new Promise(resolve => setTimeout(resolve, 0));
          if (mockFileReader.onload) {
            mockFileReader.onload();
          }

          const result = await resultPromise;
          expect(result.images.size).toBe(1);
        }
      });
    });

    describe('normalizePath', () => {
      it('should normalize paths with backslashes in resolveImageReferences', () => {
        const markdown = '![Image](path\\to\\image.png)';
        const images = new Map([['path/to/image.png', 'data:image/png;base64,normalized']]);

        const result = resolveImageReferences(markdown, 'readme.md', images);

        expect(result).toContain('data:image/png;base64,normalized');
      });

      it('should lowercase paths in resolveImageReferences', () => {
        const markdown = '![Image](PATH/TO/IMAGE.PNG)';
        const images = new Map([['path/to/image.png', 'data:image/png;base64,lowercase']]);

        const result = resolveImageReferences(markdown, 'readme.md', images);

        expect(result).toContain('data:image/png;base64,lowercase');
      });
    });

    describe('createImageDataUrl', () => {
      it('should handle FileReader error in ZIP processing', async () => {
        const createImageEntry = () => ({
          dir: false,
          async: vi.fn().mockImplementation((type: string) => {
            if (type === 'blob') {
              return Promise.resolve(new Blob(['fake']));
            }
            return Promise.resolve('');
          }),
        });

        const mockZipInstance = {
          loadAsync: vi.fn().mockResolvedValue({
            files: {
              'image.png': createImageEntry(),
            },
          }),
        };

        vi.mocked(JSZip).mockImplementation(() => mockZipInstance as unknown as JSZip);

        const mockFileReader = {
          readAsDataURL: vi.fn(),
          onload: null as (() => void) | null,
          onerror: null as ((error: Error) => void) | null,
          result: null,
        };
        vi.spyOn(global, 'FileReader').mockImplementation(
          () => mockFileReader as unknown as FileReader
        );

        const file = new File(['content'], 'test.zip');
        const resultPromise = handleZipFile(file);

        await new Promise(resolve => setTimeout(resolve, 0));
        if (mockFileReader.onerror) {
          mockFileReader.onerror(new Error('FileReader error'));
        }

        // The promise should reject
        await expect(resultPromise).rejects.toThrow('FileReader error');
      });
    });
  });
});
