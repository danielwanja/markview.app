import { useEffect, useState } from 'react';
import { highlightCode, addLineNumbers } from '../utils/syntaxHighlighter';

interface MarkdownRendererProps {
  content: string;
  isDark: boolean;
}

export function MarkdownRenderer({ content, isDark }: MarkdownRendererProps) {
  const [html, setHtml] = useState<string>('');

  useEffect(() => {
    const parsed = parseMarkdown(content);
    setHtml(parsed);
  }, [content]);

  return (
    <div
      className={`prose prose-lg max-w-none font-mono ${
        isDark
          ? 'prose-invert prose-headings:text-green-400 prose-p:text-green-500 prose-strong:text-green-300 prose-code:text-green-300 prose-a:text-green-400'
          : 'prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-code:text-gray-800 prose-a:text-blue-600'
      }`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function parseMarkdown(md: string): string {
  let html = md;

  // Code blocks with syntax highlighting
  html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (_, lang, code) => {
    const trimmedCode = code.trim();
    const highlighted = highlightCode(trimmedCode, lang);
    const withLineNumbers = addLineNumbers(highlighted);
    return `<pre class="code-block overflow-x-auto"><code class="language-${lang || 'text'}">${withLineNumbers}</code></pre>`;
  });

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

  // Lists
  html = html.replace(/^\* (.+)$/gim, '<li class="ml-4">$1</li>');
  html = html.replace(/^- (.+)$/gim, '<li class="ml-4">$1</li>');
  html = html.replace(/(<li.*<\/li>)/s, '<ul class="list-disc list-inside my-4 space-y-2">$1</ul>');

  // Ordered lists
  html = html.replace(/^\d+\. (.+)$/gim, '<li class="ml-4">$1</li>');

  // Blockquotes
  html = html.replace(/^> (.+)$/gim, '<blockquote class="border-l-4 pl-4 italic my-4">$1</blockquote>');

  // Paragraphs
  html = html.replace(/^(?!<[\/]?(?:h[1-3]|ul|ol|li|blockquote|pre|code))(.*\S.*)$/gim, '<p class="my-4 leading-relaxed">$1</p>');

  // Line breaks
  html = html.replace(/\n\n/g, '</p><p class="my-4 leading-relaxed">');

  return html;
}

function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}
