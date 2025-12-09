import { useEffect, RefObject } from 'react';

interface UseKeyboardShortcutsProps {
  currentPage: number;
  pagesLength: number;
  showGrid: boolean;
  showAIMode: boolean;
  showPDFConfig: boolean;
  showPDFViewer: boolean;
  contentRef: RefObject<HTMLDivElement>;
  onPageChange: (page: number) => void;
  onGridOpen: () => void;
  onAIModeOpen: () => void;
  onPDFConfigOpen: () => void;
  onThemeToggle: () => void;
  onCodeWrapToggle: () => void;
  onMarginCycle: () => void;
  onReset: () => void;
}

export const useKeyboardShortcuts = ({
  currentPage,
  pagesLength,
  showGrid,
  showAIMode,
  showPDFConfig,
  showPDFViewer,
  contentRef,
  onPageChange,
  onGridOpen,
  onAIModeOpen,
  onPDFConfigOpen,
  onThemeToggle,
  onCodeWrapToggle,
  onMarginCycle,
  onReset,
}: UseKeyboardShortcutsProps) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Theme toggle works everywhere
      if (e.key === 't') {
        onThemeToggle();
        return;
      }

      if (showAIMode || showGrid || showPDFConfig || showPDFViewer || pagesLength === 0) {
        return;
      }

      // Prevent shortcuts when user is focused on input, textarea, or contentEditable elements
      const target = e.target as HTMLElement;
      if (target && (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      )) {
        return;
      }

      if (e.key === 'r') {
        e.preventDefault();
        onAIModeOpen();
      } else if (e.key === 'p') {
        e.preventDefault();
        onPDFConfigOpen();
      } else if (e.key === 'f') {
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch((err) => {
            console.error('Error attempting to enable fullscreen:', err);
          });
        } else {
          document.exitFullscreen().catch((err) => {
            console.error('Error attempting to exit fullscreen:', err);
          });
        }
      } else if (e.key === 'h') {
        e.preventDefault();
        window.open('https://markview.app/@/https://n-so.com/assets/markview/user-guide.zip', '_blank');
      } else if (e.key === 'c' && e.ctrlKey && !e.metaKey) {
        // CROSS-PLATFORM CTRL+C DETECTION
        // ================================
        // This checks for Ctrl+C on all platforms (Windows, Mac, Linux)
        //
        // Key Detection Logic:
        // - e.ctrlKey: True when Control key is pressed (all platforms)
        // - e.metaKey: True when Command key is pressed on Mac, Windows key on Windows
        // - !e.metaKey: Ensures we DON'T trigger on Cmd+C (Mac's copy shortcut)
        //
        // Why this works:
        // - Windows/Linux: Ctrl+C → ctrlKey=true, metaKey=false ✓ RESET
        // - Mac: Ctrl+C → ctrlKey=true, metaKey=false ✓ RESET
        // - Mac: Cmd+C → ctrlKey=false, metaKey=true ✗ NO RESET (allows normal copy)
        //
        // This ensures Cmd+C on Mac functions normally for copying text
        // while Ctrl+C correctly resets the application on all platforms
        e.preventDefault();
        onReset();
      } else if (e.key === 'm') {
        e.preventDefault();
        onMarginCycle();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onGridOpen();
      } else if (e.key === 'w') {
        onCodeWrapToggle();
      } else if (e.key === 'ArrowLeft' && currentPage > 0) {
        onPageChange(currentPage - 1);
      } else if (e.key === 'ArrowRight' && currentPage < pagesLength - 1) {
        onPageChange(currentPage + 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        onPageChange(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        onPageChange(pagesLength - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        if (currentPage < pagesLength - 1) {
          onPageChange(currentPage + 1);
        }
      } else if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        const mainElement = contentRef.current;
        if (mainElement) {
          const scrollAmount = e.key === 'PageDown' ? mainElement.clientHeight * 0.9 : 100;
          mainElement.scrollBy({
            top: scrollAmount,
            behavior: 'smooth'
          });
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        const mainElement = contentRef.current;
        if (mainElement) {
          const scrollAmount = e.key === 'PageUp' ? mainElement.clientHeight * 0.9 : 100;
          mainElement.scrollBy({
            top: -scrollAmount,
            behavior: 'smooth'
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, pagesLength, showGrid, showAIMode, showPDFConfig, showPDFViewer, contentRef, onPageChange, onGridOpen, onAIModeOpen, onPDFConfigOpen, onThemeToggle, onCodeWrapToggle, onMarginCycle, onReset]);
};

