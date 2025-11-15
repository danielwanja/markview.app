import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { PDFConfig, PDFGenerationOptions, TOCEntry, PDFGenerationResult } from '../types/pdf';

export class PDFGenerator {
  private doc: jsPDF;
  private config: PDFConfig;
  private currentY: number = 20;
  private pageHeight: number;
  private pageWidth: number;
  private margin: number = 20;
  private tocEntries: TOCEntry[] = [];
  private currentPageNumber: number = 1;

  constructor(config: PDFConfig) {
    this.config = config;

    this.doc = new jsPDF({
      orientation: config.orientation,
      unit: 'mm',
      format: 'a4',
    });

    this.pageHeight = this.doc.internal.pageSize.getHeight();
    this.pageWidth = this.doc.internal.pageSize.getWidth();
  }

  async generate(options: PDFGenerationOptions): Promise<PDFGenerationResult> {
    const { pages, onProgress } = options;

    try {
      if (onProgress) onProgress(0);

      if (this.config.includeTOC) {
        this.extractTOCEntries(pages);
      }

      if (this.config.includeTOC && this.tocEntries.length > 0) {
        this.generateTOC();
        if (onProgress) onProgress(10);
      }

      const progressPerPage = (this.config.includeTOC ? 90 : 100) / pages.length;

      for (let i = 0; i < pages.length; i++) {
        if (i > 0 && this.config.layout === 'newpage') {
          this.addNewPage();
        }

        await this.renderPageFromHTML(pages[i]);

        if (onProgress) {
          const progress = (this.config.includeTOC ? 10 : 0) + ((i + 1) * progressPerPage);
          onProgress(Math.min(progress, 100));
        }
      }

      this.addPageNumbers();

      const blob = this.doc.output('blob');
      const url = URL.createObjectURL(blob);

      return {
        blob,
        url,
        totalPages: this.doc.getNumberOfPages(),
      };
    } catch (error) {
      console.error('PDF generation error:', error);
      throw new Error('Failed to generate PDF. Please try again.');
    }
  }

  private cleanTextForPDF(text: string): string {
    // Remove emoji and other Unicode characters that jsPDF can't handle
    // Keep only basic Latin characters, numbers, and common punctuation
    return text
      .replace(/[\u{1F300}-\u{1F9FF}]/gu, '') // Remove emoji
      .replace(/[\u{2600}-\u{26FF}]/gu, '')   // Remove misc symbols
      .replace(/[\u{2700}-\u{27BF}]/gu, '')   // Remove dingbats
      .replace(/[\u{FE00}-\u{FE0F}]/gu, '')   // Remove variation selectors
      .replace(/[\u{1F000}-\u{1F02F}]/gu, '') // Remove mahjong tiles
      .replace(/[\u{1F0A0}-\u{1F0FF}]/gu, '') // Remove playing cards
      .replace(/[\u{1F100}-\u{1F64F}]/gu, '') // Remove enclosed characters
      .replace(/[\u{1F680}-\u{1F6FF}]/gu, '') // Remove transport symbols
      .replace(/[\u{1F900}-\u{1F9FF}]/gu, '') // Remove supplemental symbols
      .replace(/\s+/g, ' ')                    // Normalize whitespace
      .trim();
  }

  private extractTOCEntries(pages: string[]): void {
    this.tocEntries = [];
    let pageNum = this.config.includeTOC ? 2 : 1;

    pages.forEach((page, index) => {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = page;

      const h1 = tempDiv.querySelector('h1');
      if (h1) {
        const rawTitle = h1.textContent || 'Untitled';
        const cleanTitle = this.cleanTextForPDF(rawTitle);
        
        this.tocEntries.push({
          title: cleanTitle || 'Untitled',
          pageNumber: pageNum,
        });
      }

      if (this.config.layout === 'newpage' || index === pages.length - 1) {
        pageNum++;
      }

      tempDiv.remove();
    });
  }

  private generateTOC(): void {
    this.doc.setFontSize(24);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Table of Contents', this.margin, this.currentY);

    this.currentY += 15;
    this.doc.setFontSize(12);
    this.doc.setFont('helvetica', 'normal');

    this.tocEntries.forEach((entry) => {
      if (this.currentY > this.pageHeight - 30) {
        this.addNewPage();
      }

      const title = entry.title.length > 70 ? entry.title.substring(0, 70) + '...' : entry.title;
      const pageNumText = String(entry.pageNumber);

      this.doc.setTextColor(0, 102, 204);

      this.doc.textWithLink(title, this.margin, this.currentY, {
        pageNumber: entry.pageNumber,
      });

      const pageNumWidth = this.doc.getTextWidth(pageNumText);
      const pageNumX = this.pageWidth - this.margin - pageNumWidth;

      this.doc.textWithLink(pageNumText, pageNumX, this.currentY, {
        pageNumber: entry.pageNumber,
      });

      const titleWidth = this.doc.getTextWidth(title);
      const dotWidth = this.doc.getTextWidth('.');
      const availableWidth = pageNumX - (this.margin + titleWidth) - 5;
      const numDots = Math.floor(availableWidth / dotWidth);

      if (numDots > 0) {
        this.doc.setTextColor(150, 150, 150);
        const dots = '.'.repeat(numDots);
        this.doc.text(dots, this.margin + titleWidth + 2, this.currentY);
      }

      this.currentY += 7;
    });

    this.addNewPage();
  }

  private async preloadImages(container: HTMLElement): Promise<void> {
    const images = container.querySelectorAll('img');
    const imagePromises: Promise<void>[] = [];

    images.forEach((img) => {
      const promise = new Promise<void>((resolve) => {
        if (img.complete) {
          resolve();
        } else {
          const handleLoad = () => {
            img.removeEventListener('load', handleLoad);
            img.removeEventListener('error', handleError);
            resolve();
          };
          const handleError = () => {
            console.warn('Image failed to load:', img.src);
            img.removeEventListener('load', handleLoad);
            img.removeEventListener('error', handleError);
            resolve();
          };
          img.addEventListener('load', handleLoad);
          img.addEventListener('error', handleError);
        }
      });
      imagePromises.push(promise);
    });

    await Promise.all(imagePromises);
  }

  private async renderPageFromHTML(htmlContent: string): Promise<void> {
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '0';

    const orientation = this.config.orientation;
    const widthPx = orientation === 'landscape' ? 1122 : 794;

    container.style.width = `${widthPx}px`;
    container.style.padding = '40px';
    container.style.backgroundColor = 'white';
    container.style.color = 'black';
    container.style.fontFamily = 'monospace';
    container.style.fontSize = '14px';
    container.style.lineHeight = '1.6';
    container.innerHTML = htmlContent;

    // Style pre blocks (code block containers)
    const preBlocks = container.querySelectorAll('pre');
    preBlocks.forEach((block) => {
      (block as HTMLElement).style.backgroundColor = '#f8f8f8';
      (block as HTMLElement).style.padding = '12px';
      (block as HTMLElement).style.borderRadius = '4px';
      (block as HTMLElement).style.border = '1px solid #e0e0e0';
      (block as HTMLElement).style.overflow = 'visible';
      // Don't set color here - preserve syntax highlighting from HTML
    });

    // Style inline code elements
    const inlineCode = container.querySelectorAll('code:not(pre code)');
    inlineCode.forEach((code) => {
      (code as HTMLElement).style.backgroundColor = '#f0f0f0';
      (code as HTMLElement).style.padding = '2px 6px';
      (code as HTMLElement).style.borderRadius = '3px';
      (code as HTMLElement).style.fontFamily = 'monospace';
      (code as HTMLElement).style.fontSize = '0.9em';
      // Don't override color for inline code either
    });

    const tables = container.querySelectorAll('table');
    tables.forEach((table) => {
      (table as HTMLElement).style.borderCollapse = 'collapse';
      (table as HTMLElement).style.width = '100%';
      const cells = table.querySelectorAll('th, td');
      cells.forEach((cell) => {
        (cell as HTMLElement).style.border = '1px solid #ddd';
        (cell as HTMLElement).style.padding = '8px';
      });
    });

    // Ensure images maintain their aspect ratio and are visible
    const images = container.querySelectorAll('img');
    images.forEach((img) => {
      (img as HTMLElement).style.maxWidth = '100%';
      (img as HTMLElement).style.height = 'auto';
      (img as HTMLElement).style.display = 'block';
    });

    document.body.appendChild(container);

    try {
      // Wait for all images (including data URIs and external URLs) to load
      await this.preloadImages(container);

      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        imageTimeout: 15000,
        onclone: (clonedDoc: Document) => {
          // Ensure all images are properly handled in the cloned document
          const clonedImages = clonedDoc.querySelectorAll('img');
          clonedImages.forEach((img: Element) => {
            (img as HTMLElement).style.maxWidth = '100%';
            (img as HTMLElement).style.height = 'auto';
            (img as HTMLElement).style.display = 'block';
          });
        },
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = this.pageWidth - (2 * this.margin);
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (this.config.layout === 'continuous') {
        let remainingHeight = imgHeight;
        let sourceY = 0;
        const sourceWidth = canvas.width;
        const sourceHeightPerPage = (canvas.height * (this.pageHeight - 2 * this.margin)) / imgHeight;

        while (remainingHeight > 0) {
          if (sourceY > 0) {
            this.addNewPage();
          }

          const availableHeight = this.pageHeight - 2 * this.margin - 10;
          const heightToDraw = Math.min(remainingHeight, availableHeight);

          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = sourceWidth;
          tempCanvas.height = Math.min(sourceHeightPerPage, canvas.height - sourceY);

          const ctx = tempCanvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(
              canvas,
              0, sourceY,
              sourceWidth, tempCanvas.height,
              0, 0,
              sourceWidth, tempCanvas.height
            );

            const sliceData = tempCanvas.toDataURL('image/png');
            this.doc.addImage(sliceData, 'PNG', this.margin, this.margin, imgWidth, heightToDraw);
          }

          sourceY += tempCanvas.height;
          remainingHeight -= heightToDraw;
        }
      } else {
        const maxHeight = this.pageHeight - (2 * this.margin) - 10;
        let finalHeight = imgHeight;
        let finalWidth = imgWidth;

        if (imgHeight > maxHeight) {
          finalHeight = maxHeight;
          finalWidth = (canvas.width * maxHeight) / canvas.height;
        }

        this.doc.addImage(imgData, 'PNG', this.margin, this.margin, finalWidth, finalHeight);
      }

    } finally {
      document.body.removeChild(container);
    }
  }

  private addNewPage(): void {
    this.doc.addPage();
    this.currentPageNumber++;
    this.currentY = 20;
  }

  private addPageNumbers(): void {
    const totalPages = this.doc.getNumberOfPages();

    for (let i = 1; i <= totalPages; i++) {
      if (this.config.includeTOC && i === 1) {
        continue;
      }

      this.doc.setPage(i);
      const pageNumText = `Page ${i} of ${totalPages}`;
      this.doc.setFontSize(9);
      this.doc.setFont('helvetica', 'normal');
      this.doc.setTextColor(150, 150, 150);

      const textWidth = this.doc.getTextWidth(pageNumText);
      const x = (this.pageWidth - textWidth) / 2;
      const y = this.pageHeight - 10;

      this.doc.text(pageNumText, x, y);
    }
  }
}

export async function generatePDF(options: PDFGenerationOptions): Promise<PDFGenerationResult> {
  const generator = new PDFGenerator(options.config);
  return await generator.generate(options);
}
