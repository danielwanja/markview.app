import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MobileHelp } from '../../../app/components/MobileHelp';
import { getThemeStyles } from '../../../app/constants/themes';

describe('MobileHelp', () => {
  const defaultProps = {
    themeStyles: getThemeStyles('dark'),
    onClose: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render title', () => {
    render(<MobileHelp {...defaultProps} />);

    expect(screen.getByText('Touch Gestures')).toBeInTheDocument();
  });

  it('should render swipe instructions', () => {
    render(<MobileHelp {...defaultProps} />);

    expect(screen.getByText('Swipe Left/Right')).toBeInTheDocument();
    expect(screen.getByText('Swipe Up/Down')).toBeInTheDocument();
  });

  it('should render toolbar instruction', () => {
    render(<MobileHelp {...defaultProps} />);

    expect(screen.getByText('Bottom Toolbar')).toBeInTheDocument();
  });

  it('should render menu instruction', () => {
    render(<MobileHelp {...defaultProps} />);

    expect(screen.getByText('Menu Button (Top Left)')).toBeInTheDocument();
  });

  it('should render grid view instruction', () => {
    render(<MobileHelp {...defaultProps} />);

    expect(screen.getByText('Grid View')).toBeInTheDocument();
  });

  it('should call onClose when close button clicked', () => {
    render(<MobileHelp {...defaultProps} />);

    fireEvent.click(screen.getByLabelText('Close help'));

    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when backdrop clicked', () => {
    const { container } = render(<MobileHelp {...defaultProps} />);

    const backdrop = container.querySelector('.bg-black\\/50');
    fireEvent.click(backdrop!);

    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should render with different themes', () => {
    const { rerender } = render(<MobileHelp {...defaultProps} />);

    expect(screen.getByText('Touch Gestures')).toBeInTheDocument();

    rerender(<MobileHelp {...defaultProps} themeStyles={getThemeStyles('light')} />);

    expect(screen.getByText('Touch Gestures')).toBeInTheDocument();
  });
});

