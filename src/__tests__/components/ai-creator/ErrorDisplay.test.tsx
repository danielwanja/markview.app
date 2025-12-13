import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorDisplay } from '../../../components/ai-creator/components/ErrorDisplay';

describe('ErrorDisplay', () => {
  const mockError = {
    message: 'API key is invalid',
    code: 'INVALID_API_KEY',
    isRetryable: false,
  };

  it('should render error message', () => {
    render(<ErrorDisplay error={mockError} />);

    expect(screen.getByText('API key is invalid')).toBeInTheDocument();
  });

  it('should render suggested action when provided', () => {
    const errorWithSuggestion = {
      ...mockError,
      suggestedAction: 'Please check your API key',
    };

    render(<ErrorDisplay error={errorWithSuggestion} />);

    expect(screen.getByText(/Please check your API key/)).toBeInTheDocument();
  });

  it('should not render retry button when error is not retryable', () => {
    render(<ErrorDisplay error={mockError} onRetry={() => {}} />);

    expect(screen.queryByText('Try Again')).not.toBeInTheDocument();
  });

  it('should render retry button when error is retryable and onRetry is provided', () => {
    const retryableError = {
      ...mockError,
      isRetryable: true,
    };

    render(<ErrorDisplay error={retryableError} onRetry={() => {}} />);

    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('should call onRetry when retry button is clicked', () => {
    const retryableError = {
      ...mockError,
      isRetryable: true,
    };
    const onRetry = vi.fn();

    render(<ErrorDisplay error={retryableError} onRetry={onRetry} />);

    fireEvent.click(screen.getByText('Try Again'));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('should not render retry button when onRetry is not provided', () => {
    const retryableError = {
      ...mockError,
      isRetryable: true,
    };

    render(<ErrorDisplay error={retryableError} />);

    expect(screen.queryByText('Try Again')).not.toBeInTheDocument();
  });

  it('should render AlertCircle icon', () => {
    const { container } = render(<ErrorDisplay error={mockError} />);

    const icon = container.querySelector('svg');
    expect(icon).toBeInTheDocument();
  });
});

