import { useState, useEffect } from 'react';

export const useTitleExtraction = (pages: string[]) => {
  const [firstPageTitle, setFirstPageTitle] = useState<string>('');

  useEffect(() => {
    if (pages.length > 0) {
      const firstPage = pages[0];
      // Look for the first H1 heading
      const h1Match = firstPage.match(/^#\s+(.+)$/m);
      if (h1Match) {
        setFirstPageTitle(h1Match[1].trim());
      } else {
        // If no H1, look for the first heading of any level
        const headingMatch = firstPage.match(/^#{1,6}\s+(.+)$/m);
        if (headingMatch) {
          setFirstPageTitle(headingMatch[1].trim());
        } else {
          // If no heading, use the first non-empty line
          const lines = firstPage.split('\n').filter(line => line.trim().length > 0);
          if (lines.length > 0) {
            setFirstPageTitle(lines[0].trim().substring(0, 50));
          }
        }
      }
    }
  }, [pages]);

  return firstPageTitle;
};

