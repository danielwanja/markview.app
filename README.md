# SlideGen - AI-Powered Presentation Generator

Create professional presentations instantly using AI. Simple, fast, and powerful.

## ✨ Features

- **AI-Powered Generation**: Create complete presentations from a simple topic
- **Multiple AI Providers**: Support for OpenAI, Anthropic, and Google AI
- **Real-Time Streaming**: Watch your presentation generate in real-time
- **Customizable Output**: Control slides, tone, audience, and key points
- **Refinement Mode**: Improve and iterate on generated content
- **Markdown Export**: Standard markdown format for maximum portability
- **Syntax Highlighting**: Beautiful code highlighting for technical presentations
- **Speaker Notes**: Automatic speaker notes for each slide
- **File Upload**: Reference external documents during generation
- **Image Support**: Include images via URLs or local file references

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm
- API key from one of:
  - [OpenAI](https://platform.openai.com/api-keys)
  - [Anthropic](https://console.anthropic.com/settings/keys)
  - [Google AI](https://makersuite.google.com/app/apikey)

### Installation

```bash
# Clone the repository
git clone https://github.com/danielwanja/markview.app.git
cd markview.app

# Install dependencies
npm install

# Start development server
npm run dev
```

### Usage

1. **Open the app** in your browser (typically http://localhost:5173)
2. **Enter your API key** for your chosen AI provider
3. **Fill in presentation details**:
   - Topic
   - Target audience
   - Number of slides
   - Key points to cover
   - Tone (professional, casual, technical, etc.)
4. **Click Generate** and watch your presentation stream in
5. **Refine** if needed using the refinement mode
6. **Export** as markdown or other formats

## 📖 Documentation

- **[Image Support](./IMAGE_SUPPORT.md)** - How to use images in presentations
- **[Table Implementation](./TABLE_IMPLEMENTATION.md)** - Table rendering details
- **[Error Handling](./ERROR_HANDLING_IMPLEMENTATION.md)** - Error handling approach

## 🖼️ Image Support

SlideGen supports images in generated presentations using standard markdown format:

```markdown
# Examples

# Using external URLs
![Sales chart](https://example.com/charts/sales.png)
![Product photo](https://cdn.company.com/product.jpg)

# Using local files
![Diagram](architecture.svg)
![Screenshot](app_screenshot.png)
```

The AI can include images from:
- External URLs (https://, http://)
- Local file paths (relative or absolute)
- Both formats can be mixed in the same presentation

## 🎯 Example Use Cases

- **Business Presentations**: Quarterly reviews, sales pitches, strategy decks
- **Educational Content**: Lecture slides, training materials, tutorials
- **Technical Talks**: Conference presentations, architecture reviews, demos
- **Marketing Materials**: Product launches, campaign briefs, brand guidelines
- **Project Updates**: Status reports, retrospectives, planning sessions

## 🛠️ Development

### Project Structure

```
src/
├── components/           # React components
│   ├── AICreatorMode.tsx
│   ├── GridView.tsx
│   └── MarkdownRenderer.tsx
├── utils/               # Utility functions
│   ├── openaiClient.ts  # AI client (supports multiple providers)
│   ├── fileHandler.ts   # File operations
│   ├── pageSplitter.ts  # Slide parsing
│   └── syntaxHighlighter.ts
├── types/               # TypeScript types
│   └── ai.ts
└── App.tsx              # Main application
```

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run typecheck    # TypeScript type checking
```

### Technologies Used

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Vercel AI SDK** - AI provider integration
- **Highlight.js** - Syntax highlighting
- **Lucide React** - Icons

## 📝 Markdown Format

Generated presentations use standard markdown with:

```markdown
# Slide Title

Slide content with bullet points:
- Point 1
- Point 2

**Speaker Notes:**
Notes for the presenter

---

# Next Slide

More content...
```

### Image References
```markdown
![Descriptive alt text](image_filename.png)
```

### Supported Tools

The markdown format works with:
- **Marp** - Markdown presentations
- **reveal.js** - HTML presentations
- **Slidev** - Developer-focused slides
- **Pandoc** - Convert to PDF, PowerPoint, etc.

## 🎨 Customization

### Presentation Settings

- **Number of slides**: 3-50 slides
- **Tone options**: Professional, casual, technical, academic, creative
- **Target audience**: Executives, developers, students, general public
- **Include examples**: Toggle case studies and examples
- **Key points**: Up to 10 custom points to cover

### AI Provider Options

Choose the best model for your needs:

| Provider | Models | Best For |
|----------|--------|----------|
| OpenAI | GPT-4, GPT-3.5 | General presentations |
| Anthropic | Claude 3 | Long-form content |
| Google | Gemini Pro | Technical content |

## 🔒 Privacy & Security

- **API keys**: Handled securely, never logged
- **Your prompts**: Sent only to your chosen AI provider
- **Generated content**: Stays in your browser unless you export
- **No tracking**: No analytics or telemetry

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- Built with [Vercel AI SDK](https://sdk.vercel.ai/)
- Icons from [Lucide](https://lucide.dev/)
- Syntax highlighting by [Highlight.js](https://highlightjs.org/)
- UI styling with [Tailwind CSS](https://tailwindcss.com/)

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/danielwanja/markview.app/issues)
- **Discussions**: [GitHub Discussions](https://github.com/danielwanja/markview.app/discussions)
- **Documentation**: See docs in this repository

## 🎓 Tips for Best Results

1. **Be specific** with your topic and key points
2. **Choose appropriate audience** level
3. **Set realistic slide count** (8-15 for most presentations)
4. **Use refinement mode** to improve specific sections
5. **Review speaker notes** before presenting
6. **Add your own images** matching the generated filenames

## 🚧 Known Limitations

- Images are referenced but not generated by AI (you provide actual image URLs or files)
- Internet required for AI generation and external image URLs
- localStorage limited to ~5-10MB (export older presentations)
- Streaming requires modern browser

## 🗺️ Roadmap

- [ ] Image generation integration
- [ ] Template library
- [ ] PDF export with styling
- [ ] Collaborative editing
- [ ] Version history
- [ ] Presentation analytics

---

**Made with ❤️ for presenters everywhere**

Visit: [markview.app](https://markview.app)
