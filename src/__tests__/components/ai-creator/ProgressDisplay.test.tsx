import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProgressDisplay } from '../../../components/ai-creator/components/ProgressDisplay';

describe('ProgressDisplay', () => {
  it('should render progress message', () => {
    render(<ProgressDisplay message="Generating presentation..." />);

    expect(screen.getByText('Generating presentation...')).toBeInTheDocument();
  });

  it('should render with different messages', () => {
    const { rerender } = render(<ProgressDisplay message="Step 1 of 3" />);

    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();

    rerender(<ProgressDisplay message="Step 2 of 3" />);

    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
  });

  it('should render spinner icon', () => {
    const { container } = render(<ProgressDisplay message="Loading..." />);

    const icon = container.querySelector('svg');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveClass('animate-spin');
  });

  it('should have appropriate styling', () => {
    const { container } = render(<ProgressDisplay message="Test" />);

    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass('bg-blue-900/30');
    expect(wrapper).toHaveClass('border-2');
    expect(wrapper).toHaveClass('rounded-lg');
  });
});

