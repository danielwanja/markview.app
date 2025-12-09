# AI Creator User Guide

## Table of Contents

1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
3. [Create with AI](#create-with-ai)
4. [Refine with AI](#refine-with-ai)
5. [Advanced Features](#advanced-features)
6. [Keyboard Shortcuts](#keyboard-shortcuts)
7. [Privacy & Security](#privacy--security)
8. [Troubleshooting](#troubleshooting)

---

## Introduction

The **AI Creator** feature in Markview.app allows you to generate professional markdown presentations using OpenAI's powerful language models. Whether you're creating a new presentation from scratch or refining an existing one, the AI Creator provides an intuitive interface to help you create compelling content quickly.

### Key Features

- **Create from Scratch**: Generate complete presentations with just a topic and a few key points
- **Refine Existing Content**: Improve and modify your presentations with natural language instructions
- **Customizable Output**: Control tone, length, examples, and speaker notes
- **Live Preview**: See your generated content rendered in real-time
- **Download & Share**: Export your presentations as markdown files

---

## Getting Started

### Accessing AI Creator

There are two ways to access the AI Creator:

1. **From Welcome Screen**: Click the **"Create with AI"** button in the top-right corner

![Welcome Screen](01-welcome-screen.png)

2. **With Existing Content**: Press **`R`** key while viewing a presentation to refine it with AI

### System Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- OpenAI API key (see next section)
- Internet connection

---

## OpenAI API Key Setup

### What You Need

To use the AI Creator, you need an **OpenAI API key**. This is different from a ChatGPT subscription and requires separate setup.

![API Configuration Screen](02-api-configuration-empty.png)

### Step-by-Step: Getting Your API Key

#### 1. Sign in to Your OpenAI Account

- If you already use **ChatGPT**, go to [chatgpt.com](https://chatgpt.com) and sign in with your existing account
- If not, create a new account using an email address or Google/Microsoft login

#### 2. Access the API Dashboard

Once signed in, visit the API keys page:
👉 [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)

#### 3. Create a New API Key

- Click **"+ Create new secret key"**
- Give it a descriptive name (optional): e.g., "Markview.app Presentations"
- **Copy the key immediately** — you won't be able to see it again for security reasons
- The key looks like: `sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

#### 4. Enter the Key in Markview.app

Paste your API key into the **"OPENAI API KEY"** field in the application.

### Saving Your API Key

You have two options:

1. **Temporary** (Default): Key is stored in memory and cleared when you close/refresh
2. **Persistent**: Click the **"Save"** button to store it in your browser's local storage

⚠️ **Security Note**: Saved keys remain on your device only, but anyone with physical access to your computer could potentially retrieve them. Only use this option on trusted, personal devices.

![API Key Saved](03-api-key-saved.png)

### Important Notes

- **Billing**: New users may receive free trial credits. Otherwise, you'll need to add a payment method
- **ChatGPT Plus ≠ API Access**: A ChatGPT Plus subscription does not include API usage — they're billed separately
- **Your Key, Your Control**: Your API key connects directly to OpenAI. Markview.app never stores or transmits your key to any other server

---

## Create with AI

The Create with AI workflow consists of three main steps:

### Step 1: Configure Your Presentation

![Generate Presentation Form](04-generate-form-empty.png)

#### Required Fields

**Topic / Title** (Required)
- Enter the main subject of your presentation
- Can be a single phrase or multiple paragraphs
- Example: `Introduction to Cloud Computing`

**Target Audience** (Required)
- Specify who will be viewing this presentation
- Helps AI adjust complexity and terminology
- Example: `Technology managers and IT professionals`

#### Optional Configuration

**Number of Slides**
- Default: 10 slides
- Range: 3-50 slides
- Adjust based on your presentation needs

**Tone**
- **Professional**: Formal, business-appropriate language
- **Casual**: Friendly, conversational style
- **Academic**: Technical, research-oriented
- **Creative**: Engaging, innovative approach

**Key Points to Cover**
- Add specific topics or sections you want included
- Click **"+ Add Key Point"** to add more fields
- Each key point guides the AI on content structure
- Example: "What is cloud computing and its benefits"

![Generate with Data](05-generate-form-filled.png)

**Additional Options**

☑️ **Include examples and case studies**
- Adds real-world examples to illustrate concepts
- Recommended for educational or training presentations

☑️ **Include speaker notes**
- Generates detailed notes for each slide
- Helps presenters with talking points and context

### Step 2: Generate Your Presentation

Once you've filled in the required fields:

1. Click **"Generate Presentation"**
2. Watch the progress indicator as AI creates your slides
3. Generation typically takes 30-60 seconds depending on complexity

**Progress Messages**:
- "Generating your presentation with OpenAI..."
- "Generating... (X slides created)"

![Generation in Progress](06-generation-in-progress.png)

**Example**: Here's a real example generating a presentation about "Introduction to Docker and Containerization" for software developers. The AI creates comprehensive slides with speaker notes in about 30-60 seconds.

### Step 3: Preview & Edit

After generation, you'll see the **Preview** screen with:

#### Features

**Markdown Editor**
- Full-featured text editor showing generated markdown
- Make direct edits to the content
- Changes are reflected immediately

![Preview Generated Content](07-preview-generated-content.png)

The preview screen shows your complete generated presentation in markdown format. You can scroll through and review all the content before proceeding.

**Action Buttons**

- **Refine with AI**: Make improvements using AI (see next section)
- **Download MD**: Save the presentation as a markdown file
- **Preview in Viewer**: View the presentation in full-screen mode

**Editing Content**

You can click directly in the markdown editor to make manual changes:

![Editing Content](08-editing-content.png)

**Refinement History**
- Shows all refinements made to the presentation
- Includes timestamps for each modification
- Helps track changes over time

---

## Refine with AI

The Refine feature lets you improve existing presentations using natural language instructions.

### When to Use Refine

- You want to adjust the tone or style
- Need to add more technical details
- Want to simplify complex concepts
- Need to add statistics or data
- Want to focus on specific slides
- Need to reorganize content

### How to Refine

#### From Preview Screen

Click the **"Refine with AI"** button after generating a presentation

#### From Viewer Mode

Press **`R`** key while viewing any presentation to open refinement mode

### Refinement Interface

![Refine Screen Empty](09-refine-screen-empty.png)

**Refinement Instructions** (Required)
- Describe what you want to change
- Be specific about slides or sections
- Natural language is fine

**Example Refinements**:

```
Add more technical details to slides 3-5
```

```
Make the tone more conversational
```

```
Include statistics and data points
```

```
Simplify the conclusion
```

**Quick Templates**

The interface provides clickable example refinements:
- "Add more specific examples and case studies to each slide"
- "Make the content more technical with code snippets"
- "Simplify the language for a non-technical audience"
- "Add statistics, data points, and research findings"
- "Make the tone more inspiring and motivational"

**Options**

☑️ **Include speaker notes**
- Updates or adds speaker notes during refinement

### Applying Refinements

1. Enter your refinement instructions
2. Optionally check "Include speaker notes"
3. Click **"Apply Refinement"**
4. Wait for AI to process (30-60 seconds)
5. Review the updated presentation

![Refinement Instructions Filled](10-refine-instructions-filled.png)

**Example**: Here we're refining the Docker presentation by asking to "Add specific Docker commands and code examples to slides 4 and 8, showing how to build and run containers."

![Refinement in Progress](11-refinement-in-progress.png)

The AI processes your refinement request and updates the slides accordingly.

![Refined Content with History](12-refined-content-with-history.png)

After refinement, you can see the updated content and the refinement history at the bottom showing what changes were made and when.

### Refinement History

Each refinement is tracked:
- Previous instructions are saved
- Timestamps show when changes were made
- Helps you understand the evolution of your presentation
- Can reference previous refinements for context

### Best Practices

**Be Specific**
- ❌ "Make it better"
- ✅ "Add code examples to slides 4-6 and include error handling best practices"

**Focus on One Thing**
- Refine one aspect at a time
- Multiple small refinements work better than one large request

**Use Slide Numbers**
- Reference specific slides when possible
- Example: "Expand slide 3 with more technical details"

**Iterate**
- Don't expect perfection on first try
- Refine multiple times to get exactly what you want

---

## Viewing Your Presentation

After generating and refining your presentation, click **"Preview in Viewer"** to see your slides in full presentation mode.

### Slide 1: Title Slide

![Viewer Slide 1](13-viewer-slide-1.png)

The viewer displays your presentation in a clean, professional format perfect for presenting.

### Slide 2: Content with Speaker Notes

![Viewer Slide 2 with Speaker Notes](14-viewer-slide-2-with-speaker-notes.png)

Speaker notes appear below each slide to help you during presentations.

### Refined Slides with Code Examples

![Viewer Slide with Docker Commands](15-viewer-slide-5-with-docker-commands.png)

After refinement, slides include the requested Docker commands and code examples, making the presentation more practical and actionable.

### Navigation

- Press **Arrow Keys** or **Space** to navigate between slides
- Press **Esc** to see grid view of all slides
- Press **R** to refine the current presentation
- Press **F** for fullscreen mode

---

## Advanced Features

### Model Selection

By default, Markview.app uses **GPT-4o** for generation. When enabled, you can:
- At the moment the only model avaiable is GPT-4o.
- Future functionality:
  - See available models for your API key
  - Select from GPT-4o, GPT-4o-mini, or other available models
  - Automatically detects GPT-5 when available

### Direct Editing

**In Preview Mode**:
- Click anywhere in the markdown editor
- Type directly to modify content
- No need to use AI for simple changes
- Combine manual edits with AI refinements

### Combining Features

**Workflow Example**:
1. Generate initial presentation with AI
2. Manually edit problematic sections
3. Use Refine to improve specific slides
4. Download final version
5. Load in viewer and press `R` to refine further

### Managing API Keys

**Clearing Stored Keys**
- Click **"Clear"** button next to the API key field
- Removes key from browser's local storage
- Useful when switching accounts

**Using Different Keys**
- Enter a different API key at any time
- Useful for different organizations or accounts

---

## Keyboard Shortcuts

### Global Shortcuts (Throughout App)

| Key | Action |
|-----|--------|
| `R` | Open Refine with AI (when viewing a presentation) |
| `Esc` | Close AI Creator / Return to previous screen |
| `Ctrl+C` | Reset application |

### Navigation Shortcuts (In Viewer)

| Key | Action |
|-----|--------|
| `←` `→` `Space` | Navigate between slides |
| `Home` | Jump to first slide |
| `End` | Jump to last slide |
| `Esc` | Open grid view |
| `↑` `↓` | Scroll content |
| `PgUp` `PgDn` | Scroll faster |
| `T` | Toggle theme |
| `W` | Toggle code wrap |
| `M` | Cycle margins |
| `F` | Fullscreen mode |
| `H` | Help documentation |

---

## Privacy & Security

### Your Data

**API Key Storage**
- Stored only in your browser (if you choose to save it)
- Never sent to Markview.app servers
- Only transmitted to OpenAI for API requests

**Presentation Content**
- Stored locally in your browser
- Not uploaded to Markview.app servers
- Transmitted only to OpenAI for generation/refinement

**Network Traffic**
- Direct connection to OpenAI's API
- HTTPS encryption for all API calls
- No intermediary servers

### OpenAI Data Usage

According to OpenAI's policies:
- API requests may be logged for abuse prevention
- Content is not used to train models (for API usage)
- Review OpenAI's privacy policy for details

### Best Practices

**For Sensitive Content**:
- Don't include confidential information
- Don't include personal data (PII)
- Don't include proprietary business information
- Consider using general examples instead

**For API Keys**:
- Don't share your API key with others
- Rotate keys periodically
- Use API key restrictions in OpenAI dashboard
- Monitor usage in OpenAI dashboard

---

## Troubleshooting

### Common Issues

#### "Invalid API Key" Error

**Problem**: The API key is not recognized

**Solutions**:
- Verify you copied the entire key (starts with `sk-`)
- Check for extra spaces before/after the key
- Ensure the key hasn't been revoked in OpenAI dashboard
- Generate a new key if necessary

#### "Insufficient Quota" Error

**Problem**: Your OpenAI account doesn't have enough credits

**Solutions**:
- Check your usage at [OpenAI Platform](https://platform.openai.com/usage)
- Add payment method if on free tier
- Upgrade your plan if needed
- Wait for quota reset (for rate limits)

#### "Request Timeout" Error

**Problem**: Generation is taking too long

**Solutions**:
- Check your internet connection
- Try reducing the number of slides
- Simplify your requirements
- Try again in a few minutes

#### Generation Produces Poor Results

**Problem**: The AI output isn't what you expected

**Solutions**:
- Be more specific in your topic description
- Add more detailed key points
- Use the Refine feature to improve output
- Try different tone settings
- Break complex topics into smaller presentations

#### "Model Not Available" Error

**Problem**: Selected model isn't accessible

**Solutions**:
- Your API key may not have access to that model
- Try switching to GPT-4o-mini
- Check your OpenAI account permissions
- Some models require specific API tiers

### Performance Tips

**Faster Generation**:
- Reduce number of slides
- Disable speaker notes if not needed
- Use GPT-4o-mini instead of GPT-4o
- Simplify key points

**Better Quality**:
- Use GPT-4o or latest model
- Provide detailed key points
- Include examples and case studies
- Use specific, descriptive language
- Refine iteratively

### Getting Help

**Resources**:
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [OpenAI Community Forum](https://community.openai.com/)
- [Markview.app Documentation](https://markview.app)

**Error Reporting**:
- Check browser console for detailed errors
- Note the exact error message
- Document steps to reproduce
- Check OpenAI status page for outages

---

## Tips for Best Results

### Writing Effective Topics

**Good Topics**:
```
Introduction to Kubernetes for DevOps Teams
Understanding the basics of container orchestration,
deployment strategies, and scaling applications.
```

**Poor Topics**:
```
Kubernetes
```

### Structuring Key Points

**Good Key Points**:
```
1. What is Kubernetes and why use it?
2. Core concepts: Pods, Services, Deployments
3. Setting up a basic cluster
4. Deploying your first application
5. Monitoring and troubleshooting
```

**Poor Key Points**:
```
1. Introduction
2. Content
3. Conclusion
```

### Refining Effectively

**Good Refinement**:
```
Add concrete code examples to slides 4-6 showing how to
create a Deployment YAML file and explain each field
```

**Poor Refinement**:
```
Add more content
```

### Content Organization

**For Teaching**:
- Start with fundamentals
- Build complexity gradually
- Include many examples
- Add speaker notes
- Use academic or professional tone

**For Business**:
- Lead with key takeaways
- Focus on ROI and benefits
- Include case studies
- Use professional tone
- Keep it concise

**For Technical Audiences**:
- Include code snippets
- Show architecture diagrams (in markdown)
- Reference documentation
- Use technical tone
- Provide implementation details

---

## Example Workflows

### Creating a Tutorial Presentation

1. **Start AI Creator**
   - Click "Create with AI"
   - Enter API key

2. **Configure**
   - Topic: "Python Web Development with Flask"
   - Audience: "Beginner programmers"
   - Slides: 15
   - Tone: Academic
   - Key Points: Setup, Routes, Templates, Database, Deployment

3. **Generate**
   - Enable examples and speaker notes
   - Click Generate
   - Wait for completion

4. **Refine**
   - "Add more code examples to each slide"
   - "Include common errors and solutions"

5. **Finalize**
   - Manual edits for code formatting
   - Download markdown
   - Preview in viewer

### Refining an Existing Presentation

1. **Load Presentation**
   - Drop markdown file or ZIP
   - Navigate through slides

2. **Identify Issues**
   - Note which slides need improvement
   - Decide what changes are needed

3. **Refine**
   - Press `R` key
   - Enter API key if needed
   - Write refinement instructions
   - Reference specific slide numbers

4. **Review & Iterate**
   - Check updated content
   - Refine again if needed
   - Make manual tweaks

5. **Export**
   - Download updated markdown
   - Share or present

### Quick Presentation Generation

**For Fast Results**:
1. Enter topic only
2. Leave default settings
3. Generate immediately
4. Refine as needed
5. Focus refinements on key slides

**For High Quality**:
1. Detailed topic description
2. Specific target audience
3. Multiple key points
4. Enable all options
5. Multiple refinement iterations

---

## Appendix

### Markdown Format

Generated presentations use standard markdown with page separators:

```markdown
# Slide Title

Content goes here

- Bullet point
- Another point

`---` (three hyphons)

# Next Slide

More content...
```

### Page Separators

Slides are separated by:
- `---` (three hyphens)
- Horizontal rules

### Speaker Notes

Included as blockquotes:

```markdown
> **Speaker Notes**: These are notes for the presenter.
> They explain key points and provide context.
```

### Supported Markdown Features

- Headings (H1-H6)
- Bold and italic text
- Lists (ordered and unordered)
- Code blocks with syntax highlighting
- Tables
- Links and images
- Blockquotes
- Horizontal rules

### File Management

**Downloading**:
- Files are named automatically: `{topic}-{date}.md`
- UTF-8 encoding
- Standard markdown format

**Loading**:
- Support for .md files
- Support for .zip archives
- Drag and drop
- URL loading: `https://markview.app/@/your-file-url`

---

## Version Information

**Current Version**: 1.0.4

**AI Creator Features**:
- OpenAI GPT-4o integration
- Dynamic model selection
- Streaming generation
- Refinement history tracking
- Error handling and recovery
- Privacy-focused design

**Supported Models**:
- GPT-4o (recommended)
- GPT-4o-mini (faster, cheaper)
- GPT-5 (when available)
- Custom models (via API)

---

## Frequently Asked Questions

### Do I need a ChatGPT subscription?

No. The AI Creator uses the OpenAI **API**, which is separate from ChatGPT subscriptions. You need an API key and pay-per-use billing.

### How much does it cost?

Costs depend on:
- Model used (GPT-4o (current) is more expensive than GPT-4o-mini)
- Number of slides
- Complexity of content
- Whether speaker notes are included

Today (11/08/2025) I generated 46 ten page presentation and used 39,364 token which cost $0.82.

### Can I use this offline?

No. The AI Creator requires an internet connection to communicate with OpenAI's API.

### Is my content private?

Your content is sent only to OpenAI's API for processing. Markview does not store or transmit your content to any other servers.

### Can I edit the generated markdown?

Yes! You can:
- Edit directly in the preview screen
- Download and edit in any text editor
- Combine manual edits with AI refinements

### What happens if generation fails?

The app provides:
- Clear error messages
- Retry options
- Fallback suggestions
- Error logging for debugging

### Can I use this for commercial presentations?

Yes, as long as you comply with:
- OpenAI's usage policies
- Any relevant content licenses
- Your organization's policies

### How do I cancel during generation?

Currently, generation cannot be cancelled mid-process. Close the browser tab if needed, though this wastes the API call.

### Can I generate multiple presentations in parallel?

No. Generate one at a time to avoid confusion and ensure proper tracking.

### Does this work on mobile?

Yes! The entire application, including AI Creator, is mobile-responsive and works on phones and tablets.

---

**End of User Guide**

For more information, visit [Markview.app](https://markview.app) or contact [Nouvelles Solutions, Inc.](https://n-so.com)

