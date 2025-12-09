export function splitIntoPages(content: string): string[] {
  const lines = content.split('\n');
  const pages: string[] = [];
  let currentPage: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();

    if (trimmedLine === '---') {
      const prevLine = i > 0 ? lines[i - 1].trim() : '';
      const nextLine = i < lines.length - 1 ? lines[i + 1].trim() : '';

      const isTableSeparator =
        prevLine.includes('|') ||
        nextLine.includes('|');

      if (!isTableSeparator) {
        if (currentPage.length > 0) {
          pages.push(currentPage.join('\n').trim());
          currentPage = [];
        }
        continue;
      }
    }

    currentPage.push(line);
  }

  if (currentPage.length > 0) {
    pages.push(currentPage.join('\n').trim());
  }

  return pages.length > 0 ? pages : [content];
}
