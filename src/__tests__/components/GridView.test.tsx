import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GridView } from '../../components/GridView';

// Mock MarkdownRenderer
vi.mock('../../components/MarkdownRenderer', () => ({
  MarkdownRenderer: ({ content }: { content: string }) => (
    <div data-testid="markdown-content">{content}</div>
  ),
}));

describe('GridView', () => {
  const mockPages = [
    '# Page 1\nContent for page 1',
    '# Page 2\nContent for page 2',
    '# Page 3\nContent for page 3',
  ];

  const defaultProps = {
    pages: mockPages,
    isDark: true,
    theme: 'dark' as const,
    currentPage: 0,
    selectedIndex: 0,
    onNavigate: vi.fn(),
    onSelect: vi.fn(),
    onClose: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render all pages', () => {
    render(<GridView {...defaultProps} />);

    expect(screen.getByText('ALL PAGES (3)')).toBeInTheDocument();
    expect(screen.getAllByTestId('markdown-content')).toHaveLength(3);
  });

  it('should show page numbers', () => {
    render(<GridView {...defaultProps} />);

    expect(screen.getByText('Page 1')).toBeInTheDocument();
    expect(screen.getByText('Page 2')).toBeInTheDocument();
    expect(screen.getByText('Page 3')).toBeInTheDocument();
  });

  it('should show CURRENT badge on current page', () => {
    render(<GridView {...defaultProps} currentPage={1} />);

    expect(screen.getByText('CURRENT')).toBeInTheDocument();
  });

  it('should call onSelect when clicking a page', () => {
    render(<GridView {...defaultProps} />);

    const articles = screen.getAllByRole('gridcell');
    fireEvent.click(articles[1]);

    expect(defaultProps.onSelect).toHaveBeenCalledWith(1);
  });

  it('should call onNavigate when hovering over a page', () => {
    render(<GridView {...defaultProps} />);

    const articles = screen.getAllByRole('gridcell');
    fireEvent.mouseEnter(articles[2]);

    expect(defaultProps.onNavigate).toHaveBeenCalledWith(2);
  });

  it('should call onClose when clicking close button', () => {
    render(<GridView {...defaultProps} />);

    const closeButton = screen.getByLabelText('Close grid view');
    fireEvent.click(closeButton);

    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when clicking outside grid', () => {
    const { container } = render(<GridView {...defaultProps} />);

    const overlay = container.firstChild;
    fireEvent.click(overlay!);

    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should navigate right on ArrowRight key', () => {
    render(<GridView {...defaultProps} selectedIndex={0} />);

    fireEvent.keyDown(window, { key: 'ArrowRight' });

    expect(defaultProps.onNavigate).toHaveBeenCalledWith(1);
  });

  it('should navigate left on ArrowLeft key', () => {
    render(<GridView {...defaultProps} selectedIndex={1} />);

    fireEvent.keyDown(window, { key: 'ArrowLeft' });

    expect(defaultProps.onNavigate).toHaveBeenCalledWith(0);
  });

  it('should wrap to first page when navigating right from last page', () => {
    render(<GridView {...defaultProps} selectedIndex={2} />);

    fireEvent.keyDown(window, { key: 'ArrowRight' });

    expect(defaultProps.onNavigate).toHaveBeenCalledWith(0);
  });

  it('should wrap to last page when navigating left from first page', () => {
    render(<GridView {...defaultProps} selectedIndex={0} />);

    fireEvent.keyDown(window, { key: 'ArrowLeft' });

    expect(defaultProps.onNavigate).toHaveBeenCalledWith(2);
  });

  it('should select page on Enter key', () => {
    render(<GridView {...defaultProps} selectedIndex={1} />);

    fireEvent.keyDown(window, { key: 'Enter' });

    expect(defaultProps.onSelect).toHaveBeenCalledWith(1);
  });

  it('should close on Escape key', () => {
    render(<GridView {...defaultProps} />);

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should render with light theme', () => {
    const { container } = render(
      <GridView {...defaultProps} theme="light" isDark={false} />
    );

    expect(container.firstChild).toHaveClass('bg-gray-50/95');
  });

  it('should render with blue theme', () => {
    const { container } = render(
      <GridView {...defaultProps} theme="blue" isDark={true} />
    );

    expect(container.firstChild).toHaveClass('bg-slate-900/95');
  });

  it('should show keyboard instructions', () => {
    render(<GridView {...defaultProps} />);

    // Check for the Select instruction which appears in both desktop and mobile
    const instructions = screen.getAllByText(/Select/);
    expect(instructions.length).toBeGreaterThan(0);
  });

  it('should show empty state when no pages', () => {
    render(<GridView {...defaultProps} pages={[]} />);

    expect(screen.getByText('No pages to display')).toBeInTheDocument();
  });

  it('should show mobile page counter', () => {
    render(<GridView {...defaultProps} selectedIndex={1} />);

    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
  });
});

