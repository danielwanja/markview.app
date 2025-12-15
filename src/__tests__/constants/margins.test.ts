import { describe, it, expect } from 'vitest';
import { MARGIN_PRESETS } from '../../app/constants/margins';

describe('margins', () => {
  describe('MARGIN_PRESETS', () => {
    it('should have expected number of presets', () => {
      expect(MARGIN_PRESETS.length).toBe(5);
    });

    it('should have required properties for each preset', () => {
      MARGIN_PRESETS.forEach(preset => {
        expect(preset).toHaveProperty('width');
        expect(preset).toHaveProperty('label');
        expect(preset).toHaveProperty('description');
      });
    });

    it('should include "none" width option for full width', () => {
      const nonePreset = MARGIN_PRESETS.find(p => p.width === 'none');

      expect(nonePreset).toBeDefined();
      expect(nonePreset?.description).toContain('Full');
    });

    it('should include standard character widths', () => {
      const widths = MARGIN_PRESETS.map(p => p.width);

      expect(widths).toContain('120ch');
      expect(widths).toContain('90ch');
      expect(widths).toContain('75ch');
      expect(widths).toContain('60ch');
    });

    it('should have non-empty labels', () => {
      MARGIN_PRESETS.forEach(preset => {
        expect(preset.label.length).toBeGreaterThan(0);
      });
    });

    it('should have non-empty descriptions', () => {
      MARGIN_PRESETS.forEach(preset => {
        expect(preset.description.length).toBeGreaterThan(0);
      });
    });

    it('should start with the widest option (none)', () => {
      expect(MARGIN_PRESETS[0].width).toBe('none');
    });

    it('should progress from wider to narrower', () => {
      // Extract numeric widths (skip 'none')
      const numericWidths = MARGIN_PRESETS
        .slice(1)
        .map(p => parseInt(p.width));

      // Should be in descending order
      for (let i = 0; i < numericWidths.length - 1; i++) {
        expect(numericWidths[i]).toBeGreaterThan(numericWidths[i + 1]);
      }
    });
  });
});

