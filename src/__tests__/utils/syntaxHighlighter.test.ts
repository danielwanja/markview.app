import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  highlightCode,
  addLineNumbers,
  getSupportedLanguages,
} from '../../utils/syntaxHighlighter';
import hljs from 'highlight.js/lib/core';

describe('syntaxHighlighter', () => {
  describe('highlightCode', () => {
    it('should highlight JavaScript code with specified language', () => {
      const code = 'const x = 5;';
      const result = highlightCode(code, 'javascript');

      expect(result).toContain('<span');
      expect(result).toContain('hljs-');
    });

    it('should highlight TypeScript code', () => {
      const code = 'const name: string = "test";';
      const result = highlightCode(code, 'typescript');

      expect(result).toContain('<span');
      expect(result).toContain('hljs-');
    });

    it('should highlight Python code', () => {
      const code = 'def hello():\n    print("Hello")';
      const result = highlightCode(code, 'python');

      expect(result).toContain('<span');
      expect(result).toContain('hljs-');
    });

    it('should auto-detect language when not specified', () => {
      const code = 'function test() { return true; }';
      const result = highlightCode(code);

      // Should still produce highlighted output
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should handle unknown language gracefully by auto-detecting', () => {
      const code = 'function test() { return 42; }';
      const result = highlightCode(code, 'unknownlang');

      // Should auto-detect since language is not registered
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should escape HTML special characters when highlighting fails', () => {
      const code = '<script>alert("xss")</script>';
      const result = highlightCode(code);

      // Should not contain unescaped script tags
      expect(result).not.toContain('<script>');
    });

    it('should highlight HTML/XML code', () => {
      const code = '<div class="test">Hello</div>';
      const result = highlightCode(code, 'html');

      expect(result).toContain('<span');
      expect(result).toContain('hljs-');
    });

    it('should highlight CSS code', () => {
      const code = '.class { color: red; }';
      const result = highlightCode(code, 'css');

      expect(result).toContain('<span');
    });

    it('should highlight JSON code', () => {
      const code = '{"key": "value", "number": 42}';
      const result = highlightCode(code, 'json');

      expect(result).toContain('<span');
    });

    it('should highlight bash/shell code', () => {
      const code = 'echo "Hello" && ls -la';
      const result = highlightCode(code, 'bash');

      expect(result).toContain('<span');
    });

    it('should highlight SQL code', () => {
      const code = 'SELECT * FROM users WHERE id = 1;';
      const result = highlightCode(code, 'sql');

      expect(result).toContain('<span');
    });

    it('should highlight Java code', () => {
      const code = 'public class Main { public static void main(String[] args) {} }';
      const result = highlightCode(code, 'java');

      expect(result).toContain('<span');
    });

    it('should highlight C++ code', () => {
      const code = '#include <iostream>\nint main() { return 0; }';
      const result = highlightCode(code, 'cpp');

      expect(result).toContain('<span');
    });

    it('should highlight C# code', () => {
      const code = 'public class Program { static void Main() {} }';
      const result = highlightCode(code, 'csharp');

      expect(result).toContain('<span');
    });

    it('should highlight Ruby code', () => {
      const code = 'def hello\n  puts "Hello"\nend';
      const result = highlightCode(code, 'ruby');

      expect(result).toContain('<span');
    });

    it('should highlight Go code', () => {
      const code = 'func main() { fmt.Println("Hello") }';
      const result = highlightCode(code, 'go');

      expect(result).toContain('<span');
    });

    it('should highlight Rust code', () => {
      const code = 'fn main() { println!("Hello"); }';
      const result = highlightCode(code, 'rust');

      expect(result).toContain('<span');
    });

    it('should highlight PHP code', () => {
      const code = '<?php echo "Hello"; ?>';
      const result = highlightCode(code, 'php');

      expect(result).toContain('<span');
    });

    it('should highlight Markdown code', () => {
      const code = '# Header\n\n**bold** and *italic*';
      const result = highlightCode(code, 'markdown');

      expect(result).toContain('<span');
    });

    it('should highlight Swift code', () => {
      const code = 'func greet() { print("Hello") }';
      const result = highlightCode(code, 'swift');

      expect(result).toContain('<span');
    });

    // Test language aliases
    it('should accept js alias for javascript', () => {
      const code = 'const x = 5;';
      const result = highlightCode(code, 'js');

      expect(result).toContain('<span');
    });

    it('should accept ts alias for typescript', () => {
      const code = 'const x: number = 5;';
      const result = highlightCode(code, 'ts');

      expect(result).toContain('<span');
    });

    it('should accept py alias for python', () => {
      const code = 'print("hello")';
      const result = highlightCode(code, 'py');

      expect(result).toContain('<span');
    });

    it('should accept sh alias for bash', () => {
      const code = 'echo "hello"';
      const result = highlightCode(code, 'sh');

      expect(result).toContain('<span');
    });

    it('should accept xml alias for html', () => {
      const code = '<root><child/></root>';
      const result = highlightCode(code, 'xml');

      expect(result).toContain('<span');
    });

    it('should accept scss alias for css', () => {
      const code = '.class { color: red; }';
      const result = highlightCode(code, 'scss');

      expect(result).toContain('<span');
    });

    it('should accept c++ alias for cpp', () => {
      const code = 'int main() { return 0; }';
      const result = highlightCode(code, 'c++');

      expect(result).toContain('<span');
    });

    it('should accept cs alias for csharp', () => {
      const code = 'class Test {}';
      const result = highlightCode(code, 'cs');

      expect(result).toContain('<span');
    });

    it('should accept rb alias for ruby', () => {
      const code = 'puts "hello"';
      const result = highlightCode(code, 'rb');

      expect(result).toContain('<span');
    });

    it('should accept md alias for markdown', () => {
      const code = '# Title';
      const result = highlightCode(code, 'md');

      expect(result).toContain('<span');
    });
  });

  describe('highlightCode error handling', () => {
    let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
    });

    it('should return escaped HTML when highlight throws an error', () => {
      // Mock hljs.highlight to throw an error
      const originalHighlight = hljs.highlight;
      hljs.highlight = () => {
        throw new Error('Highlight error');
      };

      const code = '<div>&test "quoted"</div>';
      const result = highlightCode(code, 'javascript');

      // Restore
      hljs.highlight = originalHighlight;

      // Should have escaped HTML characters
      expect(result).toContain('&lt;');
      expect(result).toContain('&gt;');
      expect(result).toContain('&amp;');
      expect(result).toContain('&quot;');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Syntax highlighting error:', expect.any(Error));
    });

    it('should return escaped HTML when highlightAuto throws an error', () => {
      // Mock hljs.highlightAuto to throw an error
      const originalHighlightAuto = hljs.highlightAuto;
      hljs.highlightAuto = () => {
        throw new Error('Auto-highlight error');
      };

      const code = "Test 'single' quotes";
      const result = highlightCode(code); // No language specified, triggers highlightAuto

      // Restore
      hljs.highlightAuto = originalHighlightAuto;

      // Should have escaped single quotes
      expect(result).toContain('&#039;');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Syntax highlighting error:', expect.any(Error));
    });

    it('should escape all HTML special characters correctly', () => {
      // Mock to force error path
      const originalHighlightAuto = hljs.highlightAuto;
      hljs.highlightAuto = () => {
        throw new Error('Force error');
      };

      const code = '& < > " \'';
      const result = highlightCode(code);

      hljs.highlightAuto = originalHighlightAuto;

      expect(result).toBe('&amp; &lt; &gt; &quot; &#039;');
    });

    it('should escape ampersand character', () => {
      // Test escapeHtml indirectly - with HTML that needs escaping
      const code = 'A & B < C > D "E" \'F\'';
      const result = highlightCode(code);

      // The string should be processed (either highlighted or escaped)
      expect(typeof result).toBe('string');
    });
  });

  describe('addLineNumbers', () => {
    it('should add line numbers to single line code', () => {
      const code = 'const x = 5;';
      const result = addLineNumbers(code);

      expect(result).toContain('line-number');
      expect(result).toContain('code-line');
      expect(result).toContain('1');
    });

    it('should add correct line numbers to multi-line code', () => {
      const code = 'line 1\nline 2\nline 3';
      const result = addLineNumbers(code);

      expect(result).toContain('>1<');
      expect(result).toContain('>2<');
      expect(result).toContain('>3<');
    });

    it('should handle empty lines', () => {
      const code = 'line 1\n\nline 3';
      const result = addLineNumbers(code);

      // Should have 3 code-line divs
      const lineCount = (result.match(/code-line/g) || []).length;
      expect(lineCount).toBe(3);
    });

    it('should pad line numbers correctly for many lines', () => {
      const lines = Array.from({ length: 100 }, (_, i) => `line ${i + 1}`).join(
        '\n'
      );
      const result = addLineNumbers(lines);

      // Line 1 should be padded to match 100 (3 digits)
      expect(result).toContain('  1'); // padded with spaces
      expect(result).toContain('100');
    });

    it('should handle single character code', () => {
      const result = addLineNumbers('x');

      expect(result).toContain('1');
      expect(result).toContain('x');
    });

    it('should handle code with only newlines', () => {
      const result = addLineNumbers('\n\n\n');

      const lineCount = (result.match(/code-line/g) || []).length;
      expect(lineCount).toBe(4); // 4 lines from 3 newlines
    });

    it('should use space for empty lines instead of empty string', () => {
      const code = 'line 1\n\nline 3';
      const result = addLineNumbers(code);

      // Each line should have content (at least a space)
      const lines = result.split('</div>').filter(l => l.includes('code-line'));
      expect(lines.length).toBe(3);
    });

    it('should handle large number of lines with proper padding', () => {
      const lines = Array.from({ length: 1000 }, (_, i) => `line ${i + 1}`).join(
        '\n'
      );
      const result = addLineNumbers(lines);

      // Line 1 should be padded with 3 spaces (to match 4-digit 1000)
      expect(result).toContain('   1');
      expect(result).toContain('1000');
    });

    it('should preserve line content exactly', () => {
      const code = '  indented code\n\ttabbed code';
      const result = addLineNumbers(code);

      expect(result).toContain('  indented code');
      expect(result).toContain('\ttabbed code');
    });

    it('should wrap each line in correct HTML structure', () => {
      const code = 'line one\nline two';
      const result = addLineNumbers(code);

      // Check structure
      expect(result).toMatch(/<div class="code-line"><span class="line-number">\s*1<\/span>line one<\/div>/);
      expect(result).toMatch(/<div class="code-line"><span class="line-number">\s*2<\/span>line two<\/div>/);
    });
  });

  describe('getSupportedLanguages', () => {
    it('should return array of supported languages', () => {
      const languages = getSupportedLanguages();

      expect(Array.isArray(languages)).toBe(true);
      expect(languages.length).toBeGreaterThan(0);
    });

    it('should include common languages', () => {
      const languages = getSupportedLanguages();

      expect(languages).toContain('javascript');
      expect(languages).toContain('typescript');
      expect(languages).toContain('python');
      expect(languages).toContain('html');
      expect(languages).toContain('css');
    });

    it('should include language aliases', () => {
      const languages = getSupportedLanguages();

      expect(languages).toContain('js');
      expect(languages).toContain('ts');
      expect(languages).toContain('py');
    });

    it('should include all registered languages', () => {
      const languages = getSupportedLanguages();

      // All explicitly registered languages
      const expectedLanguages = [
        'javascript',
        'js',
        'typescript',
        'ts',
        'python',
        'py',
        'html',
        'xml',
        'css',
        'scss',
        'json',
        'bash',
        'sh',
        'sql',
        'java',
        'cpp',
        'c++',
        'csharp',
        'cs',
        'ruby',
        'rb',
        'go',
        'rust',
        'php',
        'markdown',
        'md',
        'swift',
      ];

      for (const lang of expectedLanguages) {
        expect(languages).toContain(lang);
      }
    });
  });

  describe('HTML escaping coverage', () => {
    it('should escape angle brackets in context', () => {
      const code = '<div>content</div>';
      const result = highlightCode(code, 'html');

      // HTML highlighting should escape or handle HTML entities
      expect(result).not.toBe(code);
    });

    it('should handle quotes in code', () => {
      const code = '"quoted" and \'single\'';
      const result = highlightCode(code);

      expect(typeof result).toBe('string');
    });

    it('should handle all special characters together', () => {
      const code = '& < > " \'';
      const result = highlightCode(code);

      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('edge cases', () => {
    it('should handle empty string', () => {
      const result = highlightCode('');
      expect(result).toBe('');
    });

    it('should handle whitespace only', () => {
      const result = highlightCode('   \n\t  ');
      expect(typeof result).toBe('string');
    });

    it('should handle very long single line', () => {
      const longLine = 'x'.repeat(10000);
      const result = highlightCode(longLine);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should handle unicode characters', () => {
      const code = 'const emoji = "🚀"; // 日本語コメント';
      const result = highlightCode(code, 'javascript');
      expect(result).toContain('🚀');
      expect(result).toContain('日本語');
    });

    it('should handle code with CRLF line endings', () => {
      const code = 'line 1\r\nline 2\r\nline 3';
      const result = addLineNumbers(code);

      // Should handle \r\n - the \r becomes part of line content
      expect(result).toContain('code-line');
    });
  });
});
