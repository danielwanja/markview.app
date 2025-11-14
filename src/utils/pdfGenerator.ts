import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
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

        this.renderPage(pages[i]);

        if (onProgress) {
          const progress = (this.config.includeTOC ? 10 : 0) + ((i + 1) * progressPerPage);
          onProgress(Math.min(progress, 100));
        }
      }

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

  private extractTOCEntries(pages: string[]): void {
    this.tocEntries = [];
    let pageNum = this.config.includeTOC ? 2 : 1;

    pages.forEach((page, index) => {
      const lines = page.split('\n');
      for (const line of lines) {
        const h1Match = line.match(/^# (.+)$/);
        if (h1Match) {
          this.tocEntries.push({
            title: h1Match[1].trim(),
            pageNumber: pageNum,
          });
          break;
        }
      }

      if (this.config.layout === 'newpage' || index === pages.length - 1) {
        pageNum++;
      }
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

  private renderPage(content: string): void {
    const lines = content.split('\n');
    let inCodeBlock = false;
    let codeLines: string[] = [];
    let inTable = false;
    let tableLines: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.startsWith('```')) {
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeLines = [];
        } else {
          this.renderCodeBlock(codeLines);
          inCodeBlock = false;
          codeLines = [];
        }
        continue;
      }

      if (inCodeBlock) {
        codeLines.push(line);
        continue;
      }

      const isTableLine = line.includes('|');
      if (isTableLine && !inTable) {
        inTable = true;
        tableLines = [line];
        continue;
      } else if (isTableLine && inTable) {
        tableLines.push(line);
        continue;
      } else if (!isTableLine && inTable) {
        this.renderTable(tableLines);
        inTable = false;
        tableLines = [];
      }

      if (line.match(/^# /)) {
        this.renderHeading(line.substring(2), 18, true);
      } else if (line.match(/^## /)) {
        this.renderHeading(line.substring(3), 14, true);
      } else if (line.match(/^### /)) {
        this.renderHeading(line.substring(4), 12, true);
      } else if (line.match(/^[\*\-] /) || line.match(/^\d+\. /)) {
        this.renderListItem(line);
      } else if (line.match(/^> /)) {
        this.renderBlockquote(line.substring(2));
      } else if (line.match(/!\[.*?\]\(.*?\)/)) {
        this.renderImage(line);
      } else if (line.trim() !== '') {
        this.renderParagraph(line);
      } else {
        this.currentY += 3;
      }
    }

    if (inTable) {
      this.renderTable(tableLines);
    }

    this.addPageNumber();
  }

  private renderHeading(text: string, size: number, bold: boolean): void {
    if (this.currentY > this.pageHeight - 40 && this.config.layout === 'continuous') {
      this.addNewPage();
    }

    this.doc.setFontSize(size);
    this.doc.setFont('helvetica', bold ? 'bold' : 'normal');
    this.doc.setTextColor(0, 0, 0);

    const lines = this.doc.splitTextToSize(text, this.pageWidth - 2 * this.margin);
    lines.forEach((line: string) => {
      this.doc.text(line, this.margin, this.currentY);
      this.currentY += size * 0.5;
    });

    this.currentY += 5;
  }

  private renderParagraph(text: string): void {
    if (this.currentY > this.pageHeight - 30 && this.config.layout === 'continuous') {
      this.addNewPage();
    }

    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    this.doc.setTextColor(0, 0, 0);

    const cleanText = this.parseInlineMarkdown(text);
    const lines = this.doc.splitTextToSize(cleanText, this.pageWidth - 2 * this.margin);

    lines.forEach((line: string) => {
      if (this.currentY > this.pageHeight - 25 && this.config.layout === 'continuous') {
        this.addNewPage();
      }
      this.doc.text(line, this.margin, this.currentY);
      this.currentY += 6;
    });

    this.currentY += 2;
  }

  private renderListItem(text: string): void {
    if (this.currentY > this.pageHeight - 30 && this.config.layout === 'continuous') {
      this.addNewPage();
    }

    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    this.doc.setTextColor(0, 0, 0);

    const cleanText = text.replace(/^[\*\-] /, '• ').replace(/^\d+\. /, (match) => match + ' ');
    const lines = this.doc.splitTextToSize(cleanText, this.pageWidth - 2 * this.margin - 5);

    lines.forEach((line: string, index: number) => {
      if (this.currentY > this.pageHeight - 25 && this.config.layout === 'continuous') {
        this.addNewPage();
      }
      this.doc.text(line, this.margin + (index > 0 ? 5 : 0), this.currentY);
      this.currentY += 6;
    });
  }

  private renderBlockquote(text: string): void {
    if (this.currentY > this.pageHeight - 30 && this.config.layout === 'continuous') {
      this.addNewPage();
    }

    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'italic');
    this.doc.setTextColor(80, 80, 80);

    const lines = this.doc.splitTextToSize(text, this.pageWidth - 2 * this.margin - 10);

    this.doc.setDrawColor(150, 150, 150);
    this.doc.setLineWidth(0.5);
    const startY = this.currentY - 2;

    lines.forEach((line: string) => {
      if (this.currentY > this.pageHeight - 25 && this.config.layout === 'continuous') {
        this.addNewPage();
      }
      this.doc.text(line, this.margin + 10, this.currentY);
      this.currentY += 6;
    });

    this.doc.line(this.margin + 5, startY, this.margin + 5, this.currentY - 2);
    this.currentY += 3;
  }

  private renderCodeBlock(lines: string[]): void {
    if (this.currentY > this.pageHeight - 40 && this.config.layout === 'continuous') {
      this.addNewPage();
    }

    this.doc.setFillColor(245, 245, 245);
    const codeHeight = (lines.length * 5) + 8;

    if (this.currentY + codeHeight > this.pageHeight - 20 && this.config.layout === 'continuous') {
      this.addNewPage();
    }

    this.doc.rect(this.margin, this.currentY - 4, this.pageWidth - 2 * this.margin, codeHeight, 'F');

    this.doc.setFontSize(9);
    this.doc.setFont('courier', 'normal');
    this.doc.setTextColor(50, 50, 50);

    lines.forEach((line) => {
      if (this.currentY > this.pageHeight - 25 && this.config.layout === 'continuous') {
        this.addNewPage();
        this.doc.setFillColor(245, 245, 245);
        this.doc.rect(this.margin, this.currentY - 4, this.pageWidth - 2 * this.margin, 10, 'F');
      }
      this.doc.text(line || ' ', this.margin + 3, this.currentY);
      this.currentY += 5;
    });

    this.currentY += 8;
  }

  private renderTable(lines: string[]): void {
    if (lines.length < 2) return;

    const headerLine = lines[0];
    const headers = headerLine.split('|').map(cell => cell.trim()).filter(cell => cell);

    const dataLines = lines.slice(2);
    const rows = dataLines.map(line =>
      line.split('|').map(cell => cell.trim()).filter(cell => cell)
    );

    if (this.currentY > this.pageHeight - 50 && this.config.layout === 'continuous') {
      this.addNewPage();
    }

    autoTable(this.doc, {
      head: [headers],
      body: rows,
      startY: this.currentY,
      margin: { left: this.margin, right: this.margin },
      styles: {
        fontSize: 10,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: 'bold',
      },
      theme: 'grid',
    });

    this.currentY = (this.doc as any).lastAutoTable.finalY + 5;
  }

  private renderImage(line: string): void {
    const match = line.match(/!\[(.*?)\]\((.*?)\)/);
    if (!match) return;

    const altText = match[1];
    const url = match[2];

    if (this.currentY > this.pageHeight - 30 && this.config.layout === 'continuous') {
      this.addNewPage();
    }

    this.doc.setFontSize(10);
    this.doc.setFont('helvetica', 'italic');
    this.doc.setTextColor(100, 100, 100);
    this.doc.text(`[Image: ${altText || url}]`, this.margin, this.currentY);
    this.currentY += 10;
  }

  private parseInlineMarkdown(text: string): string {
    return text
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/__(.+?)__/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/_(.+?)_/g, '$1')
      .replace(/`(.+?)`/g, '$1')
      .replace(/\[(.+?)\]\(.+?\)/g, '$1');
  }

  private addNewPage(): void {
    this.doc.addPage();
    this.currentPageNumber++;
    this.currentY = 20;
  }

  private addPageNumber(): void {
    const pageNumText = `Page ${this.currentPageNumber} of ${this.doc.getNumberOfPages()}`;
    this.doc.setFontSize(9);
    this.doc.setFont('helvetica', 'normal');
    this.doc.setTextColor(150, 150, 150);

    const textWidth = this.doc.getTextWidth(pageNumText);
    const x = (this.pageWidth - textWidth) / 2;
    const y = this.pageHeight - 10;

    this.doc.text(pageNumText, x, y);
  }
}

export async function generatePDF(options: PDFGenerationOptions): Promise<PDFGenerationResult> {
  const generator = new PDFGenerator(options.config);
  return await generator.generate(options);
}
