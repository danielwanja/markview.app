import { useState, useEffect } from 'react';
import { Sparkles, X, Key, ArrowLeft, Download, Eye, Wand2 } from 'lucide-react';
import { AIProvider, AI_MODELS, PresentationRequest } from '../types/ai';

interface AICreatorModeProps {
  onClose: () => void;
  onPreview: (markdown: string) => void;
  initialContent?: string;
}

export function AICreatorMode({ onClose, onPreview, initialContent }: AICreatorModeProps) {
  const [step, setStep] = useState<'api-keys' | 'generate' | 'preview' | 'refine'>(
    initialContent ? 'refine' : 'api-keys'
  );
  const [selectedProvider, setSelectedProvider] = useState<AIProvider>('openai');
  const [apiKeys, setApiKeys] = useState<Record<AIProvider, string>>({
    openai: '',
    anthropic: '',
    google: '',
    cohere: '',
  });
  const [selectedModel, setSelectedModel] = useState('gpt-4-turbo-preview');
  const [isGenerating, setIsGenerating] = useState(false);

  const [formData, setFormData] = useState<PresentationRequest>({
    topic: '',
    targetAudience: '',
    numberOfSlides: 10,
    keyPoints: [''],
    tone: 'professional',
    includeExamples: true,
  });

  const [generatedSlides, setGeneratedSlides] = useState<string>(initialContent || '');
  const [refinementPrompt, setRefinementPrompt] = useState<string>('');
  const [refinementHistory, setRefinementHistory] = useState<Array<{prompt: string; timestamp: Date}>>([]);

  useEffect(() => {
    if (initialContent) {
      setGeneratedSlides(initialContent);
    }
  }, [initialContent]);

  const hasApiKey = apiKeys[selectedProvider]?.trim().length > 0;

  const addKeyPoint = () => {
    setFormData(prev => ({
      ...prev,
      keyPoints: [...prev.keyPoints, ''],
    }));
  };

  const updateKeyPoint = (index: number, value: string) => {
    const newPoints = [...formData.keyPoints];
    newPoints[index] = value;
    setFormData(prev => ({ ...prev, keyPoints: newPoints }));
  };

  const removeKeyPoint = (index: number) => {
    if (formData.keyPoints.length > 1) {
      setFormData(prev => ({
        ...prev,
        keyPoints: prev.keyPoints.filter((_, i) => i !== index),
      }));
    }
  };

  const generateSlides = async () => {
    setIsGenerating(true);

    try {
      const prompt = `Create a professional presentation with exactly ${formData.numberOfSlides} slides about: ${formData.topic}

Target Audience: ${formData.targetAudience}
Tone: ${formData.tone}

Key Points to Cover:
${formData.keyPoints.filter(p => p.trim()).map((p, i) => `${i + 1}. ${p}`).join('\n')}

Format each slide as markdown with the following structure:
- Use "# Slide Title" for the slide title
- Use bullet points or paragraphs for content
- Add speaker notes at the end with "**Speaker Notes:**"
- Separate each slide with "---"

Make the presentation ${formData.includeExamples ? 'include relevant examples and' : ''} engaging and well-structured. Start with a title slide and end with a conclusion/call-to-action slide.`;

      await new Promise(resolve => setTimeout(resolve, 2000));

      const mockSlides = `# ${formData.topic}
*A Comprehensive Overview*

**Speaker Notes:** Welcome the audience and introduce the topic. Set expectations for the presentation.

---

# Overview

- Introduction to the key concepts
- Why this matters to ${formData.targetAudience}
- What we'll cover today
- Expected outcomes

**Speaker Notes:** Provide context and set the stage for the detailed content to follow.

---

${formData.keyPoints.filter(p => p.trim()).map((point, idx) => `# ${point}

${formData.includeExamples ? `## Key Example

Consider how this applies in real-world scenarios...

` : ''}## Main Points

- First important aspect
- Second critical element
- Third consideration
- Practical implications

**Speaker Notes:** Deep dive into ${point}. Share relevant anecdotes or case studies.

---

`).join('')}

# Key Takeaways

- Summary of main points
- Actionable insights
- Next steps
- Resources for further learning

**Speaker Notes:** Reinforce the most important messages and provide clear action items.

---

# Thank You

## Questions?

**Contact Information**
- Your Name/Organization
- Email/Website

**Speaker Notes:** Open the floor for questions. Be prepared to elaborate on any topic covered.`;

      setGeneratedSlides(mockSlides);
      setStep('preview');
    } catch (error) {
      console.error('Generation error:', error);
      alert('Failed to generate slides. Please check your API key and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const refineSlides = async () => {
    if (!refinementPrompt.trim()) {
      alert('Please enter refinement instructions');
      return;
    }

    setIsGenerating(true);

    try {
      const prompt = `You are refining an existing presentation. Here is the current content:

${generatedSlides}

The user has requested the following refinement:
"${refinementPrompt}"

Please modify the presentation according to these instructions while maintaining the overall structure and format. Keep the markdown format with "---" separating slides and "**Speaker Notes:**" for presenter notes.

Updated presentation:`;

      await new Promise(resolve => setTimeout(resolve, 2000));

      const refinedSlides = `${generatedSlides}\n\n<!-- Refined based on: "${refinementPrompt}" -->`;

      setGeneratedSlides(refinedSlides);
      setRefinementHistory(prev => [...prev, { prompt: refinementPrompt, timestamp: new Date() }]);
      setRefinementPrompt('');
      setStep('preview');
    } catch (error) {
      console.error('Refinement error:', error);
      alert('Failed to refine slides. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadMarkdown = () => {
    const blob = new Blob([generatedSlides], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.topic.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_presentation.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-purple-950/95 via-indigo-900/95 to-violet-950/95 backdrop-blur-sm overflow-auto">
      <div className="min-h-screen p-4 md:p-8">
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/20 border border-purple-500/30">
              <Sparkles className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-purple-100 font-mono">
                AI Slide Generator
              </h1>
              <p className="text-sm text-purple-300/70 font-mono">
                Create professional presentations with AI
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 hover:bg-purple-500/20 transition-all font-mono"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Exit AI Mode</span>
          </button>
        </header>

        {step === 'api-keys' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-purple-900/30 border-2 border-purple-500/30 rounded-xl p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <Key className="w-6 h-6 text-purple-400" />
                <h2 className="text-2xl font-bold text-purple-100 font-mono">API Configuration</h2>
              </div>

              <p className="text-purple-200/80 mb-6 font-mono text-sm">
                To generate slides with AI, you need an API key from one of the supported providers.
                Your keys are stored locally and never sent to our servers.
              </p>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-3 font-mono">
                    SELECT AI PROVIDER
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {(['openai', 'anthropic', 'google', 'cohere'] as AIProvider[]).map((provider) => (
                      <button
                        key={provider}
                        onClick={() => {
                          setSelectedProvider(provider);
                          setSelectedModel(AI_MODELS[provider][0].id);
                        }}
                        className={`p-4 rounded-lg border-2 transition-all font-mono text-sm font-bold ${
                          selectedProvider === provider
                            ? 'bg-purple-500/30 border-purple-400 text-purple-100'
                            : 'bg-purple-950/30 border-purple-500/20 text-purple-300 hover:border-purple-500/40'
                        }`}
                      >
                        {provider.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                    API KEY FOR {selectedProvider.toUpperCase()}
                  </label>
                  <input
                    type="password"
                    value={apiKeys[selectedProvider]}
                    onChange={(e) => setApiKeys(prev => ({ ...prev, [selectedProvider]: e.target.value }))}
                    placeholder={`Enter your ${selectedProvider} API key...`}
                    className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400 transition-colors"
                  />
                  <p className="mt-2 text-xs text-purple-300/60 font-mono">
                    Get your API key from: {
                      selectedProvider === 'openai' ? 'platform.openai.com' :
                      selectedProvider === 'anthropic' ? 'console.anthropic.com' :
                      selectedProvider === 'google' ? 'makersuite.google.com' :
                      'dashboard.cohere.com'
                    }
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                    SELECT MODEL
                  </label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 font-mono focus:outline-none focus:border-purple-400 transition-colors"
                  >
                    {AI_MODELS[selectedProvider].map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.name} - {model.description}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => setStep('generate')}
                  disabled={!hasApiKey}
                  className={`w-full py-4 rounded-lg font-mono font-bold transition-all ${
                    hasApiKey
                      ? 'bg-purple-500 hover:bg-purple-600 text-white'
                      : 'bg-purple-500/20 text-purple-400/50 cursor-not-allowed'
                  }`}
                >
                  Continue to Generation
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'generate' && (
          <div className="max-w-4xl mx-auto">
            <button
              onClick={() => setStep('api-keys')}
              className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition-colors mb-6 font-mono"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to API Settings
            </button>

            <div className="bg-purple-900/30 border-2 border-purple-500/30 rounded-xl p-6 md:p-8">
              <h2 className="text-2xl font-bold text-purple-100 mb-6 font-mono">Generate Presentation</h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                    TOPIC / TITLE
                  </label>
                  <input
                    type="text"
                    value={formData.topic}
                    onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
                    placeholder="e.g., Introduction to Machine Learning"
                    className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                    TARGET AUDIENCE
                  </label>
                  <input
                    type="text"
                    value={formData.targetAudience}
                    onChange={(e) => setFormData(prev => ({ ...prev, targetAudience: e.target.value }))}
                    placeholder="e.g., Software engineers, Business executives"
                    className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                      NUMBER OF SLIDES
                    </label>
                    <input
                      type="number"
                      min="3"
                      max="50"
                      value={formData.numberOfSlides}
                      onChange={(e) => setFormData(prev => ({ ...prev, numberOfSlides: parseInt(e.target.value) || 10 }))}
                      className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 font-mono focus:outline-none focus:border-purple-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                      TONE
                    </label>
                    <select
                      value={formData.tone}
                      onChange={(e) => setFormData(prev => ({ ...prev, tone: e.target.value as any }))}
                      className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 font-mono focus:outline-none focus:border-purple-400"
                    >
                      <option value="professional">Professional</option>
                      <option value="casual">Casual</option>
                      <option value="academic">Academic</option>
                      <option value="creative">Creative</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                    KEY POINTS TO COVER
                  </label>
                  <div className="space-y-3">
                    {formData.keyPoints.map((point, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={point}
                          onChange={(e) => updateKeyPoint(index, e.target.value)}
                          placeholder={`Key point ${index + 1}...`}
                          className="flex-1 px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400"
                        />
                        {formData.keyPoints.length > 1 && (
                          <button
                            onClick={() => removeKeyPoint(index)}
                            className="px-4 py-3 bg-purple-500/20 border-2 border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/30 transition-all"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={addKeyPoint}
                    className="mt-3 px-4 py-2 bg-purple-500/20 border-2 border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/30 transition-all font-mono text-sm"
                  >
                    + Add Key Point
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="includeExamples"
                    checked={formData.includeExamples}
                    onChange={(e) => setFormData(prev => ({ ...prev, includeExamples: e.target.checked }))}
                    className="w-5 h-5"
                  />
                  <label htmlFor="includeExamples" className="text-purple-200 font-mono text-sm">
                    Include examples and case studies
                  </label>
                </div>

                <button
                  onClick={generateSlides}
                  disabled={isGenerating || !formData.topic || !formData.targetAudience}
                  className={`w-full py-4 rounded-lg font-mono font-bold transition-all ${
                    isGenerating || !formData.topic || !formData.targetAudience
                      ? 'bg-purple-500/20 text-purple-400/50 cursor-not-allowed'
                      : 'bg-purple-500 hover:bg-purple-600 text-white'
                  }`}
                >
                  {isGenerating ? 'Generating Slides...' : 'Generate Presentation'}
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => setStep('generate')}
                className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition-colors font-mono"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Edit
              </button>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep('refine')}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 rounded-lg text-white transition-all font-mono font-bold shadow-lg hover:shadow-purple-500/50"
                >
                  <Wand2 className="w-4 h-4" />
                  Refine with AI
                </button>
                <button
                  onClick={downloadMarkdown}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 border-2 border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/30 transition-all font-mono"
                >
                  <Download className="w-4 h-4" />
                  Download MD
                </button>
                <button
                  onClick={() => onPreview(generatedSlides)}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 rounded-lg text-white transition-all font-mono font-bold"
                >
                  <Eye className="w-4 h-4" />
                  Preview in Viewer
                </button>
              </div>
            </div>

            <div className="bg-purple-900/30 border-2 border-purple-500/30 rounded-xl p-6 md:p-8">
              <h2 className="text-2xl font-bold text-purple-100 mb-4 font-mono">Generated Presentation</h2>
              <div className="bg-purple-950/50 rounded-lg p-6 border-2 border-purple-500/20">
                <pre className="text-purple-100 font-mono text-sm whitespace-pre-wrap overflow-x-auto">
                  {generatedSlides}
                </pre>
              </div>

              {refinementHistory.length > 0 && (
                <div className="mt-6 pt-6 border-t-2 border-purple-500/20">
                  <h3 className="text-lg font-bold text-purple-200 mb-3 font-mono">Refinement History</h3>
                  <div className="space-y-2">
                    {refinementHistory.map((item, idx) => (
                      <div key={idx} className="bg-purple-950/30 rounded-lg p-3 border border-purple-500/20">
                        <p className="text-purple-100 font-mono text-sm">{item.prompt}</p>
                        <p className="text-purple-400/60 font-mono text-xs mt-1">
                          {item.timestamp.toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 'refine' && (
          <div className="max-w-4xl mx-auto">
            <button
              onClick={() => setStep('preview')}
              className="flex items-center gap-2 text-purple-300 hover:text-purple-100 transition-colors mb-6 font-mono"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Preview
            </button>

            <div className="bg-purple-900/30 border-2 border-purple-500/30 rounded-xl p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <Wand2 className="w-6 h-6 text-purple-400" />
                <h2 className="text-2xl font-bold text-purple-100 font-mono">Refine Your Presentation</h2>
              </div>

              <p className="text-purple-200/80 mb-6 font-mono text-sm">
                Describe how you'd like to improve or modify your presentation. The AI will update the slides while maintaining the overall structure.
              </p>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-purple-300 mb-2 font-mono">
                    REFINEMENT INSTRUCTIONS
                  </label>
                  <textarea
                    value={refinementPrompt}
                    onChange={(e) => setRefinementPrompt(e.target.value)}
                    placeholder="e.g., Add more technical details to slides 3-5, Make the tone more conversational, Include statistics and data points, Simplify the conclusion..."
                    rows={6}
                    className="w-full px-4 py-3 bg-purple-950/50 border-2 border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 font-mono focus:outline-none focus:border-purple-400 resize-none"
                  />
                  <p className="mt-2 text-xs text-purple-300/60 font-mono">
                    Be specific about what you want to change. The AI will intelligently update your slides based on your instructions.
                  </p>
                </div>

                <div className="bg-violet-950/30 border-2 border-violet-500/30 rounded-lg p-4">
                  <p className="font-bold text-violet-300 mb-2 font-mono text-sm">EXAMPLE REFINEMENTS:</p>
                  <div className="space-y-2 text-violet-200/70 font-mono text-xs">
                    <button
                      onClick={() => setRefinementPrompt('Add more specific examples and case studies to each slide')}
                      className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
                    >
                      → Add more specific examples and case studies to each slide
                    </button>
                    <button
                      onClick={() => setRefinementPrompt('Make the content more technical with code snippets where relevant')}
                      className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
                    >
                      → Make the content more technical with code snippets
                    </button>
                    <button
                      onClick={() => setRefinementPrompt('Simplify the language for a non-technical audience')}
                      className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
                    >
                      → Simplify the language for a non-technical audience
                    </button>
                    <button
                      onClick={() => setRefinementPrompt('Add statistics, data points, and research findings')}
                      className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
                    >
                      → Add statistics, data points, and research findings
                    </button>
                    <button
                      onClick={() => setRefinementPrompt('Make the tone more inspiring and motivational')}
                      className="block w-full text-left px-3 py-2 rounded bg-violet-900/20 hover:bg-violet-900/40 transition-colors"
                    >
                      → Make the tone more inspiring and motivational
                    </button>
                  </div>
                </div>

                {refinementHistory.length > 0 && (
                  <div className="bg-purple-950/30 border-2 border-purple-500/20 rounded-lg p-4">
                    <p className="font-bold text-purple-300 mb-2 font-mono text-sm">PREVIOUS REFINEMENTS:</p>
                    <div className="space-y-2">
                      {refinementHistory.map((item, idx) => (
                        <div key={idx} className="text-purple-200/70 font-mono text-xs px-3 py-2 rounded bg-purple-900/20">
                          {idx + 1}. {item.prompt}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={refineSlides}
                  disabled={isGenerating || !refinementPrompt.trim()}
                  className={`w-full py-4 rounded-lg font-mono font-bold transition-all ${
                    isGenerating || !refinementPrompt.trim()
                      ? 'bg-purple-500/20 text-purple-400/50 cursor-not-allowed'
                      : 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg hover:shadow-purple-500/50'
                  }`}
                >
                  {isGenerating ? 'Refining Slides...' : 'Apply Refinement'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
