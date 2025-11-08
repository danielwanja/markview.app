# Image Support in SlideGen

## Overview

SlideGen supports flexible image references in generated presentations using standard markdown syntax. The AI can include images from both external URLs and local file paths.

## Image Formats Supported

### External URLs

Images can be referenced from any publicly accessible URL:

```markdown
![Company logo](https://example.com/logo.png)
![Product screenshot](https://cdn.company.com/products/screenshot.jpg)
![Chart visualization](https://api.charts.com/render/sales-2024.png)
```

**Use cases for URLs:**
- Stock photos from CDN services
- Charts from visualization APIs
- Company assets hosted online
- Public domain images
- Screenshots from web services

### Local File Paths

Images can also be referenced as local files:

```markdown
![Architecture diagram](./images/architecture.svg)
![Team photo](team_2024.jpg)
![Process flowchart](workflow.png)
```

**Use cases for local files:**
- Custom diagrams created specifically for the presentation
- Original photography
- Proprietary graphics
- Offline presentations
- Version-controlled assets

## Mixed Usage

Both formats can be used in the same presentation:

```markdown
# Product Overview

![Product hero image](https://cdn.company.com/hero.jpg)

Our revolutionary product features...

---

# Architecture

![System architecture diagram](architecture_v2.svg)

The architecture consists of three main components...

---

# Market Data

![Market trends](https://api.marketdata.com/trends/2024.png)

Current market analysis shows...
```

## AI Behavior

When generating presentations, the AI will:

1. **Include images naturally** when they enhance the content
2. **Use descriptive alt text** for accessibility
3. **Choose appropriate sources** based on context
4. **Balance text and images** for optimal presentation flow

## Image Alt Text

All images include descriptive alt text for accessibility:

```markdown
✅ Good: ![Bar chart showing 40% revenue growth over 4 quarters](revenue.png)
❌ Poor: ![Chart](revenue.png)
```

The AI generates meaningful alt text that describes:
- What the image shows
- Key data or insights
- Visual elements depicted

## Examples by Use Case

### Business Presentations

```markdown
![Quarterly results dashboard](https://analytics.company.com/q4-2024.png)
![Company growth timeline](growth_timeline.svg)
![Team structure org chart](org_chart_2024.png)
```

### Technical Presentations

```markdown
![System architecture diagram](https://docs.product.com/architecture.png)
![API flow diagram](api_workflow.svg)
![Performance benchmark chart](benchmarks.png)
```

### Educational Content

```markdown
![Historical timeline visualization](https://education.org/timelines/wwii.png)
![Scientific process diagram](photosynthesis.svg)
![Geographic map](world_population_2024.png)
```

### Marketing Materials

```markdown
![Product hero shot](https://cdn.company.com/products/hero-v3.jpg)
![Feature comparison table](feature_matrix.png)
![Customer testimonial photo](https://assets.site.com/testimonials/customer1.jpg)
```

## Best Practices

### For External URLs

1. **Use HTTPS** when possible for security
2. **Reliable hosting** - ensure URLs remain accessible
3. **Appropriate sizing** - avoid massive image files
4. **CDN services** - use CDNs for better performance
5. **Copyright compliance** - only use images you have rights to

### For Local Files

1. **Relative paths** - use relative paths for portability
2. **Organized structure** - keep images in dedicated folders
3. **Descriptive names** - use clear, meaningful filenames
4. **Appropriate formats** - SVG for diagrams, JPG for photos, PNG for screenshots
5. **Version control** - commit images with presentation content

### General Guidelines

1. **Alt text always** - include descriptive alt text
2. **Consistent style** - maintain visual consistency
3. **Appropriate frequency** - don't overload with images
4. **Load times** - consider file sizes and loading speed
5. **Accessibility** - ensure content works without images too

## Rendering

When viewing presentations:

- **External URLs** require internet connection to load
- **Local files** must be in accessible file paths
- **Browser security** may block some external resources
- **Markdown renderers** handle standard `![](...)` syntax

## Export Considerations

When exporting presentations:

### To PDF
- External URLs are embedded if accessible at export time
- Local files are embedded from filesystem
- Images become part of the PDF

### To Markdown
- Image references remain as markdown
- No automatic downloading of external images
- Local paths preserved

### To HTML
- External URLs load dynamically
- Local files need to be in relative paths
- Both types work in browsers

## Privacy & Security

### External URLs
- ⚠️ May track image loads
- ⚠️ Require internet connection
- ⚠️ Subject to external service availability
- ✅ No local storage needed

### Local Files
- ✅ Complete privacy - no external requests
- ✅ Work offline
- ✅ Full control over assets
- ⚠️ Must manage file storage

## Troubleshooting

### Images Not Loading

**External URLs:**
- Check internet connection
- Verify URL is accessible
- Check CORS policies
- Ensure HTTPS if required

**Local Files:**
- Verify file exists at path
- Check file permissions
- Use correct relative path
- Ensure proper file extension

### Broken Image Links

```markdown
# If you see broken images:

1. Check the image URL/path is correct
2. Verify image file exists
3. Test URL in browser
4. Check file permissions
5. Update markdown reference if needed
```

## Advanced Usage

### Dynamic Images

Some services provide dynamic image generation:

```markdown
![Live chart](https://charts.example.com/api/render?type=bar&data=sales)
![QR code](https://api.qrserver.com/v1/create-qr-code/?data=https://example.com)
![Avatar](https://ui-avatars.com/api/?name=John+Doe)
```

### Image Parameters

Some URLs support parameters:

```markdown
![Thumbnail](https://images.example.com/photo.jpg?width=300&height=200)
![Optimized](https://cdn.example.com/image.png?quality=80&format=webp)
```

### Embedded Data URLs

While not recommended for large images, data URLs work:

```markdown
![Small icon](data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAiIGhlaWdodD0iMTAiPjxyZWN0IHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0icmVkIi8+PC9zdmc+)
```

## Markdown Compatibility

SlideGen's image syntax works with:

- ✅ **Marp** - Markdown presentation slides
- ✅ **reveal.js** - HTML presentation framework
- ✅ **Slidev** - Developer slides
- ✅ **Pandoc** - Document converter
- ✅ **GitHub Markdown** - Repository documentation
- ✅ **VS Code** - Markdown preview
- ✅ **Obsidian** - Note-taking app
- ✅ **Notion** - Workspace tool (with import)

All standard markdown processors support this syntax.

## Examples in Context

### Complete Slide Example

```markdown
# Q4 Performance Review

![Revenue dashboard showing 45% growth](https://analytics.company.com/q4-dashboard.png)

## Key Metrics

- Revenue: $4.2M (+45% YoY)
- Customers: 1,200 (+30% YoY)
- Satisfaction: 94% (+5% QoQ)

![Customer satisfaction trend line](customer_satisfaction_trend.svg)

**Speaker Notes:**
Walk through the dashboard metrics, highlighting the strong revenue growth.
Reference the satisfaction trend showing consistent improvement over the year.

---
```

## Summary

✅ **Flexible** - Use external URLs or local files
✅ **Standard** - Regular markdown image syntax
✅ **Accessible** - Descriptive alt text always included
✅ **Compatible** - Works with all markdown tools
✅ **Practical** - Choose best option for your use case

The AI will naturally include appropriate image references when generating presentations, and you can refine them during the refinement phase.

---

**Questions?** Check the main [README.md](./README.md) for more information.
