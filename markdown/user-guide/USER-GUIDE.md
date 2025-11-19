# Welcome to Markview.app

**A Modern Markdown Presentation Viewer with AI Superpowers**

Markview.app is a powerful, client-side application that transforms markdown files into beautiful, navigable presentations. Create stunning slides from scratch using AI, or bring your own markdown files. No server required - everything runs locally in your browser for complete privacy and offline access.

**✨ Key Features:**
- 🤖 **AI-Powered Creation** - Generate presentations with OpenAI (bring your own API key)
- ✏️ **AI Refinement** - Improve existing presentations with natural language
- 📄 **Professional PDFs** - Export to PDF with custom layouts and themes
- 📁 **Drag & Drop Support** - Files, folders, or ZIP archives
- ⌨️ **Keyboard Shortcuts** - Lightning-fast navigation and controls
- 🌙 **Multiple Themes** - Dark, Light, and Blue themes available
- 📄 **Page-based Slides** - Split content with three dashes (---)
- 🖼️ **Image Support** - Embedded and external images work seamlessly
- 💻 **Code Highlighting** - Beautiful syntax highlighting for 100+ languages
- 🔒 **100% Client-Side** - Your files never leave your device (except AI API calls)

---

# Getting Started

## Loading Your Markdown Files

Markview.app supports multiple ways to load your content:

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
- Access: `https://markview.app/@/https://example.com/file.md`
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

# Keyboard Shortcuts

Master these keyboard shortcuts to navigate your presentations like a pro! ⚡

## 🚀 Navigation

| Key | Action |
|-----|--------|
| `←` `→` | Navigate between pages |
| `Space` | Go to next page |
| `Home` | Jump to first page |
| `End` | Jump to last page |
| `Esc` | Open grid view (see all slides) |

## 📜 Scrolling

| Key | Action |
|-----|--------|
| `↑` `↓` | Scroll content up/down |
| `Page Up` | Scroll up faster |
| `Page Down` | Scroll down faster |

## 🎨 Customization

| Key | Action |
|-----|--------|
| `T` | Toggle theme (Dark → Light → Blue) |
| `W` | Toggle code block wrapping |
| `M` | Cycle margins (adjust content width) |

## ⚙️ Actions

| Key | Action |
|-----|--------|
| `F` | Toggle fullscreen mode |
| `P` | Generate PDF (opens export dialog) |
| `R` | Refine with AI (bring your OpenAI key) |
| `H` | Open help documentation |
| `Ctrl+C` | Reset application (clear loaded content) |

**💡 Pro Tip:** All shortcuts work globally, so you can quickly jump between features without using your mouse!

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

Markview.app intelligently handles images in your markdown:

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

Code blocks are automatically highlighted with support for 100+ programming languages:

**JavaScript:**
```javascript
function hello() {
    console.log("Hello, World!");
}
```

**Python:**
```python
def greet(name):
    return f"Hello, {name}!"
```

**Docker:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["npm", "start"]
```

**SQL:**
```sql
SELECT users.name, orders.total
FROM users
INNER JOIN orders ON users.id = orders.user_id
WHERE orders.status = 'completed';
```

Syntax highlighting is preserved when you export to PDF!

## Theme Support

Switch between three beautiful themes to match your environment and preferences. Press **`T`** to cycle through themes.

**Dark Mode**:
- 🌑 Green terminal-style theme
- Easy on the eyes for long presentations
- Perfect for low-light environments
- High contrast for code readability

**Light Mode**:
- ☀️ Clean, professional appearance
- High contrast for bright environments
- Great for printing and PDF exports
- Professional business look

**Blue Mode** (Default):
- 🌊 Modern cyan-accented theme
- Balanced brightness
- Perfect for tech presentations
- Distinctive visual style

Your theme preference is automatically saved and restored!

## Content Margins

Customize the reading width of your content by pressing **`M`** to cycle through margin options:

**Narrow Margins** (Default)
- Optimal reading width
- Prevents eye strain
- Perfect for text-heavy content

**Wide Margins**
- Uses more screen space
- Great for tables and diagrams
- Better for large displays

**Full Width**
- Maximum content area
- Ideal for presentations
- Shows more code at once

## Code Block Wrapping

Toggle code line wrapping with **`W`** key:

**Wrapping Enabled:**
- Long lines wrap to next line
- No horizontal scrolling needed
- Better for presentations

**Wrapping Disabled:**
- Preserves original formatting
- Shows code as written
- Better for code review

## Fullscreen Mode

Press **`F`** to toggle fullscreen mode:

- Removes browser UI elements
- Maximizes screen real estate
- Perfect for presenting
- Press `F` or `Esc` to exit

## Grid View

Press **`Esc`** to enter Grid View - your presentation dashboard:

**Features:**
- See all slides at once
- Visual thumbnails of each page
- Quick navigation to any slide
- Preview content before jumping

**Navigation:**
- Arrow keys to move selection
- `Enter` to jump to selected slide
- `Esc` to return to previous position

Perfect for:
- Planning your presentation flow
- Finding specific slides quickly
- Reviewing overall structure
- Presenting with confidence

## URL Loading

Load markdown files directly from URLs using the special `/@/` prefix:

**Format:**
```
https://markview.app/@/https://example.com/presentation.md
```

**Examples:**
```
https://markview.app/@/https://raw.githubusercontent.com/user/repo/main/README.md
https://markview.app/@/https://n-so.com/assets/markview/user-guide.zip
```

**Requirements:**
- Target file must be publicly accessible
- Server must allow CORS requests
- Must be direct link to content
- HTTPS protocol required

**Supported Formats:**
- `.md` and `.markdown` files
- `.zip` archives containing markdown
- Raw GitHub content URLs
- Public documentation sites

Perfect for sharing presentations via simple links!

---

# PDF Export

## Professional PDF Generation

Export your presentations to high-quality PDF files with custom configurations. Perfect for sharing, printing, or archiving your slides! Press **`P`** anytime to open the PDF export dialog.

### Quick Start

1. **Load your presentation** - Open any markdown file
2. **Press `P`** or click the PDF button
3. **Configure options** - Choose orientation, layout, and extras
4. **Click "Generate PDF"** - Download starts automatically

### Configuration Options

#### 📄 Page Orientation

**Landscape** (Default)
- Wider format perfect for presentations
- More horizontal space for content
- Best for slides with code or diagrams

**Portrait**
- Traditional document format
- More vertical space
- Great for text-heavy documents

#### 📑 Slide Layout

**New Page Per Slide** (Recommended)
- Each slide starts on a new page
- Clean separation between sections
- Perfect for presentations
- Uses `---` separators as page breaks

**Continuous**
- Slides flow one after another
- Document-style layout
- Better for reading long-form content
- Natural page breaks based on content

#### 📋 Additional Options

**Include Table of Contents**
- Adds clickable TOC at the beginning
- Shows all slide titles with page numbers
- Great for long presentations
- Easy navigation in PDF readers

### Features

✅ **Smart Image Handling**
- Embedded images (data URIs) included automatically
- External images loaded with CORS support
- 15-second timeout for slow-loading images
- Failed images don't stop PDF generation

✅ **Code Syntax Highlighting**
- All code blocks maintain syntax highlighting
- Supports 100+ programming languages
- Readable in any PDF viewer
- Preserves formatting

✅ **Responsive Tables**
- Borders and cell styling preserved
- Handles wide tables gracefully
- Maintains alignment

✅ **Typography & Styling**
- **Bold**, *italic*, `code` formatting preserved
- Headings maintain hierarchy
- Lists (ordered and unordered)
- Blockquotes for notes and callouts
- Links remain clickable

### Best Practices

**For Presentations:**
```
✓ Use Landscape orientation
✓ Enable "New page per slide"
✓ Include TOC for 10+ slides
✓ Test with Preview before exporting
```

**For Documents:**
```
✓ Use Portrait orientation
✓ Consider Continuous layout
✓ Include TOC for easy navigation
✓ Optimize image sizes
```

**Performance Tips:**
- Large presentations (20+ slides) may take 30-60 seconds
- Optimize images before embedding (< 2MB each)
- Remove unnecessary content
- Test with a few slides first

### Troubleshooting

**Images Don't Appear**
- Check browser console for errors
- Verify external images have CORS headers
- Try using data URI (embedded) images instead
- Ensure URLs are accessible

**Slow Generation**
- Reduce number of high-resolution images
- Use smaller image file sizes
- Consider splitting into multiple PDFs
- Close unnecessary browser tabs

**Page Breaks Not Working**
- Ensure `---` is on its own line
- Check for no spaces before/after `---`
- Verify markdown syntax is correct

---

# Create with AI

## Generate Presentations from Scratch

Transform ideas into professional presentations in seconds using OpenAI's powerful language models. Just describe your topic, and let AI do the heavy lifting! 🤖✨

### What You Need

**OpenAI API Key** (Required)
- Different from ChatGPT subscription
- Pay-per-use billing (very affordable)
- Sign up at [platform.openai.com](https://platform.openai.com/api-keys)
- Free trial credits available for new users

### Getting Your API Key

#### Step 1: Sign In or Create Account
Visit [chatgpt.com](https://chatgpt.com) and sign in (or create a new account)

#### Step 2: Access API Dashboard
Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

#### Step 3: Create New Secret Key
- Click **"+ Create new secret key"**
- Give it a name: e.g., "Markview.app Presentations"
- **Copy immediately** - you won't see it again!
- Format: `sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

#### Step 4: Enter in Markview.app
Click **"Create with AI"** button and paste your API key

### Generating Your First Presentation

#### 1. Open AI Creator
Click the **"Create with AI"** button on the welcome screen

#### 2. Enter API Key
Paste your OpenAI API key (it's stored securely in your browser)

**Storage Options:**
- **Temporary**: Cleared on page refresh (default)
- **Persistent**: Click "Save" to store in browser (only on trusted devices)

#### 3. Configure Your Presentation

**Required Fields:**

**Topic / Title**
```
Introduction to Docker and Containerization
```
Be specific! More detail = better results.

**Target Audience**
```
Software developers and DevOps engineers
```
Helps AI adjust complexity and terminology.

**Optional Configuration:**

**Number of Slides**
- Default: 10 slides
- Range: 3-50 slides
- Adjust based on topic complexity

**Tone**
- **Professional**: Formal, business-appropriate
- **Casual**: Friendly, conversational
- **Academic**: Technical, research-oriented  
- **Creative**: Engaging, innovative

**Key Points to Cover**
Add specific topics you want included:
```
✓ What is Docker and why use it
✓ Core concepts: images, containers, volumes
✓ Building and running containers
✓ Docker Compose for multi-container apps
✓ Best practices and common pitfalls
```
Click **"+ Add Key Point"** for more

**Additional Options:**
- ☑️ **Include examples and case studies** - Adds real-world examples
- ☑️ **Include speaker notes** - Generates presenter notes for each slide

#### 4. Generate
Click **"Generate Presentation"** and wait 30-60 seconds

**Progress Indicator:**
- Shows generation status
- Displays slide count as it creates
- Typical time: 30-60 seconds

#### 5. Preview & Edit
- **Markdown Editor**: See and edit generated content
- **Direct Editing**: Click anywhere to modify text
- **Preview in Viewer**: See slides in presentation mode
- **Download MD**: Save as markdown file

### Tips for Best Results

**Good Topic Examples:**
```
✓ "Introduction to Kubernetes for DevOps Teams
   Understanding the basics of container orchestration,
   deployment strategies, and scaling applications."

✓ "Effective Time Management for Remote Workers
   Practical strategies for staying productive while
   working from home, including tools and techniques."
```

**Poor Topic Examples:**
```
✗ "Kubernetes"
✗ "How to code"
✗ "Presentation about work"
```

**Be Specific with Key Points:**
```
✓ "Setting up a basic Kubernetes cluster on AWS"
✓ "Common kubectl commands with examples"
✓ "Troubleshooting pod startup failures"

✗ "Introduction"
✗ "Some content"
✗ "Conclusion"
```

### Cost Information

**Typical Costs (estimated)** (as of November 2024):
- **GPT-4o**: ~$0.02 per 10-slide presentation
- **46 presentations** (10 slides each) = ~$0.82

Costs vary based on:
- Number of slides
- Complexity of content
- Whether speaker notes are included
- Length of key points

**💡 Pro Tip:** Start with fewer slides to test, then scale up!

---

# Refine with AI

## Improve Existing Presentations

Already have a presentation? Use AI to enhance, modify, or completely transform it with simple natural language instructions! Press **`R`** while viewing any presentation to start refining. ✨

### When to Use Refine

Perfect for:
- 📝 Adjusting tone or style
- 🔍 Adding more technical details
- 💡 Simplifying complex concepts
- 📊 Including statistics or data
- 🎯 Focusing on specific slides
- 📐 Reorganizing content structure
- 🌟 Making content more engaging
- 📚 Adding examples or case studies

### How to Refine

#### Method 1: From Viewer
1. Load any presentation (yours or AI-generated)
2. Press **`R`** key
3. Enter API key (if not already saved)
4. Write refinement instructions
5. Click "Apply Refinement"

#### Method 2: From Preview
After generating a presentation, click **"Refine with AI"** button

### Writing Effective Refinement Instructions

**✅ Good Refinement Instructions:**

```
Add specific Docker commands and code examples to slides 4 and 8,
showing how to build and run containers.
```

```
Make the tone more conversational and add relatable analogies
to explain complex concepts.
```

```
Include statistics and recent research findings about cloud
adoption in the healthcare industry.
```

```
Simplify slides 5-7 for a non-technical audience, removing
jargon and adding visual examples.
```

```
Add a real-world case study showing how a company successfully
implemented microservices architecture.
```

**❌ Poor Refinement Instructions:**

```
Make it better
```
*Too vague - be specific about what to improve*

```
Fix everything
```
*No clear direction - what needs fixing?*

```
More content
```
*Where? What kind of content?*

### Quick Templates

Click these examples in the interface for instant refinement:

1. **"Add more specific examples and case studies to each slide"**
   - Enriches content with practical examples

2. **"Make the content more technical with code snippets"**
   - Perfect for developer audiences

3. **"Simplify the language for a non-technical audience"**
   - Makes complex topics accessible

4. **"Add statistics, data points, and research findings"**
   - Backs up claims with evidence

5. **"Make the tone more inspiring and motivational"**
   - Great for keynotes and team presentations

### Refinement Options

**Include Speaker Notes**
- ☑️ Check to add or update presenter notes
- Provides context and talking points
- Helps during live presentations

### Refinement Process

1. **Enter Instructions** - Be specific about what to change
2. **Apply Refinement** - Click button and wait 30-60 seconds
3. **Review Changes** - See updated content immediately
4. **Iterate** - Refine again if needed (unlimited refinements!)

### Refinement History

Every refinement is tracked:
- ⏰ **Timestamps** - When each change was made
- 📝 **Instructions** - What you asked for
- 🔄 **Context** - See evolution of your presentation

### Best Practices

#### Be Specific
❌ **Vague**: "Improve slide 3"
✅ **Specific**: "Add code examples to slide 3 showing how to use async/await in JavaScript with error handling"

#### Reference Slide Numbers
❌ **General**: "Add more examples"
✅ **Targeted**: "Add real-world examples to slides 5, 8, and 12"

#### Focus on One Aspect
❌ **Too Much**: "Add examples, change the tone, include data, reorganize everything"
✅ **Focused**: "Add concrete examples with code to slides 4-6"

#### Iterate Multiple Times
✅ First refinement: "Add technical details to slides 3-5"
✅ Second refinement: "Include error handling examples in the code on slide 4"
✅ Third refinement: "Add speaker notes explaining the error handling approach"

### Advanced Workflows

**Tutorial Creation:**
1. Generate initial presentation
2. Refine: "Add step-by-step instructions to each slide"
3. Refine: "Include common errors and solutions"
4. Refine: "Add links to documentation"

**Business Presentation:**
1. Generate with business context
2. Refine: "Add ROI data and cost savings"
3. Refine: "Include competitor comparison"
4. Refine: "Make conclusion more action-oriented"

**Technical Deep Dive:**
1. Generate with technical topics
2. Refine: "Add architecture diagrams (in markdown)"
3. Refine: "Include performance benchmarks"
4. Refine: "Add troubleshooting sections"

### Combining with Manual Edits

You can mix AI refinements with manual edits:

1. Generate presentation with AI
2. Manually fix specific typos or phrases
3. Use AI refinement for larger changes
4. Manually adjust formatting
5. Final AI refinement for polish

**💡 Pro Tip:** Use manual edits for small tweaks, AI refinements for substantial changes!

### Privacy & Security

**Your API Key:**
- Stored only in your browser (if saved)
- Never sent to Markview.app servers
- Only transmitted to OpenAI for API requests

**Your Content:**
- Sent only to OpenAI for processing
- Not stored on Markview.app servers
- Subject to OpenAI's data usage policies

**Best Practices:**
- Don't include confidential information
- Avoid personal data (PII)
- Don't share proprietary business secrets
- Review OpenAI's privacy policy

---

# Tips & Best Practices

## Creating Great Presentations

### Structure Your Content
- Use **three dashes** (`---` without spaces) to separate logical sections
- Keep slides focused on single topics
- Use headers (H1, H2, H3) to create visual hierarchy
- Start with a clear title slide
- End with a strong conclusion or call-to-action

### Optimize for Reading
- Break long content across multiple slides (each `---` creates a new slide)
- Use bullet points for key information
- Include code examples in fenced blocks with language tags
- Keep paragraphs short and scannable
- Use **bold** and *italic* for emphasis

### Image Management
- Keep images in the same folder as markdown for easy loading
- Use descriptive filenames (e.g., `architecture-diagram.png`)
- Optimize image sizes for faster loading (< 2MB recommended)
- Consider data URIs for critical images in PDFs
- Test external images for CORS compatibility

### Navigation Flow
- Test your presentation flow before presenting
- Use grid view (`Esc`) to review overall structure
- Consider your audience's reading pace
- Practice keyboard navigation
- Set appropriate margins for your content type

### Code Presentation
- Use syntax highlighting with language tags
- Keep code examples concise and focused
- Toggle code wrapping (`W`) based on line length
- Add comments to explain complex logic
- Test code visibility in different themes

## AI Creation Best Practices

### Topic Definition
**Do:**
- ✅ Provide detailed, specific topics
- ✅ Include context about your goals
- ✅ Mention target audience expertise level
- ✅ Specify key concepts to cover

**Don't:**
- ❌ Use single-word topics
- ❌ Be too vague or general
- ❌ Forget to mention audience
- ❌ Skip key points configuration

### Key Points Strategy
- Add 3-7 key points for focused presentations
- Each point should be specific and actionable
- Think of them as your slide outline
- More details = better AI understanding
- Use questions or statements

### Examples and Speaker Notes
- Enable examples for teaching presentations
- Include speaker notes for live presenting
- Adds ~30% to generation time but worth it
- Makes presentations more professional
- Helps with presentation delivery

### Tone Selection
- **Professional**: Business meetings, client presentations
- **Casual**: Team meetings, internal docs
- **Academic**: Technical papers, research presentations
- **Creative**: Marketing, brainstorming, innovation

## PDF Export Best Practices

### Configuration Selection

**For Slide Decks:**
```
✓ Landscape orientation
✓ New page per slide layout
✓ Include TOC if 10+ slides
✓ Test with Preview in Viewer first
```

**For Documents:**
```
✓ Portrait orientation
✓ Continuous layout option
✓ Include TOC for easy navigation
✓ Optimize for print if needed
```

### Image Optimization
- Test image loading before PDF generation
- Use embedded (data URI) images when possible
- External images need CORS headers
- Keep total PDF size under 50MB
- Compress large images before embedding

### Performance
- Large presentations take longer (30-60 seconds)
- Close unnecessary browser tabs
- Test with smaller slide count first
- Be patient during generation
- Don't refresh browser during export

## Refinement Strategies

### Iterative Improvement
1. **First refinement**: General improvements (tone, style)
2. **Second refinement**: Specific content (examples, data)
3. **Third refinement**: Polish and details (formatting, notes)

### Specific Instructions
Always include:
- **What** to change (content, tone, structure)
- **Where** to change it (slide numbers)
- **How** to change it (add, remove, simplify, expand)

### Cost-Effective Refinement
- Make multiple small refinements vs one large request
- Be specific to avoid regeneration
- Test on a few slides first
- Combine similar changes in one request
- Use manual edits for tiny tweaks

## Keyboard Efficiency

### Master These First
- `←` `→` Navigation (most used)
- `Esc` Grid view (second most used)
- `P` PDF export (frequent)
- `T` Theme toggle (preference)

### Power User Shortcuts
- `Home` / `End` Quick navigation
- `F` Fullscreen for presenting
- `R` Quick refinement access
- `M` Adjust margins on the fly
- `Ctrl+C` Quick reset

### Presentation Mode Tips
- Enter fullscreen (`F`) before presenting
- Have grid view (`Esc`) ready for questions
- Know your slide numbers for navigation
- Practice scrolling (`↑` `↓`) for long slides
- Test theme (`T`) in presentation room

---

# Troubleshooting

## Common Issues

### Content Loading Issues

**"No markdown files found"**
- Ensure files have `.md` or `.markdown` extensions
- Check that ZIP archives contain markdown files
- Verify folder contains markdown content
- Try extracting ZIP manually and dragging folder

**Images not displaying**
- Ensure images are in the same folder/ZIP as markdown
- Check image file extensions are supported (.png, .jpg, .gif, .svg, .webp)
- Verify relative paths in markdown are correct
- Try using absolute paths or data URIs

**CORS errors when loading URLs**
- Target server must allow cross-origin requests
- Try downloading the file and using drag & drop instead
- Ensure the URL points directly to markdown content
- Check that URL uses HTTPS (not HTTP)

**Navigation not working**
- Click anywhere on the page to ensure focus
- Check browser console for JavaScript errors
- Refresh the page and try again
- Try different browser if issue persists

## AI Features Troubleshooting

### API Key Issues

**"Invalid API Key" Error**
- Verify you copied the entire key (starts with `sk-`)
- Check for extra spaces before/after the key
- Ensure key hasn't been revoked in OpenAI dashboard
- Generate a new key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

**Key not saving**
- Check browser localStorage is enabled
- Try incognito/private mode to test
- Clear browser cache and cookies
- Ensure you clicked the "Save" button

### Generation Issues

**"Insufficient Quota" Error**
- Check usage at [OpenAI Platform](https://platform.openai.com/usage)
- Add payment method if on free tier
- Verify your billing status
- Wait if you've hit rate limits

**"Request Timeout" Error**
- Check your internet connection
- Try reducing the number of slides
- Simplify your topic and key points
- Try again in a few minutes
- Consider using fewer options (no examples/notes)

**Generation produces poor results**
- Be more specific in your topic description
- Add more detailed key points
- Use the Refine feature to improve output
- Try different tone settings
- Break complex topics into smaller presentations

**Generation stops or hangs**
- Don't refresh the browser during generation
- Check browser console for errors
- Verify internet connection is stable
- Try with fewer slides first
- Close other browser tabs to free memory

### Refinement Issues

**Refinement doesn't change content**
- Be more specific in your instructions
- Reference specific slide numbers
- Try asking for one thing at a time
- Check that you clicked "Apply Refinement"
- Verify API key is still valid

**Refinement makes unwanted changes**
- Be more specific about what NOT to change
- Reference exact slide numbers
- Use smaller, incremental refinements
- Try manual editing for precise changes
- Check refinement history to track changes

## PDF Export Troubleshooting

### Generation Issues

**PDF generation fails**
- Check browser console for errors
- Try with fewer slides first
- Reduce image sizes or count
- Ensure browser has enough memory
- Close unnecessary browser tabs

**Images don't appear in PDF**
- Verify external images have CORS headers
- Try using data URI (embedded) images
- Check that image URLs are accessible
- Test images load in browser first
- Reduce image resolution if too large

**PDF is very slow to generate**
- Reduce number of high-resolution images
- Use smaller image file sizes
- Consider splitting into multiple PDFs
- Close unnecessary applications
- Try with continuous layout instead of new page per slide

**Page breaks not working correctly**
- Ensure `---` is on its own line
- Check for spaces before/after `---`
- Verify markdown syntax is correct
- Try new page per slide layout
- Check for table separators vs page separators

### Display Issues

**Text is cut off in PDF**
- Try portrait orientation for wide content
- Use continuous layout mode
- Reduce font sizes in markdown
- Break long lines in code blocks
- Check margin settings

**Code blocks unreadable**
- Toggle code wrapping before PDF export
- Reduce code block content
- Use landscape orientation
- Test with different themes
- Consider font size adjustments

**Table formatting broken**
- Simplify table structure
- Reduce column count
- Try landscape orientation
- Use continuous layout
- Check table markdown syntax

## Browser-Specific Issues

### Chrome/Edge
- Usually works best
- Clear cache if issues persist
- Check for browser updates
- Disable extensions if problems occur

### Firefox
- May have CORS limitations
- Try enabling all cookies
- Clear site data if needed
- Update to latest version

### Safari
- May have localStorage limits
- Check privacy settings
- Allow cookies and site data
- Try desktop Safari vs mobile

### Mobile Browsers
- Use touch toolbar for navigation
- Some features may be limited
- Try landscape orientation
- Consider desktop browser for PDF/AI

## Performance Issues

### App is slow or unresponsive
- Close unused browser tabs
- Clear browser cache
- Reduce presentation size
- Restart browser
- Check system memory usage

### High memory usage
- Large presentations use more memory
- Optimize image sizes
- Close other applications
- Consider splitting content
- Reload page periodically

## Getting Help

### Self-Help Resources
1. Check browser console (`F12`) for errors
2. Try incognito/private mode to rule out extensions
3. Test with different browser
4. Review this guide's relevant sections
5. Check OpenAI status page for API issues

### Error Information to Collect
- Exact error message
- Browser and version
- Steps to reproduce
- Console errors (F12 → Console tab)
- Network errors (F12 → Network tab)

### Useful Links
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [OpenAI Status Page](https://status.openai.com/)
- [Markview.app Website](https://markview.app)
- [Nouvelles Solutions](https://n-so.com)

**💡 Pro Tip:** Most issues can be resolved by refreshing the page or trying incognito mode!

---

# Thank You!

**Markview.app - Simple, Secure, Powerful... and Now with AI! 🚀**

## 🎯 Perfect For:

**With Your Own Markdown:**
- 📊 Technical presentations
- 📚 Documentation reviews  
- 🎓 Educational content
- 📋 Meeting handouts
- 📝 Personal notes

**Create with AI:**
- 🤖 Quick presentation generation
- ✏️ Content refinement and improvement
- 🎨 Professional slide creation
- 💡 Brainstorming and ideation
- 🔄 Content transformation

## 🔑 Essential Keyboard Shortcuts

**Navigation:**
- `←` `→` `Space` - Navigate between slides
- `Home` / `End` - Jump to first/last slide
- `Esc` - Open grid view (see all slides)

**Actions:**
- `P` - Generate PDF export
- `R` - Refine with AI
- `F` - Toggle fullscreen
- `H` - Open help docs
- `Ctrl+C` - Reset application

**Customization:**
- `T` - Toggle theme (Dark → Light → Blue)
- `W` - Toggle code wrapping
- `M` - Cycle content margins

**Scrolling:**
- `↑` `↓` - Scroll content
- `Page Up` / `Page Down` - Scroll faster

## 🚀 Quick Start Paths

**Path 1: Traditional Workflow**
1. Drag & drop your markdown file
2. Navigate with arrow keys
3. Press `P` to export to PDF
4. Share with the world! 🌎

**Path 2: AI-Powered Workflow**
1. Click "Create with AI" button
2. Enter your OpenAI API key
3. Describe your topic and audience
4. Generate, refine, and download! ✨

**Path 3: Hybrid Workflow**
1. Drag & drop your existing markdown
2. Press `R` to refine with AI
3. Make manual tweaks as needed
4. Export to PDF for sharing

## 💡 Pro Tips

**For Best Results:**
- Use specific topics when creating with AI
- Reference slide numbers in refinement instructions
- Test PDF export with landscape orientation first
- Save frequently when editing
- Use keyboard shortcuts for faster navigation

**Cost-Effective AI Usage:**
- Start with 5-10 slides for testing
- Use specific key points for better first results
- Refine iteratively rather than massive changes
- Typical cost: ~$0.02 per 10-slide presentation

**Professional Presentations:**
- Include speaker notes for context
- Use consistent heading levels
- Test page breaks in PDF preview
- Optimize images before embedding
- Include a table of contents for 10+ slides

## 🔒 Privacy First

**Your Data Stays Private:**
- ✅ 100% client-side processing (except AI calls)
- ✅ No server uploads of your content
- ✅ API keys stored only in your browser
- ✅ Works completely offline (without AI features)
- ✅ No tracking or analytics

**When Using AI:**
- Content sent only to OpenAI for processing
- API key never shared with Markview.app servers
- Direct connection between you and OpenAI
- Review OpenAI's privacy policy for details

## 📚 Learn More

**Documentation:**
- Press `H` while viewing any presentation for help
- Visit [markview.app](https://markview.app) for updates
- Check out example presentations in the welcome screen

**AI Creator Guide:**
- Comprehensive tutorial available in the app
- Step-by-step screenshots and examples
- Click "Create with AI" to get started

**Community:**
- Built by [Nouvelles Solutions, Inc.](https://n-so.com)
- Open to feedback and suggestions
- Constantly improving and adding features

---

**Ready to create your next presentation?**  

🖱️ **Drag and drop** your markdown files to get started  
✨ **Or click "Create with AI"** to generate from scratch  
📄 **Press `P`** anytime to export to PDF  
🔄 **Press `R`** to refine any presentation with AI  

**The future of presentations is here. Simple. Powerful. Yours.** 🎉