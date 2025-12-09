import { useState, useEffect } from 'react';
import { handleZipFile } from '../../utils/fileHandler';
import { MarkdownFile } from '../types/app';

export const useMarkdownLoader = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [images, setImages] = useState<Map<string, string>>(new Map());
  const [markdownFiles, setMarkdownFiles] = useState<MarkdownFile[]>([]);

  useEffect(() => {
    const loadMarkdownFromURL = async () => {
      const path = window.location.pathname;

      if (path.startsWith('/@/')) {
        const encodedUrl = path.substring(3);

        if (!encodedUrl) {
          setError('No file URL provided in the path');
          return;
        }

        let fileUrl = encodedUrl;

        try {
          fileUrl = decodeURIComponent(encodedUrl);
        } catch (e) {
          setError('Invalid URL encoding in path');
          return;
        }

        if (!fileUrl.startsWith('http://') && !fileUrl.startsWith('https://')) {
          setError('File URL must start with http:// or https://');
          return;
        }

        setIsLoading(true);
        setError('');

        try {
          const response = await fetch(fileUrl);

          if (!response.ok) {
            if (response.status === 404) {
              setError(`File not found: ${fileUrl}`);
            } else if (response.status === 403) {
              setError(`Access denied: ${fileUrl}`);
            } else {
              setError(`Failed to load file (HTTP ${response.status}): ${fileUrl}`);
            }
            setIsLoading(false);
            return;
          }

          const contentType = response.headers.get('content-type') || '';
          const urlLower = fileUrl.toLowerCase();
          const isZipFile = urlLower.endsWith('.zip') ||
                           contentType.includes('application/zip') ||
                           contentType.includes('application/x-zip-compressed');

          if (isZipFile) {
            const blob = await response.blob();
            const file = new File([blob], 'downloaded.zip', { type: 'application/zip' });

            try {
              const loadedContent = await handleZipFile(file);

              if (loadedContent.markdownFiles.length === 0) {
                setError('No markdown files found in the ZIP archive');
                setIsLoading(false);
                return;
              }

              setMarkdownFiles(loadedContent.markdownFiles);
              setImages(loadedContent.images);
              setIsLoading(false);
            } catch (zipErr) {
              setError(`Error processing ZIP file: ${zipErr instanceof Error ? zipErr.message : 'Unknown error'}`);
              setIsLoading(false);
            }
          } else {
            const text = await response.text();

            if (!text || text.trim().length === 0) {
              setError('The markdown file is empty');
              setIsLoading(false);
              return;
            }

            setMarkdownFiles([{ name: 'downloaded.md', content: text, path: '' }]);
            setIsLoading(false);
          }
        } catch (err) {
          if (err instanceof TypeError && err.message.includes('Failed to fetch')) {
            setError(`Network error: Unable to fetch ${fileUrl}. This might be due to CORS restrictions or network connectivity issues.`);
          } else {
            setError(`Error loading file: ${err instanceof Error ? err.message : 'Unknown error'}`);
          }
          setIsLoading(false);
        }
      }
    };

    loadMarkdownFromURL();
  }, []);

  return {
    isLoading,
    error,
    images,
    markdownFiles,
    setIsLoading,
    setError,
    setImages,
    setMarkdownFiles,
  };
};

