export type PageOrientation = 'landscape' | 'portrait';
export type SlideLayout = 'newpage' | 'continuous';

export interface PDFConfig {
  orientation: PageOrientation;
  layout: SlideLayout;
  includeTOC: boolean;
}

export interface PDFGenerationOptions {
  pages: string[];
  config: PDFConfig;
  theme: 'dark' | 'light' | 'blue';
  onProgress?: (progress: number) => void;
}

export interface TOCEntry {
  title: string;
  pageNumber: number;
}

export interface PDFGenerationResult {
  blob: Blob;
  url: string;
  totalPages: number;
}
