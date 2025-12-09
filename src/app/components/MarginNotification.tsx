import { MarginPreset, MARGIN_PRESETS } from '../constants/margins';
import { ThemeStyles } from '../constants/themes';

interface MarginNotificationProps {
  currentMargin: MarginPreset;
  marginIndex: number;
  themeStyles: ThemeStyles;
}

export const MarginNotification = ({ currentMargin, marginIndex, themeStyles }: MarginNotificationProps) => {
  return (
    <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 animate-in fade-in duration-200">
      <div className={`px-8 py-4 rounded-lg border-2 ${themeStyles.border} ${themeStyles.bg} backdrop-blur-md shadow-2xl`}>
        <p className={`text-lg font-mono font-bold ${themeStyles.title}`}>
          Margins: {currentMargin.label}
          <span className={`ml-3 text-sm ${themeStyles.textSecondary}`}>
            ({marginIndex + 1}/{MARGIN_PRESETS.length})
          </span>
        </p>
        <p className={`text-sm font-mono mt-1 ${themeStyles.accent}/70`}>
          {currentMargin.description} — press M again
        </p>
      </div>
    </div>
  );
};

