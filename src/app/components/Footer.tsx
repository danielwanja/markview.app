import { ThemeStyles } from '../constants/themes';

interface FooterProps {
  themeStyles: ThemeStyles;
  codeWrap: boolean;
}

export const Footer = ({ themeStyles, codeWrap }: FooterProps) => {
  return (
    <footer className={`px-8 py-3 border-t text-xs font-mono ${themeStyles.border} ${themeStyles.bg} ${themeStyles.textSecondary} backdrop-blur-sm`}>
      <div className="flex justify-between items-center">
        <span>← → Space : Navigate | Home/End : First/Last | Esc : Grid | ↑ ↓ PgUp/PgDn : Scroll | T : Theme | W : Wrap Code | M : Margins | F : Fullscreen | H : Help | R : Refine with AI | P : Export PDF | Ctrl+C : Reset</span>
        <div className="flex items-center gap-4">
          <span>{themeStyles.name} MODE</span>
          {codeWrap && <span className={`${themeStyles.accent} font-bold`}>WRAP ON</span>}
        </div>
      </div>
    </footer>
  );
};

