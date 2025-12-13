import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MarginNotification } from '../../../app/components/MarginNotification';
import { getThemeStyles } from '../../../app/constants/themes';
import { MARGIN_PRESETS } from '../../../app/constants/margins';

describe('MarginNotification', () => {
  const defaultProps = {
    currentMargin: MARGIN_PRESETS[0],
    marginIndex: 0,
    themeStyles: getThemeStyles('dark'),
  };

  it('should display current margin label', () => {
    render(<MarginNotification {...defaultProps} />);

    expect(screen.getByText(/Margins:/)).toBeInTheDocument();
    expect(screen.getByText(/Off/)).toBeInTheDocument();
  });

  it('should display margin index and total count', () => {
    render(<MarginNotification {...defaultProps} marginIndex={2} currentMargin={MARGIN_PRESETS[2]} />);

    expect(screen.getByText(`(3/${MARGIN_PRESETS.length})`)).toBeInTheDocument();
  });

  it('should display margin description', () => {
    render(<MarginNotification {...defaultProps} currentMargin={MARGIN_PRESETS[2]} />);

    expect(screen.getByText(/Comfortable/)).toBeInTheDocument();
  });

  it('should include "press M again" instruction', () => {
    render(<MarginNotification {...defaultProps} />);

    expect(screen.getByText(/press M again/)).toBeInTheDocument();
  });

  it('should render with different themes', () => {
    const themes = ['dark', 'light', 'blue'] as const;

    themes.forEach(theme => {
      const { container, unmount } = render(
        <MarginNotification {...defaultProps} themeStyles={getThemeStyles(theme)} />
      );

      expect(container.firstChild).toBeInTheDocument();
      unmount();
    });
  });

  it('should show all margin presets correctly', () => {
    MARGIN_PRESETS.forEach((preset, index) => {
      const { unmount } = render(
        <MarginNotification 
          currentMargin={preset} 
          marginIndex={index} 
          themeStyles={getThemeStyles('dark')} 
        />
      );

      expect(screen.getByText(new RegExp(preset.label))).toBeInTheDocument();
      unmount();
    });
  });
});

