import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from '../../../app/components/Footer';
import { getThemeStyles } from '../../../app/constants/themes';

describe('Footer', () => {
  const defaultProps = {
    themeStyles: getThemeStyles('dark'),
    codeWrap: false,
  };

  it('should render keyboard shortcuts text', () => {
    render(<Footer {...defaultProps} />);

    expect(screen.getByText(/Navigate/)).toBeInTheDocument();
    expect(screen.getByText(/Theme/)).toBeInTheDocument();
  });

  it('should display theme mode name', () => {
    render(<Footer {...defaultProps} />);

    expect(screen.getByText('DARK MODE')).toBeInTheDocument();
  });

  it('should display LIGHT MODE for light theme', () => {
    render(<Footer {...defaultProps} themeStyles={getThemeStyles('light')} />);

    expect(screen.getByText('LIGHT MODE')).toBeInTheDocument();
  });

  it('should display BLUE MODE for blue theme', () => {
    render(<Footer {...defaultProps} themeStyles={getThemeStyles('blue')} />);

    expect(screen.getByText('BLUE MODE')).toBeInTheDocument();
  });

  it('should show WRAP ON when codeWrap is true', () => {
    render(<Footer {...defaultProps} codeWrap={true} />);

    expect(screen.getByText('WRAP ON')).toBeInTheDocument();
  });

  it('should not show WRAP ON when codeWrap is false', () => {
    render(<Footer {...defaultProps} codeWrap={false} />);

    expect(screen.queryByText('WRAP ON')).not.toBeInTheDocument();
  });

  it('should render as footer element', () => {
    const { container } = render(<Footer {...defaultProps} />);

    expect(container.querySelector('footer')).toBeInTheDocument();
  });
});

