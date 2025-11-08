# Image Handling in SlideGen

## Overview

SlideGen generates markdown presentations that may include image references. This document explains how images are handled and the best practices for using them.

## Image Reference Format

### ✅ Correct Format: Local File References

When the AI generates presentations with images, it uses **local file references** in markdown format:

```markdown
![Descriptive alt text](filename.extension)
```

### Examples of Correct Usage

```markdown
![Sales growth chart showing Q1-Q4 data](sales_chart.png)
![User interface mockup for login screen](ui_mockup.jpeg)
![System architecture diagram](architecture.svg)
![Product photo](product_photo.jpg)
![Performance metrics](metrics_graph.webp)
```

### ❌ Incorrect Format: URLs (Not Used)

SlideGen **does not** use web URLs for images:

```markdown
❌ ![Image](https://example.com/image.png)
❌ ![Photo](http://website.com/photo.jpg)
❌ ![Diagram](https://cdn.example.com/diagram.svg)
```

## Why Local File References?

### Privacy & Security
- **No external dependencies**: Images don't rely on external servers
- **No tracking**: No third-party image hosts that could track views
- **Offline capable**: Presentations work without internet (if images are local)
- **Data control**: You control where images are stored

### Professional Standards
- **Standard markdown**: Compatible with all markdown processors
- **Portable**: Easy to include actual images in the same directory
- **Version control friendly**: Git and other VCS handle local files well
- **Documentation standard**: Follows technical documentation best practices

### Flexibility
- **Your choice of images**: You select and provide the actual images
- **Custom branding**: Use your own branded images
- **Quality control**: You ensure image quality and relevance
- **Copyright compliance**: You manage image licensing

## How It Works

### 1. AI Generation

When you generate a presentation, the AI creates markdown with local file references:

```markdown
# Market Analysis

![Market share comparison chart](market_share.png)

Our analysis shows significant growth in Q3...

**Speaker Notes:**
Reference the chart showing our 15% market share increase.

---
```

### 2. Adding Actual Images

After generating the presentation, you can:

1. **Create a presentation folder**
   ```
   my-presentation/
   ├── slides.md
   ├── market_share.png
   ├── growth_chart.png
   └── product_demo.jpg
   ```

2. **Add your own images**
   - Use the exact filenames from the markdown
   - Support formats: PNG, JPEG, SVG, GIF, WebP, BMP
   - Place images in the same directory as the markdown file

3. **Export and present**
   - Use markdown presentation tools (Marp, reveal.js, etc.)
   - Convert to PDF with images embedded
   - Share folder with all assets included

## Supported Image Formats

SlideGen references commonly supported image formats:

| Format | Extension | Best For |
|--------|-----------|----------|
| PNG | `.png` | Screenshots, diagrams, logos |
| JPEG | `.jpeg`, `.jpg` | Photos, complex images |
| SVG | `.svg` | Vector graphics, diagrams |
| GIF | `.gif` | Simple animations |
| WebP | `.webp` | Modern web images |
| BMP | `.bmp` | Uncompressed images |

## Alt Text Guidelines

The AI generates descriptive alt text for accessibility:

### ✅ Good Alt Text
```markdown
![Bar chart showing quarterly revenue growth from $1M to $4M](revenue_chart.png)
![Screenshot of mobile app login screen with email and password fields](login_ui.png)
![Flowchart depicting user authentication process with OAuth](auth_flow.svg)
```

### ❌ Poor Alt Text
```markdown
![Image](chart.png)
![Picture](photo.jpg)
![Diagram](diagram.svg)
```

## Filename Conventions

The AI uses clear, descriptive filenames:

### ✅ Good Filenames
- `sales_q4_2024.png`
- `user_interface_mockup.jpeg`
- `system_architecture.svg`
- `product_features_comparison.png`
- `customer_journey_map.jpg`

### ❌ Poor Filenames
- `image1.png`
- `pic.jpg`
- `untitled.png`
- `screenshot_2024.png`
- `IMG_0001.jpeg`

## Using Generated Presentations

### Option 1: Add Images Manually

1. Generate presentation with SlideGen
2. Note the image filenames in the markdown
3. Create or find suitable images
4. Rename images to match the filenames
5. Place in same directory as markdown file

### Option 2: Replace References

1. Generate presentation
2. Replace image references with your own filenames:
   ```markdown
   Before: ![Chart](sales_data.png)
   After:  ![Chart](my_actual_chart.png)
   ```

### Option 3: Use Placeholder Images

1. Keep the generated references
2. Create simple placeholder images with the referenced names
3. Replace with final images later

### Option 4: Remove Images

1. Generate presentation
2. Remove image references if not needed
3. Use text-only slides

## Markdown Presentation Tools

SlideGen's markdown format works with popular presentation tools:

### Marp
```bash
npm install -g @marp-team/marp-cli
marp slides.md --pdf
```

### reveal.js
```html
<section data-markdown="slides.md"></section>
```

### Slidev
```bash
npm init slidev@latest
```

### Pandoc
```bash
pandoc slides.md -o presentation.pdf
```

All these tools support local image references.

## Example Workflow

### Complete Example

**1. Generate Presentation**
```markdown
# Product Launch

![New product design](product_v2.png)

Introducing our revolutionary new design...

---

# Key Features

![Feature comparison table](features.png)

- Advanced AI integration
- Cloud-native architecture
- Real-time collaboration

---
```

**2. Prepare Assets**
```
launch-presentation/
├── slides.md          # Generated markdown
├── product_v2.png     # Your actual product image
└── features.png       # Your comparison table
```

**3. Convert to Presentation**
```bash
cd launch-presentation
marp slides.md --pdf --allow-local-files
```

**4. Result**
- `slides.pdf` with embedded images
- Professional presentation ready to share
- All assets bundled together

## Best Practices

### For Generating Content

1. **Request specific image types**
   ```
   "Create a presentation with charts for data slides"
   ```

2. **Specify image placement**
   ```
   "Add a diagram on the architecture slide"
   ```

3. **Indicate image subjects**
   ```
   "Include mockups for each feature"
   ```

### For Managing Images

1. **Organize by presentation**
   - Keep each presentation in its own folder
   - Include all assets in the same location
   - Use clear folder names

2. **Use consistent naming**
   - Match the AI-generated names or update markdown
   - Use descriptive, lowercase names
   - Separate words with underscores or hyphens

3. **Optimize file sizes**
   - Compress images appropriately
   - Use appropriate formats (SVG for diagrams, JPEG for photos)
   - Keep total presentation size reasonable

4. **Version control**
   - Commit markdown and images together
   - Use `.gitignore` for generated PDFs if desired
   - Tag presentation versions

## Troubleshooting

### Images Not Showing

**Problem**: Images don't appear in presentation

**Solutions**:
1. Check filename matches exactly (case-sensitive)
2. Verify image is in same directory as markdown
3. Use relative paths: `./images/chart.png` if in subfolder
4. Check image file isn't corrupted
5. Ensure presentation tool supports format

### Wrong Image Displayed

**Problem**: Different image appears than expected

**Solutions**:
1. Check for duplicate filenames
2. Verify you're using correct markdown file
3. Clear presentation tool cache
4. Use unique filenames

### Large File Sizes

**Problem**: Presentation folder is too large

**Solutions**:
1. Compress images (use tools like TinyPNG, ImageOptim)
2. Convert photos to JPEG with appropriate quality
3. Use SVG for diagrams instead of PNG
4. Remove unused images

## Future Enhancements

Potential features for image handling:

- **Image generation integration**: Generate images with DALL-E/Midjourney
- **Stock photo suggestions**: Recommend relevant stock photos
- **Image placeholder generation**: Auto-create placeholder images
- **Image optimization**: Automatic compression and format conversion
- **Asset management**: Built-in image library
- **Cloud storage**: Optional image hosting

## Related Documentation

- [README.md](./README.md) - General usage guide
- [PRIVACY.md](./PRIVACY.md) - Privacy and security details
- [Markdown Guide](https://www.markdownguide.org/) - Markdown syntax

## Feedback

Have suggestions for improving image handling? Open an issue or submit a pull request!

---

**Summary**: SlideGen uses local file references for images, giving you complete control over image assets while maintaining markdown portability and privacy.
