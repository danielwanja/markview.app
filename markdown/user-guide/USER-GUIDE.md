# Welcome to MarkView

**A Modern Markdown Presentation Viewer**

MarkView is a client-side application that transforms markdown files into beautiful, navigable presentations. No server required - everything runs locally in your browser for complete privacy and offline access.

**Key Features:**
- 📁 **Drag & Drop Support** - Files, folders, or ZIP archives
- ⌨️ **Keyboard Navigation** - Fast, intuitive controls
- 🌙 **Dark/Light Themes** - Toggle with a single key (w)
- 📄 **Page-based Slides** - Visual representation: (three dashes: - - -), no spaces.
- 🖼️ **Image Support** - Embedded images work seamlessly
- 🔒 **100% Client-Side** - Your files never leave your device

---

# Getting Started

## Loading Your Markdown Files

MarkView supports multiple ways to load your content:

### 1. **Drag & Drop Files**
- Drop a single `.md` or `.markdown` file
- The content will be loaded instantly

### 2. **Drag & Drop Folders**
- Drop entire folders containing markdown files
- Images in the same folder will be linked automatically
- Perfect for documentation projects

### 3. **Drag & Drop ZIP Archives**
- Drop ZIP files containing markdown and images
- All content is extracted and processed
- Great for sharing complete presentations

### 4. **Load from URL**
- Access: `https://your-domain/@/https://example.com/file.md`
- Load any publicly accessible markdown file
- Useful for sharing links to presentations

---

# Page Navigation

## Creating Slides

Split your markdown content into slides using **three dashes on their own line**:

![Page Separator](page-separator.png)

**Example structure:**
```
# First Slide
This is the first page of content.

(three dashes: - - -)

# Second Slide  
This is the second page of content.

(three dashes: - - -)

# Third Slide
And so on...
```

Each **`- - -`** separator (without spaces) creates a new slide in your presentation.

---

# Keyboard Controls

## Basic Navigation

| Key | Action |
|-----|--------|
| `←` `→` | Navigate between pages |
| `Space` | Go to next page |
| `Home` | Jump to first page |
| `End` | Jump to last page |

## Content Scrolling

| Key | Action |
|-----|--------|
| `↑` `↓` | Scroll content up/down |
| `Page Up` | Scroll up faster |
| `Page Down` | Scroll down faster |

## View Options

| Key | Action |
|-----|--------|
| `Esc` | Open grid view |
| `W` | Toggle dark/light theme |

---

# Grid View

## Overview Mode

Press `Esc` to enter **Grid View** - a powerful overview mode that shows all your slides at once.

### Grid Navigation
- **Arrow Keys**: Move selection between slides
- **Enter**: Jump to selected slide
- **Esc**: Return to previous slide

### Grid Features
- See all slides simultaneously
- Quickly jump to any page
- Visual preview of content
- Maintains your previous position

Perfect for:
- Getting an overview of your presentation
- Quickly jumping to specific sections
- Reviewing slide flow and structure

---

# File Support

## Supported Formats

### Markdown Files
- `.md` files
- `.markdown` files
- Standard markdown syntax
- Code syntax highlighting included

### Images
- `.png`, `.jpg`, `.jpeg` files
- `.gif`, `.svg`, `.webp`, `.bmp` files
- Automatically linked when in same folder/ZIP
- Supports both relative and absolute paths

### Archives
- `.zip` files containing markdown and images
- Preserves folder structure
- Maintains image references

---

# Image Handling

## Automatic Image Resolution

MarkView intelligently handles images in your markdown:

### From Folders
When you drop a folder, images are automatically linked:
```markdown
![My Image](./images/screenshot.png)
![Another Image](../assets/diagram.jpg)
```

### From ZIP Files
Images in ZIP archives maintain their relative paths:
```markdown
![Architecture](docs/images/architecture.png)
![Flow Chart](./diagrams/flow.svg)
```

### Image References
- Relative paths are resolved automatically
- Images load instantly from your local files
- No internet connection required
- Perfect for self-contained documentation

---

# Privacy & Security

## 100% Client-Side Processing

**Your files never leave your device:**

✅ **No Server Upload** - All processing happens in your browser  
✅ **No Data Collection** - Zero tracking or analytics  
✅ **Offline Capable** - Works without internet after loading  
✅ **Local Storage Only** - Files stay on your computer  
✅ **CORS Safe** - When loading from URLs, respects security policies  

### Perfect For:
- Confidential presentations
- Internal documentation
- Offline environments
- Privacy-conscious users
- Air-gapped systems

---

# Advanced Features

## Syntax Highlighting

Code blocks are automatically highlighted:

```javascript
function hello() {
    console.log("Hello, World!");
}
```

```python
def greet(name):
    return f"Hello, {name}!"
```

## Theme Support

**Dark Mode** (default):
- Green terminal-style theme
- Easy on the eyes
- Perfect for presentations

**Light Mode**:
- Clean, professional appearance
- High contrast for bright environments
- Toggle anytime with `W`

---

# URL Loading

## Remote Markdown Files

Load markdown files from any URL using the special `/@/` prefix:

### Format
```
https://your-markview-domain/@/https://example.com/presentation.md
```

### Examples
```
https://markview.app/@/https://raw.githubusercontent.com/user/repo/main/README.md
https://markview.app/@/https://docs.example.com/guide.md
```

### Requirements
- Target file must be publicly accessible
- Server must allow CORS requests
- Must be a direct link to markdown content
- Must use HTTPS protocol (not HTTP)

Perfect for sharing presentations via simple links!

---

# Tips & Best Practices

## Creating Great Presentations

### Structure Your Content
- Use **three dashes** (`- - -` without spaces) to separate logical sections
- Keep slides focused on single topics
- Use headers to create visual hierarchy

### Optimize for Reading
- Break long content across multiple slides
- Use bullet points for key information
- Include code examples in fenced blocks

### Image Management
- Keep images in the same folder as markdown
- Use descriptive filenames
- Optimize image sizes for faster loading

### Navigation Flow
- Test your presentation flow
- Use grid view to review overall structure
- Consider your audience's reading pace

---

# Troubleshooting

## Common Issues

### "No markdown files found"
- Ensure files have `.md` or `.markdown` extensions
- Check that ZIP archives contain markdown files
- Verify folder contains markdown content

### Images not displaying
- Ensure images are in the same folder/ZIP as markdown
- Check image file extensions are supported
- Verify relative paths in markdown are correct

### CORS errors when loading URLs
- Target server must allow cross-origin requests
- Try downloading the file and using drag & drop instead
- Ensure the URL points directly to markdown content

### Navigation not working
- Click anywhere on the page to ensure focus
- Check browser console for JavaScript errors
- Refresh the page and try again

---

# Thank You!

**MarkView - Simple, Secure, Powerful**

🎯 **Perfect for:**
- Technical presentations
- Documentation reviews  
- Educational content
- Meeting handouts
- Personal notes

🔑 **Remember the shortcuts:**
- `←→ Space` for navigation
- `Esc` for grid view
- `W` for theme toggle
- `↑↓` for scrolling

**Ready to create your next presentation?**  
Just drag and drop your markdown files to get started!