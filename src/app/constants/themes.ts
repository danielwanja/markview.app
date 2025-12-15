export type Theme = 'dark' | 'light' | 'blue' | 'false';

export interface ThemeStyles {
  classes: string;
  accent: string;
  border: string;
  bg: string;
  textSecondary: string;
  loadingBorder: string;
  errorBg: string;
  infoBg: string;
  title: string;
  name: string;
}

export const getThemeStyles = (theme: Theme): ThemeStyles => {
  const isDark = theme === 'dark' || theme === 'blue' || theme === 'false';

  const classes = theme === 'dark'
    ? 'bg-black text-green-400'
    : theme === 'light'
    ? 'bg-gray-50 text-gray-900'
    : theme === 'blue'
    ? 'bg-slate-900 text-cyan-400'
    : 'bg-stone-950 text-amber-400';

  const accent = theme === 'dark'
    ? 'text-green-500'
    : theme === 'light'
    ? 'text-gray-600'
    : theme === 'blue'
    ? 'text-cyan-500'
    : 'text-amber-500';

  const border = theme === 'dark'
    ? 'border-green-900/50'
    : theme === 'light'
    ? 'border-gray-300'
    : theme === 'blue'
    ? 'border-cyan-900/50'
    : 'border-amber-900/50';

  const bg = theme === 'dark'
    ? 'bg-black/50'
    : theme === 'light'
    ? 'bg-white/50'
    : theme === 'blue'
    ? 'bg-slate-900/50'
    : 'bg-stone-950/50';

  const textSecondary = theme === 'dark'
    ? 'text-green-600'
    : theme === 'light'
    ? 'text-gray-500'
    : theme === 'blue'
    ? 'text-cyan-600'
    : 'text-amber-600';

  const loadingBorder = theme === 'dark'
    ? 'border-green-500 border-t-transparent'
    : theme === 'light'
    ? 'border-gray-600 border-t-transparent'
    : theme === 'blue'
    ? 'border-cyan-500 border-t-transparent'
    : 'border-amber-500 border-t-transparent';

  const errorBg = theme === 'dark'
    ? 'bg-red-950/30 border-red-500/50 text-red-400'
    : theme === 'light'
    ? 'bg-red-50 border-red-300 text-red-700'
    : theme === 'blue'
    ? 'bg-red-950/30 border-red-500/50 text-red-400'
    : 'bg-red-950/30 border-red-500/50 text-red-400';

  const infoBg = theme === 'dark'
    ? 'bg-green-950/20 border-green-700/30 text-green-500/70'
    : theme === 'light'
    ? 'bg-blue-50 border-blue-200 text-gray-700'
    : theme === 'blue'
    ? 'bg-cyan-950/20 border-cyan-700/30 text-cyan-400/70'
    : 'bg-amber-950/20 border-amber-700/30 text-amber-400/70';

  const title = theme === 'dark'
    ? 'text-green-400'
    : theme === 'light'
    ? 'text-gray-800'
    : theme === 'blue'
    ? 'text-cyan-400'
    : 'text-amber-400';

  const name = theme === 'dark' ? 'DARK' : theme === 'light' ? 'LIGHT' : theme === 'blue' ? 'BLUE' : 'SUNSET';

  return {
    classes,
    accent,
    border,
    bg,
    textSecondary,
    loadingBorder,
    errorBg,
    infoBg,
    title,
    name,
  };
};

