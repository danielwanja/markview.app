import { describe, it, expect } from 'vitest';
import { getThemeStyles, Theme } from '../../app/constants/themes';

describe('themes', () => {
  describe('getThemeStyles', () => {
    it('should return correct styles for dark theme', () => {
      const styles = getThemeStyles('dark');

      expect(styles.classes).toContain('bg-black');
      expect(styles.classes).toContain('text-green');
      expect(styles.name).toBe('DARK');
    });

    it('should return correct styles for light theme', () => {
      const styles = getThemeStyles('light');

      expect(styles.classes).toContain('bg-gray-50');
      expect(styles.classes).toContain('text-gray-900');
      expect(styles.name).toBe('LIGHT');
    });

    it('should return correct styles for blue theme', () => {
      const styles = getThemeStyles('blue');

      expect(styles.classes).toContain('bg-slate-900');
      expect(styles.classes).toContain('text-cyan');
      expect(styles.name).toBe('BLUE');
    });

    it('should return all required style properties', () => {
      const themes: Theme[] = ['dark', 'light', 'blue'];

      themes.forEach(theme => {
        const styles = getThemeStyles(theme);

        expect(styles).toHaveProperty('classes');
        expect(styles).toHaveProperty('accent');
        expect(styles).toHaveProperty('border');
        expect(styles).toHaveProperty('bg');
        expect(styles).toHaveProperty('textSecondary');
        expect(styles).toHaveProperty('loadingBorder');
        expect(styles).toHaveProperty('errorBg');
        expect(styles).toHaveProperty('infoBg');
        expect(styles).toHaveProperty('title');
        expect(styles).toHaveProperty('name');
      });
    });

    it('should return non-empty strings for all properties', () => {
      const themes: Theme[] = ['dark', 'light', 'blue'];

      themes.forEach(theme => {
        const styles = getThemeStyles(theme);

        Object.values(styles).forEach(value => {
          expect(typeof value).toBe('string');
          expect(value.length).toBeGreaterThan(0);
        });
      });
    });

    it('should have consistent error styling across themes', () => {
      const themes: Theme[] = ['dark', 'light', 'blue'];

      themes.forEach(theme => {
        const styles = getThemeStyles(theme);

        // All themes should have error background with red coloring
        expect(styles.errorBg).toContain('red');
      });
    });

    it('should distinguish dark themes from light theme', () => {
      const darkStyles = getThemeStyles('dark');
      const blueStyles = getThemeStyles('blue');
      const lightStyles = getThemeStyles('light');

      // Dark and blue should have dark backgrounds
      expect(darkStyles.classes).toContain('bg-black');
      expect(blueStyles.classes).toContain('bg-slate-900');

      // Light should have light background
      expect(lightStyles.classes).toContain('bg-gray-50');
    });
  });
});

