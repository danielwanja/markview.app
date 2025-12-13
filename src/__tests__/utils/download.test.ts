import { describe, it, expect, vi, beforeEach } from 'vitest';
import { downloadMarkdown } from '../../components/ai-creator/utils/download';

describe('download', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('downloadMarkdown', () => {
    it('should create download link with sanitized filename', () => {
      const appendChildSpy = vi.spyOn(document.body, 'appendChild').mockImplementation(() => document.createElement('a'));
      const removeChildSpy = vi.spyOn(document.body, 'removeChild').mockImplementation(() => document.createElement('a'));

      downloadMarkdown('# Test Content', 'My Test Topic!');

      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();

      appendChildSpy.mockRestore();
      removeChildSpy.mockRestore();
    });

    it('should sanitize special characters in filename', () => {
      let downloadedFilename = '';
      
      vi.spyOn(document.body, 'appendChild').mockImplementation((element: Node) => {
        if (element instanceof HTMLAnchorElement) {
          downloadedFilename = element.download;
        }
        return element;
      });
      vi.spyOn(document.body, 'removeChild').mockImplementation(() => document.createElement('a'));

      downloadMarkdown('content', 'Topic With Spaces & Special@#$Characters!');

      expect(downloadedFilename).toBe('topic_with_spaces___special___characters__presentation.md');
    });

    it('should convert topic to lowercase in filename', () => {
      let downloadedFilename = '';
      
      vi.spyOn(document.body, 'appendChild').mockImplementation((element: Node) => {
        if (element instanceof HTMLAnchorElement) {
          downloadedFilename = element.download;
        }
        return element;
      });
      vi.spyOn(document.body, 'removeChild').mockImplementation(() => document.createElement('a'));

      downloadMarkdown('content', 'UPPERCASE Topic');

      expect(downloadedFilename).toBe('uppercase_topic_presentation.md');
    });
  });
});

