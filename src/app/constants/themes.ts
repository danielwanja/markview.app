export type Theme = 'dark' | 'light' | 'blue';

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
  const isDark = theme === 'dark' || theme === 'blue';
  
  const classes = theme === 'dark'
    ? 'bg-black text-green-400'
    : theme === 'light'
    ? 'bg-gray-50 text-gray-900'
    : 'bg-slate-900 text-cyan-400';

  const accent = theme === 'dark'
    ? 'text-green-500'
    : theme === 'light'
    ? 'text-gray-600'
    : 'text-cyan-500';

  const border = theme === 'dark'
    ? 'border-green-900/50'
    : theme === 'light'
    ? 'border-gray-300'
    : 'border-cyan-900/50';

  const bg = theme === 'dark'
    ? 'bg-black/50'
    : theme === 'light'
    ? 'bg-white/50'
    : 'bg-slate-900/50';

  const textSecondary = theme === 'dark'
    ? 'text-green-600'
    : theme === 'light'
    ? 'text-gray-500'
    : 'text-cyan-600';

  const loadingBorder = theme === 'dark'
    ? 'border-green-500 border-t-transparent'
    : theme === 'light'
    ? 'border-gray-600 border-t-transparent'
    : 'border-cyan-500 border-t-transparent';

  const errorBg = theme === 'dark'
    ? 'bg-red-950/30 border-red-500/50 text-red-400'
    : theme === 'light'
    ? 'bg-red-50 border-red-300 text-red-700'
    : 'bg-red-950/30 border-red-500/50 text-red-400';

  const infoBg = theme === 'dark'
    ? 'bg-green-950/20 border-green-700/30 text-green-500/70'
    : theme === 'light'
    ? 'bg-blue-50 border-blue-200 text-gray-700'
    : 'bg-cyan-950/20 border-cyan-700/30 text-cyan-400/70';

  const title = theme === 'dark'
    ? 'text-green-400'
    : theme === 'light'
    ? 'text-gray-800'
    : 'text-cyan-400';

  const name = theme === 'dark' ? 'DARK' : theme === 'light' ? 'LIGHT' : 'BLUE';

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

