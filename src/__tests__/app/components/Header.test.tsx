import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Header } from '../../../app/components/Header';
import { getThemeStyles } from '../../../app/constants/themes';

describe('Header', () => {
  const defaultProps = {
    isMobile: false,
    currentPage: 0,
    pagesLength: 10,
    firstPageTitle: 'My Presentation',
    headerHovered: false,
    themeStyles: getThemeStyles('dark'),
    onMenuOpen: vi.fn(),
    onAIModeOpen: vi.fn(),
    onHeaderHover: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render MARKVIEW.APP title on first page', () => {
    render(<Header {...defaultProps} />);

    expect(screen.getByText('MARKVIEW.APP')).toBeInTheDocument();
  });

  it('should show first page title when not on first page and not hovered', () => {
    render(<Header {...defaultProps} currentPage={1} />);

    expect(screen.getByText('My Presentation')).toBeInTheDocument();
  });

  it('should show MARKVIEW.APP when hovered even if not on first page', () => {
    render(<Header {...defaultProps} currentPage={1} headerHovered={true} />);

    expect(screen.getByText('MARKVIEW.APP')).toBeInTheDocument();
  });

  it('should display page counter in desktop mode', () => {
    render(<Header {...defaultProps} currentPage={2} pagesLength={10} />);

    expect(screen.getByText('Page 3 / 10')).toBeInTheDocument();
  });

  it('should display compact page counter in mobile mode', () => {
    render(<Header {...defaultProps} isMobile={true} currentPage={2} pagesLength={10} />);

    expect(screen.getByText('3/10')).toBeInTheDocument();
  });

  it('should show Refine with AI button on desktop', () => {
    render(<Header {...defaultProps} />);

    expect(screen.getByText('Refine with AI')).toBeInTheDocument();
  });

  it('should call onAIModeOpen when AI button is clicked', () => {
    render(<Header {...defaultProps} />);

    const aiButton = screen.getByText('Refine with AI');
    fireEvent.click(aiButton);

    expect(defaultProps.onAIModeOpen).toHaveBeenCalledTimes(1);
  });

  it('should show menu button on mobile', () => {
    render(<Header {...defaultProps} isMobile={true} />);

    expect(screen.getByLabelText('Menu')).toBeInTheDocument();
  });

  it('should call onMenuOpen when menu button clicked on mobile', () => {
    render(<Header {...defaultProps} isMobile={true} />);

    fireEvent.click(screen.getByLabelText('Menu'));

    expect(defaultProps.onMenuOpen).toHaveBeenCalledTimes(1);
  });

  it('should call onHeaderHover(true) on mouse enter', () => {
    render(<Header {...defaultProps} />);

    const header = screen.getByRole('banner');
    fireEvent.mouseEnter(header);

    expect(defaultProps.onHeaderHover).toHaveBeenCalledWith(true);
  });

  it('should call onHeaderHover(false) on mouse leave', () => {
    render(<Header {...defaultProps} />);

    const header = screen.getByRole('banner');
    fireEvent.mouseLeave(header);

    expect(defaultProps.onHeaderHover).toHaveBeenCalledWith(false);
  });

  it('should render mobile AI button', () => {
    render(<Header {...defaultProps} isMobile={true} />);

    expect(screen.getByLabelText('Refine with AI')).toBeInTheDocument();
  });
});

