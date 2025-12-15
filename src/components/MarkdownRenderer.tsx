import { useEffect, useState } from 'react';
import { highlightCode, addLineNumbers } from '../utils/syntaxHighlighter';

interface MarkdownRendererProps {
  content: string;
  isDark: boolean;
  theme?: 'dark' | 'light' | 'blue' | 'false';
  codeWrap?: boolean;
}

export function MarkdownRenderer({ content, isDark, theme = 'dark', codeWrap = false }: MarkdownRendererProps) {
  const [html, setHtml] = useState<string>('');

  useEffect(() => {
    const parsed = parseMarkdown(content);
    setHtml(parsed);
  }, [content]);

  const themeClasses = theme === 'dark'
    ? 'prose-invert prose-headings:text-green-400 prose-p:text-green-500 prose-strong:text-green-300 prose-code:text-green-300 prose-a:text-green-400 prose-table:border-green-700'
    : theme === 'light'
    ? 'prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-code:text-gray-800 prose-a:text-blue-600 prose-table:border-gray-300'
    : theme === 'blue'
    ? 'prose-invert prose-headings:text-cyan-400 prose-p:text-cyan-500 prose-strong:text-cyan-300 prose-code:text-cyan-300 prose-a:text-cyan-400 prose-table:border-cyan-700'
    : 'prose-invert prose-headings:text-amber-400 prose-p:text-amber-500 prose-strong:text-amber-300 prose-code:text-amber-300 prose-a:text-amber-400 prose-table:border-amber-700';

  return (
    <div
      className={`prose prose-lg max-w-none font-mono ${themeClasses} ${codeWrap ? 'code-wrap-enabled' : ''}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function parseMarkdown(md: string): string {
  let html = md;

  // Store code blocks with placeholders to protect from subsequent parsing
  const codeBlocks: string[] = [];
  html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (_, lang, code) => {
    const trimmedCode = code.trim();
    const highlighted = highlightCode(trimmedCode, lang);
    const withLineNumbers = addLineNumbers(highlighted);
    const codeBlockHtml = `<pre class="code-block overflow-x-auto"><code class="language-${lang || 'text'}">${withLineNumbers}</code></pre>`;
    const placeholder = `\u0000CODEBLOCK${codeBlocks.length}\u0000`;
    codeBlocks.push(codeBlockHtml);
    return placeholder;
  });

  // Parse tables before other inline parsing
  html = parseMarkdownTables(html);

  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded">$1</code>');

  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3 class="text-2xl font-bold mt-8 mb-4">$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2 class="text-3xl font-bold mt-10 mb-5">$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1 class="text-4xl font-bold mt-12 mb-6">$1</h1>');

  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold">$1</strong>');
  html = html.replace(/__(.+?)__/g, '<strong class="font-bold">$1</strong>');

  // Italic
  html = html.replace(/\*(.+?)\*/g, '<em class="italic">$1</em>');
  html = html.replace(/_(.+?)_/g, '<em class="italic">$1</em>');

  // Images (must come before links)
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="max-w-full h-auto my-4 rounded-lg" />');

  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="underline hover:no-underline">$1</a>');

  // Lists - convert markdown list items to <li> tags
  html = html.replace(/^\* (.+)$/gim, '<li class="ml-4">$1</li>');
  html = html.replace(/^- (.+)$/gim, '<li class="ml-4">$1</li>');

  // Wrap consecutive <li> tags in <ul>
  html = html.replace(/(<li class="ml-4">.*?<\/li>\s*)+/gs, match => {
    return `<ul class="list-disc list-inside my-4 space-y-2">${match}</ul>`;
  });

  // Ordered lists
  html = html.replace(/^\d+\. (.+)$/gim, '<li class="ml-4">$1</li>');

  // Blockquotes
  html = html.replace(/^> (.+)$/gim, '<blockquote class="border-l-4 pl-4 italic my-4">$1</blockquote>');

  // Paragraphs
  html = html.replace(/^(?!<[\/]?(?:h[1-3]|ul|ol|li|blockquote|pre|code))(.*\S.*)$/gim, '<p class="my-4 leading-relaxed">$1</p>');

  // Line breaks
  html = html.replace(/\n\n/g, '</p><p class="my-4 leading-relaxed">');

  // Restore code blocks from placeholders
  codeBlocks.forEach((block, index) => {
    const placeholder = `\u0000CODEBLOCK${index}\u0000`;
    html = html.split(placeholder).join(block);
  });

  return html;
}

function parseMarkdownTables(md: string): string {
  const lines = md.split('\n');
  let result: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const nextLine = i + 1 < lines.length ? lines[i + 1] : '';

    if (line.includes('|') && nextLine.match(/^\s*\|?[\s:-]+\|[\s|:-]+\|?\s*$/)) {
      const headerCells = line.split('|').map(cell => cell.trim()).filter(cell => cell);
      const separatorCells = nextLine.split('|').map(cell => cell.trim()).filter(cell => cell);

      const alignments = separatorCells.map(cell => {
        const left = cell.startsWith(':');
        const right = cell.endsWith(':');
        if (left && right) return 'center';
        if (right) return 'right';
        if (left) return 'left';
        return 'left';
      });

      let tableHtml = '<table class="min-w-full my-6 border-collapse"><thead><tr>';

      headerCells.forEach((cell, idx) => {
        const align = alignments[idx] || 'left';
        tableHtml += `<th class="border border-current px-4 py-2 font-bold text-${align}">${cell}</th>`;
      });

      tableHtml += '</tr></thead><tbody>';

      i += 2;

      while (i < lines.length && lines[i].includes('|')) {
        const rowCells = lines[i].split('|').map(cell => cell.trim()).filter(cell => cell);

        if (rowCells.length > 0) {
          tableHtml += '<tr>';
          rowCells.forEach((cell, idx) => {
            const align = alignments[idx] || 'left';
            tableHtml += `<td class="border border-current px-4 py-2 text-${align}">${cell}</td>`;
          });
          tableHtml += '</tr>';
        }

        i++;
      }

      tableHtml += '</tbody></table>';
      result.push(tableHtml);
    } else {
      result.push(line);
      i++;
    }
  }

  return result.join('\n');
}

// Export parseMarkdown for use in PDF generation
export { parseMarkdown };
