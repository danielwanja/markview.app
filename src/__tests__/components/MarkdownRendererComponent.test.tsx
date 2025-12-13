import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MarkdownRenderer } from '../../components/MarkdownRenderer';

describe('MarkdownRenderer Component', () => {
  it('should render markdown content', async () => {
    render(<MarkdownRenderer content="# Hello World" isDark={true} />);

    await waitFor(() => {
      expect(screen.getByText('Hello World')).toBeInTheDocument();
    });
  });

  it('should apply dark theme classes', async () => {
    const { container } = render(
      <MarkdownRenderer content="# Test" isDark={true} theme="dark" />
    );

    await waitFor(() => {
      const prose = container.querySelector('.prose');
      expect(prose).toHaveClass('prose-invert');
    });
  });

  it('should apply light theme classes', async () => {
    const { container } = render(
      <MarkdownRenderer content="# Test" isDark={false} theme="light" />
    );

    await waitFor(() => {
      const prose = container.querySelector('.prose');
      expect(prose).not.toHaveClass('prose-invert');
    });
  });

  it('should apply blue theme classes', async () => {
    const { container } = render(
      <MarkdownRenderer content="# Test" isDark={true} theme="blue" />
    );

    await waitFor(() => {
      const prose = container.querySelector('.prose');
      expect(prose).toHaveClass('prose-invert');
    });
  });

  it('should apply code-wrap class when codeWrap is true', async () => {
    const { container } = render(
      <MarkdownRenderer content="```js\ncode\n```" isDark={true} codeWrap={true} />
    );

    await waitFor(() => {
      const prose = container.querySelector('.prose');
      expect(prose).toHaveClass('code-wrap-enabled');
    });
  });

  it('should not apply code-wrap class when codeWrap is false', async () => {
    const { container } = render(
      <MarkdownRenderer content="```js\ncode\n```" isDark={true} codeWrap={false} />
    );

    await waitFor(() => {
      const prose = container.querySelector('.prose');
      expect(prose).not.toHaveClass('code-wrap-enabled');
    });
  });

  it('should render links correctly', async () => {
    render(
      <MarkdownRenderer 
        content="[Click here](https://example.com)" 
        isDark={true} 
      />
    );

    await waitFor(() => {
      const link = screen.getByRole('link', { name: 'Click here' });
      expect(link).toHaveAttribute('href', 'https://example.com');
    });
  });

  it('should render code blocks with syntax highlighting', async () => {
    const codeContent = `\`\`\`javascript
const x = 5;
\`\`\``;
    
    const { container } = render(
      <MarkdownRenderer 
        content={codeContent}
        isDark={true} 
      />
    );

    await waitFor(() => {
      const codeBlock = container.querySelector('pre.code-block');
      expect(codeBlock).toBeInTheDocument();
    });
  });

  it('should render images', async () => {
    render(
      <MarkdownRenderer 
        content="![Alt text](image.png)" 
        isDark={true} 
      />
    );

    await waitFor(() => {
      const img = screen.getByRole('img', { name: 'Alt text' });
      expect(img).toHaveAttribute('src', 'image.png');
    });
  });

  it('should update when content changes', async () => {
    const { rerender } = render(
      <MarkdownRenderer content="# First" isDark={true} />
    );

    await waitFor(() => {
      expect(screen.getByText('First')).toBeInTheDocument();
    });

    rerender(<MarkdownRenderer content="# Second" isDark={true} />);

    await waitFor(() => {
      expect(screen.getByText('Second')).toBeInTheDocument();
    });
  });
});

