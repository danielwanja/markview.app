import { describe, it, expect } from 'vitest';
import { splitIntoPages } from '../../utils/pageSplitter';

describe('splitIntoPages', () => {
  describe('basic page splitting', () => {
    it('should split content by --- separators', () => {
      const content = `# Page 1
Content here

---

# Page 2
More content`;

      const pages = splitIntoPages(content);

      expect(pages).toHaveLength(2);
      expect(pages[0]).toContain('# Page 1');
      expect(pages[1]).toContain('# Page 2');
    });

    it('should handle multiple page separators', () => {
      const content = `# Slide 1
---
# Slide 2
---
# Slide 3`;

      const pages = splitIntoPages(content);

      expect(pages).toHaveLength(3);
      expect(pages[0]).toContain('# Slide 1');
      expect(pages[1]).toContain('# Slide 2');
      expect(pages[2]).toContain('# Slide 3');
    });

    it('should return original content as single page when no separators', () => {
      const content = `# Single Page
No separators here`;

      const pages = splitIntoPages(content);

      expect(pages).toHaveLength(1);
      expect(pages[0]).toBe(content);
    });

    it('should trim whitespace from pages', () => {
      const content = `   # Page 1   

---

   # Page 2   `;

      const pages = splitIntoPages(content);

      expect(pages[0]).toBe('# Page 1');
      expect(pages[1]).toBe('# Page 2');
    });
  });

  describe('table separator detection', () => {
    it('should NOT treat --- as page separator when preceded by table row', () => {
      const content = `# Table Example

| Header 1 | Header 2 |
|----------|----------|
| Cell 1   | Cell 2   |`;

      const pages = splitIntoPages(content);

      expect(pages).toHaveLength(1);
      expect(pages[0]).toContain('Header 1');
      expect(pages[0]).toContain('Cell 1');
    });

    it('should NOT treat --- as page separator when followed by table row', () => {
      const content = `Some text before

| Header 1 | Header 2 |
| --- | --- |
| Cell 1   | Cell 2   |`;

      const pages = splitIntoPages(content);

      // The --- in table definition should not cause a split
      expect(pages).toHaveLength(1);
    });

    it('should distinguish real page separator from table separator', () => {
      const content = `# Page 1

| Col 1 | Col 2 |
|-------|-------|
| A     | B     |

---

# Page 2
Content`;

      const pages = splitIntoPages(content);

      expect(pages).toHaveLength(2);
      expect(pages[0]).toContain('| Col 1 | Col 2 |');
      expect(pages[1]).toContain('# Page 2');
    });
  });

  describe('edge cases', () => {
    it('should handle empty content', () => {
      const pages = splitIntoPages('');

      expect(pages).toHaveLength(1);
      expect(pages[0]).toBe('');
    });

    it('should handle content with only separators', () => {
      const content = `---
---
---`;

      const pages = splitIntoPages(content);

      // Empty pages should be filtered out
      expect(pages.length).toBeGreaterThanOrEqual(1);
    });

    it('should handle separator at the start', () => {
      const content = `---
# Content here`;

      const pages = splitIntoPages(content);

      expect(pages.length).toBeGreaterThanOrEqual(1);
      expect(pages[pages.length - 1]).toContain('# Content here');
    });

    it('should handle separator at the end', () => {
      const content = `# Content here
---`;

      const pages = splitIntoPages(content);

      expect(pages.length).toBeGreaterThanOrEqual(1);
      expect(pages[0]).toContain('# Content here');
    });
  });
});

