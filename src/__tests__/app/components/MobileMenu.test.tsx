import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MobileMenu } from '../../../app/components/MobileMenu';
import { getThemeStyles } from '../../../app/constants/themes';

describe('MobileMenu', () => {
  const defaultProps = {
    themeStyles: getThemeStyles('dark'),
    codeWrap: false,
    marginIndex: 0,
    onClose: vi.fn(),
    onThemeToggle: vi.fn(),
    onCodeWrapToggle: vi.fn(),
    onMarginCycle: vi.fn(),
    onFullscreen: vi.fn(),
    onHelp: vi.fn(),
    onPDFExport: vi.fn(),
    onReset: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render Settings title', () => {
    render(<MobileMenu {...defaultProps} />);

    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('should render all menu options', () => {
    render(<MobileMenu {...defaultProps} />);

    expect(screen.getByText('Theme')).toBeInTheDocument();
    expect(screen.getByText('Wrap Code')).toBeInTheDocument();
    expect(screen.getByText('Margins')).toBeInTheDocument();
    expect(screen.getByText('Fullscreen')).toBeInTheDocument();
    expect(screen.getByText('Help')).toBeInTheDocument();
    expect(screen.getByText('Export PDF')).toBeInTheDocument();
    expect(screen.getByText('Reset')).toBeInTheDocument();
  });

  it('should display current theme name', () => {
    render(<MobileMenu {...defaultProps} />);

    expect(screen.getByText('DARK')).toBeInTheDocument();
  });

  it('should display code wrap status OFF', () => {
    render(<MobileMenu {...defaultProps} />);

    expect(screen.getByText('OFF')).toBeInTheDocument();
  });

  it('should display code wrap status ON when enabled', () => {
    render(<MobileMenu {...defaultProps} codeWrap={true} />);

    expect(screen.getByText('ON')).toBeInTheDocument();
  });

  it('should call onClose when close button clicked', () => {
    render(<MobileMenu {...defaultProps} />);

    fireEvent.click(screen.getByLabelText('Close menu'));

    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when backdrop clicked', () => {
    const { container } = render(<MobileMenu {...defaultProps} />);

    const backdrop = container.querySelector('.bg-black\\/50');
    fireEvent.click(backdrop!);

    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onThemeToggle and onClose when Theme button clicked', () => {
    render(<MobileMenu {...defaultProps} />);

    fireEvent.click(screen.getByText('Theme'));

    expect(defaultProps.onThemeToggle).toHaveBeenCalledTimes(1);
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onCodeWrapToggle and onClose when Wrap Code button clicked', () => {
    render(<MobileMenu {...defaultProps} />);

    fireEvent.click(screen.getByText('Wrap Code'));

    expect(defaultProps.onCodeWrapToggle).toHaveBeenCalledTimes(1);
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onMarginCycle when Margins button clicked', () => {
    render(<MobileMenu {...defaultProps} />);

    fireEvent.click(screen.getByText('Margins'));

    expect(defaultProps.onMarginCycle).toHaveBeenCalledTimes(1);
  });

  it('should call onFullscreen and onClose when Fullscreen button clicked', () => {
    render(<MobileMenu {...defaultProps} />);

    fireEvent.click(screen.getByText('Fullscreen'));

    expect(defaultProps.onFullscreen).toHaveBeenCalledTimes(1);
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onHelp and onClose when Help button clicked', () => {
    render(<MobileMenu {...defaultProps} />);

    fireEvent.click(screen.getByText('Help'));

    expect(defaultProps.onHelp).toHaveBeenCalledTimes(1);
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onPDFExport and onClose when Export PDF button clicked', () => {
    render(<MobileMenu {...defaultProps} />);

    fireEvent.click(screen.getByText('Export PDF'));

    expect(defaultProps.onPDFExport).toHaveBeenCalledTimes(1);
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onReset and onClose when Reset button clicked', () => {
    render(<MobileMenu {...defaultProps} />);

    fireEvent.click(screen.getByText('Reset'));

    expect(defaultProps.onReset).toHaveBeenCalledTimes(1);
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });
});

