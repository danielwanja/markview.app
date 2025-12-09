import { useRef } from 'react';

interface UseTouchGesturesProps {
  isMobile: boolean;
  pages: string[];
  currentPage: number;
  toolbarVisible: boolean;
  onPageChange: (page: number) => void;
  onToolbarToggle: (visible: boolean) => void;
}

export const useTouchGestures = ({
  isMobile,
  pages,
  currentPage,
  toolbarVisible,
  onPageChange,
  onToolbarToggle,
}: UseTouchGesturesProps) => {
  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isMobile || pages.length === 0) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isMobile || pages.length === 0) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const diffX = touchStartX.current - touchEndX;
    const diffY = touchStartY.current - touchEndY;

    const minSwipeDistance = 50;

    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > minSwipeDistance) {
      if (diffX > 0 && currentPage < pages.length - 1) {
        onPageChange(currentPage + 1);
      } else if (diffX < 0 && currentPage > 0) {
        onPageChange(currentPage - 1);
      }
    } else if (Math.abs(diffY) > minSwipeDistance) {
      if (diffY > 0 && !toolbarVisible) {
        onToolbarToggle(true);
      } else if (diffY < 0 && toolbarVisible) {
        onToolbarToggle(false);
      }
    }
  };

  return {
    handleTouchStart,
    handleTouchEnd,
  };
};

