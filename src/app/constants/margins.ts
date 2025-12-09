export const MARGIN_PRESETS = [
  { width: 'none', label: 'Off', description: 'Full width' },
  { width: '120ch', label: '120ch', description: 'Wide' },
  { width: '90ch', label: '90ch', description: 'Comfortable' },
  { width: '75ch', label: '75ch', description: 'Classic' },
  { width: '60ch', label: '60ch', description: 'Narrow' },
] as const;

export type MarginPreset = typeof MARGIN_PRESETS[number];

