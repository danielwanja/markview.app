import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MobileToolbar } from '../../../app/components/MobileToolbar';
import { getThemeStyles } from '../../../app/constants/themes';

describe('MobileToolbar', () => {
  const defaultProps = {
    currentPage: 1,
    pagesLength: 5,
    themeStyles: getThemeStyles('dark'),
    visible: true,
    onNavigateFirst: vi.fn(),
    onNavigatePrev: vi.fn(),
    onNavigateNext: vi.fn(),
    onNavigateLast: vi.fn(),
    onGridOpen: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render all navigation buttons', () => {
    render(<MobileToolbar {...defaultProps} />);

    expect(screen.getByLabelText('First page')).toBeInTheDocument();
    expect(screen.getByLabelText('Previous page')).toBeInTheDocument();
    expect(screen.getByLabelText('Grid view')).toBeInTheDocument();
    expect(screen.getByLabelText('Next page')).toBeInTheDocument();
    expect(screen.getByLabelText('Last page')).toBeInTheDocument();
  });

  it('should call onNavigateFirst when first button clicked', () => {
    render(<MobileToolbar {...defaultProps} />);

    fireEvent.click(screen.getByLabelText('First page'));

    expect(defaultProps.onNavigateFirst).toHaveBeenCalledTimes(1);
  });

  it('should call onNavigatePrev when prev button clicked', () => {
    render(<MobileToolbar {...defaultProps} />);

    fireEvent.click(screen.getByLabelText('Previous page'));

    expect(defaultProps.onNavigatePrev).toHaveBeenCalledTimes(1);
  });

  it('should call onNavigateNext when next button clicked', () => {
    render(<MobileToolbar {...defaultProps} />);

    fireEvent.click(screen.getByLabelText('Next page'));

    expect(defaultProps.onNavigateNext).toHaveBeenCalledTimes(1);
  });

  it('should call onNavigateLast when last button clicked', () => {
    render(<MobileToolbar {...defaultProps} />);

    fireEvent.click(screen.getByLabelText('Last page'));

    expect(defaultProps.onNavigateLast).toHaveBeenCalledTimes(1);
  });

  it('should call onGridOpen when grid button clicked', () => {
    render(<MobileToolbar {...defaultProps} />);

    fireEvent.click(screen.getByLabelText('Grid view'));

    expect(defaultProps.onGridOpen).toHaveBeenCalledTimes(1);
  });

  it('should disable first/prev buttons on first page', () => {
    render(<MobileToolbar {...defaultProps} currentPage={0} />);

    expect(screen.getByLabelText('First page')).toBeDisabled();
    expect(screen.getByLabelText('Previous page')).toBeDisabled();
  });

  it('should disable next/last buttons on last page', () => {
    render(<MobileToolbar {...defaultProps} currentPage={4} pagesLength={5} />);

    expect(screen.getByLabelText('Next page')).toBeDisabled();
    expect(screen.getByLabelText('Last page')).toBeDisabled();
  });

  it('should enable all buttons when in middle of pages', () => {
    render(<MobileToolbar {...defaultProps} currentPage={2} pagesLength={5} />);

    expect(screen.getByLabelText('First page')).not.toBeDisabled();
    expect(screen.getByLabelText('Previous page')).not.toBeDisabled();
    expect(screen.getByLabelText('Next page')).not.toBeDisabled();
    expect(screen.getByLabelText('Last page')).not.toBeDisabled();
  });

  it('should have translate-y-0 class when visible', () => {
    const { container } = render(<MobileToolbar {...defaultProps} visible={true} />);

    expect(container.firstChild).toHaveClass('translate-y-0');
  });

  it('should have translate-y-full class when not visible', () => {
    const { container } = render(<MobileToolbar {...defaultProps} visible={false} />);

    expect(container.firstChild).toHaveClass('translate-y-full');
  });
});

