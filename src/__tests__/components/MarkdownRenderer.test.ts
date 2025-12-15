import { describe, it, expect } from 'vitest';
import { parseMarkdown } from '../../components/MarkdownRenderer';

describe('MarkdownRenderer', () => {
  describe('parseMarkdown', () => {
    describe('headings', () => {
      it('should parse H1 headings', () => {
        const result = parseMarkdown('# Main Title');

        expect(result).toContain('<h1');
        expect(result).toContain('Main Title');
      });

      it('should parse H2 headings', () => {
        const result = parseMarkdown('## Section Title');

        expect(result).toContain('<h2');
        expect(result).toContain('Section Title');
      });

      it('should parse H3 headings', () => {
        const result = parseMarkdown('### Subsection');

        expect(result).toContain('<h3');
        expect(result).toContain('Subsection');
      });

      it('should handle multiple headings', () => {
        const md = `# Title
## Section
### Subsection`;

        const result = parseMarkdown(md);

        expect(result).toContain('<h1');
        expect(result).toContain('<h2');
        expect(result).toContain('<h3');
      });
    });

    describe('text formatting', () => {
      it('should parse bold text with **', () => {
        const result = parseMarkdown('This is **bold** text');

        expect(result).toContain('<strong');
        expect(result).toContain('bold');
      });

      it('should parse bold text with __', () => {
        const result = parseMarkdown('This is __bold__ text');

        expect(result).toContain('<strong');
        expect(result).toContain('bold');
      });

      it('should parse italic text with *', () => {
        const result = parseMarkdown('This is *italic* text');

        expect(result).toContain('<em');
        expect(result).toContain('italic');
      });

      it('should parse italic text with _', () => {
        const result = parseMarkdown('This is _italic_ text');

        expect(result).toContain('<em');
        expect(result).toContain('italic');
      });

      it('should handle mixed formatting', () => {
        const result = parseMarkdown('**Bold** and *italic* text');

        expect(result).toContain('<strong');
        expect(result).toContain('<em');
      });
    });

    describe('links', () => {
      it('should parse links', () => {
        const result = parseMarkdown('[Click here](https://example.com)');

        expect(result).toContain('<a');
        expect(result).toContain('href="https://example.com"');
        expect(result).toContain('Click here');
      });

      it('should add underline class to links', () => {
        const result = parseMarkdown('[Link](https://test.com)');

        expect(result).toContain('underline');
      });
    });

    describe('images', () => {
      it('should parse images', () => {
        const result = parseMarkdown('![Alt text](image.png)');

        expect(result).toContain('<img');
        expect(result).toContain('src="image.png"');
        expect(result).toContain('alt="Alt text"');
      });

      it('should handle images with empty alt text', () => {
        const result = parseMarkdown('![](photo.jpg)');

        expect(result).toContain('<img');
        expect(result).toContain('src="photo.jpg"');
      });
    });

    describe('lists', () => {
      it('should parse unordered lists with *', () => {
        const md = `* Item 1
* Item 2
* Item 3`;

        const result = parseMarkdown(md);

        expect(result).toContain('<ul');
        expect(result).toContain('<li');
        expect(result).toContain('Item 1');
        expect(result).toContain('Item 2');
        expect(result).toContain('Item 3');
      });

      it('should parse unordered lists with -', () => {
        const md = `- First
- Second
- Third`;

        const result = parseMarkdown(md);

        expect(result).toContain('<ul');
        expect(result).toContain('<li');
      });

      it('should parse ordered lists', () => {
        const md = `1. First item
2. Second item
3. Third item`;

        const result = parseMarkdown(md);

        expect(result).toContain('<li');
        expect(result).toContain('First item');
      });
    });

    describe('code blocks', () => {
      it('should parse inline code', () => {
        const result = parseMarkdown('Use the `console.log()` function');

        expect(result).toContain('<code');
        expect(result).toContain('console.log()');
      });

      it('should parse fenced code blocks', () => {
        const md = '```javascript\nconst x = 5;\n```';

        const result = parseMarkdown(md);

        expect(result).toContain('<pre');
        expect(result).toContain('<code');
        expect(result).toContain('language-javascript');
      });

      it('should add line numbers to code blocks', () => {
        const md = '```js\nline 1\nline 2\n```';

        const result = parseMarkdown(md);

        expect(result).toContain('line-number');
        expect(result).toContain('code-line');
      });

      it('should handle code blocks without language', () => {
        const md = '```\nplain text here\n```';

        const result = parseMarkdown(md);

        expect(result).toContain('<pre');
        expect(result).toContain('language-text');
        expect(result).toContain('plain');
      });
    });

    describe('blockquotes', () => {
      it('should parse blockquotes', () => {
        const result = parseMarkdown('> This is a quote');

        expect(result).toContain('<blockquote');
        expect(result).toContain('This is a quote');
      });

      it('should style blockquotes with border', () => {
        const result = parseMarkdown('> Quote');

        expect(result).toContain('border-l-4');
      });
    });

    describe('paragraphs', () => {
      it('should wrap text in paragraph tags', () => {
        const result = parseMarkdown('Some paragraph text');

        expect(result).toContain('<p');
        expect(result).toContain('Some paragraph text');
      });

      it('should handle multiple paragraphs', () => {
        const md = `First paragraph

Second paragraph`;

        const result = parseMarkdown(md);

        expect(result).toContain('First paragraph');
        expect(result).toContain('Second paragraph');
      });
    });

    describe('tables', () => {
      it('should parse simple tables', () => {
        const md = `| Header 1 | Header 2 |
|----------|----------|
| Cell 1   | Cell 2   |`;

        const result = parseMarkdown(md);

        expect(result).toContain('<table');
        expect(result).toContain('<thead');
        expect(result).toContain('<tbody');
        expect(result).toContain('<th');
        expect(result).toContain('<td');
        expect(result).toContain('Header 1');
        expect(result).toContain('Cell 1');
      });

      it('should handle table alignment', () => {
        const md = `| Left | Center | Right |
|:-----|:------:|------:|
| L    | C      | R     |`;

        const result = parseMarkdown(md);

        expect(result).toContain('text-left');
        expect(result).toContain('text-center');
        expect(result).toContain('text-right');
      });

      it('should parse multiple table rows', () => {
        const md = `| Col |
|-----|
| R1  |
| R2  |
| R3  |`;

        const result = parseMarkdown(md);

        expect(result).toContain('R1');
        expect(result).toContain('R2');
        expect(result).toContain('R3');
      });
    });

    describe('complex documents', () => {
      it('should handle mixed content', () => {
        const md = `# Title

This is **bold** and *italic*.

- List item 1
- List item 2

\`\`\`js
const x = 5;
\`\`\`

> A quote`;

        const result = parseMarkdown(md);

        expect(result).toContain('<h1');
        expect(result).toContain('<strong');
        expect(result).toContain('<em');
        expect(result).toContain('<ul');
        expect(result).toContain('<pre');
        expect(result).toContain('<blockquote');
      });

      it('should not parse markdown inside code blocks', () => {
        const md = '```\n# Not a heading\n**not bold**\n```';

        const result = parseMarkdown(md);

        // The # and ** should be preserved as text, not parsed
        expect(result).not.toMatch(/<h1[^>]*>Not a heading/);
      });
    });
  });
});

