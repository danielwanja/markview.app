import { useState, useEffect } from 'react';
import { MARGIN_PRESETS } from '../constants/margins';

export const useMargins = () => {
  const [marginIndex, setMarginIndex] = useState(0);
  const [showNotification, setShowNotification] = useState(false);

  const cycleMargin = () => {
    setMarginIndex((prev) => (prev + 1) % MARGIN_PRESETS.length);
    setShowNotification(true);
  };

  useEffect(() => {
    if (showNotification) {
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showNotification]);

  return {
    marginIndex,
    setMarginIndex,
    currentMargin: MARGIN_PRESETS[marginIndex],
    showNotification,
    cycleMargin,
  };
};

