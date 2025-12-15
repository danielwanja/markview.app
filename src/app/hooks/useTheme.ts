import { useState } from 'react';
import { Theme, getThemeStyles } from '../constants/themes';

export const useTheme = (initialTheme: Theme = 'blue') => {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const themeStyles = getThemeStyles(theme);
  const isDark = theme === 'dark' || theme === 'blue' || theme === 'false';

  const cycleTheme = () => {
    setTheme(prev =>
      prev === 'dark' ? 'light'
      : prev === 'light' ? 'blue'
      : prev === 'blue' ? 'false'
      : 'dark'
    );
  };

  return {
    theme,
    setTheme,
    cycleTheme,
    themeStyles,
    isDark,
  };
};

