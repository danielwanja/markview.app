import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ExitModal } from '../../../components/ai-creator/components/ExitModal';

describe('ExitModal', () => {
  const mockOnCancel = vi.fn();
  const mockOnConfirm = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render modal title', () => {
    render(<ExitModal onCancel={mockOnCancel} onConfirm={mockOnConfirm} />);

    expect(screen.getByText('Exit AI Mode?')).toBeInTheDocument();
  });

  it('should render warning message about unsaved presentation', () => {
    render(<ExitModal onCancel={mockOnCancel} onConfirm={mockOnConfirm} />);

    expect(screen.getByText('Your presentation is not saved')).toBeInTheDocument();
  });

  it('should render Cancel button', () => {
    render(<ExitModal onCancel={mockOnCancel} onConfirm={mockOnConfirm} />);

    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('should render Exit Anyway button', () => {
    render(<ExitModal onCancel={mockOnCancel} onConfirm={mockOnConfirm} />);

    expect(screen.getByText('Exit Anyway')).toBeInTheDocument();
  });

  it('should call onCancel when Cancel button is clicked', () => {
    render(<ExitModal onCancel={mockOnCancel} onConfirm={mockOnConfirm} />);

    fireEvent.click(screen.getByText('Cancel'));

    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  it('should call onConfirm when Exit Anyway button is clicked', () => {
    render(<ExitModal onCancel={mockOnCancel} onConfirm={mockOnConfirm} />);

    fireEvent.click(screen.getByText('Exit Anyway'));

    expect(mockOnConfirm).toHaveBeenCalledTimes(1);
  });

  it('should render download instructions', () => {
    render(<ExitModal onCancel={mockOnCancel} onConfirm={mockOnConfirm} />);

    expect(screen.getByText(/Download MD/)).toBeInTheDocument();
  });

  it('should render pro tip about reloading markdown', () => {
    render(<ExitModal onCancel={mockOnCancel} onConfirm={mockOnConfirm} />);

    expect(screen.getByText(/Pro Tip/)).toBeInTheDocument();
  });
});

