"use client";
import React, { useState } from "react";
import { Cpu, CheckCircle2, AlertTriangle, ArrowRight, Loader2, List, FileText, CheckSquare, Sparkles } from "lucide-react";
import { AiIntakeParams, mockAiTemplates, AiGenerationResult, GeneratedSlide, GeneratedQuestion } from "../../data/aiCreate";
import { TrainingModule } from "../../data/modules";

interface AiCreateScreenProps {
  onAddModule: (module: TrainingModule) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onRedirectToRepository: () => void;
}

const pipelineStages = [
  { step: 1, label: "Intake Configuration" },
  { step: 2, label: "Regulatory Requirement Extraction" },
  { step: 3, label: "Outline Generation" },
  { step: 4, label: "Training Slide Drafting" },
  { step: 5, label: "Question & Evaluator Generation" },
  { step: 6, label: "Locale & Translation Alignment" },
  { step: 7, label: "Compliance Review & Warnings Packaging" }
];

export default function AiCreateScreen({
  onAddModule,
  showToast,
  onRedirectToRepository
}: AiCreateScreenProps) {
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [domain, setDomain] = useState("");
  const [riskLevel, setRiskLevel] = useState<AiIntakeParams["riskLevel"]>("Medium");
  const [locale, setLocale] = useState("en-US");
  const [duration, setDuration] = useState(15);

  const [isGenerating, setIsGenerating] = useState(false);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [generationResult, setGenerationResult] = useState<AiGenerationResult | null>(null);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !audience || !domain) {
      showToast("error", "Please fill in all intake fields before generating.");
      return;
    }

    setIsGenerating(true);
    setGenerationResult(null);
    showToast("info", "Starting AI content fabrication pipeline...");

    // Simulate 7-stage pipeline progress
    let currentStep = 1;
    setActiveStep(currentStep);

    const interval = setInterval(() => {
      currentStep += 1;
      if (currentStep <= 7) {
        setActiveStep(currentStep);
      } else {
        clearInterval(interval);
        setIsGenerating(false);
        setActiveStep(null);
        
        // Pick safety template for safety related topics, else compliance
        const isSafetyRelated = topic.toLowerCase().includes("safety") || topic.toLowerCase().includes("hazard") || topic.toLowerCase().includes("risk");
        const selectedTemplate = isSafetyRelated ? mockAiTemplates.safety : mockAiTemplates.compliance;

        setGenerationResult({
          title: selectedTemplate.title,
          outline: selectedTemplate.outline,
          slides: selectedTemplate.slides,
          questions: selectedTemplate.questions,
          warnings: selectedTemplate.warnings
        });

        showToast("success", "AI content fabrication completed successfully.");
      }
    }, 400);
  };

  const handleCreateDraft = () => {
    if (!generationResult) return;

    const newModule: TrainingModule = {
      id: `mod-gen-${Date.now()}`,
      title: generationResult.title,
      description: `AI-generated module for "${topic}" targeting "${audience}".`,
      status: "DRAFT",
      language: locale,
      languagesEnabled: [locale],
      owner: "AI Architect Service",
      version: "v1.0.0-draft",
      lastUpdated: new Date().toISOString().split("T")[0],
      slides: generationResult.slides.map((s: GeneratedSlide, idx: number) => ({
        id: `slide-gen-${idx}`,
        title: s.title,
        body: s.content.join("\n"),
        templateId: "checklist",
        mediaType: "none",
        mediaUrl: "",
        speakerNotes: `AI Generated speaker notes. Topic: ${topic}`
      })),
      questions: generationResult.questions.map((q: GeneratedQuestion, idx: number) => ({
        id: `q-gen-${idx}`,
        question: q.questionText,
        options: q.options,
        correctAnswer: q.options[q.correctAnswerIdx],
        explanation: "Simulated AI analysis verified correct response."
      })),
      passMarks: Math.ceil(generationResult.questions.length * 0.7),
      totalMarks: generationResult.questions.length
    };

    onAddModule(newModule);
    showToast("success", `Created draft module: "${newModule.title}" and added to repository.`);
    onRedirectToRepository();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Intro Header */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm">
        <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5 flex items-center gap-1.5">
          <Sparkles className="text-brand-teal" size={18} />
          AI Course Architect & Creator
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed">
          Generate localized, audit-compliant course structures, interactive slides, and corresponding assessment questionnaires automatically. Our model synthesizes baseline compliance constraints to build draft packages.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Side: Intake Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleGenerate} className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy border-b border-color-border-subtle pb-1">
              AI Generation Intake
            </h4>

            <div className="space-y-3">
              <div>
                <label htmlFor="in-topic" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                  Learning Topic
                </label>
                <input
                  id="in-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Scaffolding Hazard Safety"
                  required
                  disabled={isGenerating}
                  className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                />
              </div>

              <div>
                <label htmlFor="in-audience" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                  Target Audience
                </label>
                <input
                  id="in-audience"
                  type="text"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="e.g. High-Risk Site Technicians"
                  required
                  disabled={isGenerating}
                  className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                />
              </div>

              <div>
                <label htmlFor="in-domain" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                  Operational Domain / Industry
                </label>
                <input
                  id="in-domain"
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="e.g. Grid Infrastructure & Energy"
                  required
                  disabled={isGenerating}
                  className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="in-risk" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                    Risk Level
                  </label>
                  <select
                    id="in-risk"
                    value={riskLevel}
                    onChange={(e) => setRiskLevel(e.target.value as AiIntakeParams["riskLevel"])}
                    disabled={isGenerating}
                    className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="in-duration" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    id="in-duration"
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    disabled={isGenerating}
                    min="5"
                    max="120"
                    className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="in-locale" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                  Primary Locale
                </label>
                <select
                  id="in-locale"
                  value={locale}
                  onChange={(e) => setLocale(e.target.value)}
                  disabled={isGenerating}
                  className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                >
                  <option value="en-US">English (US)</option>
                  <option value="es-ES">Spanish (Spain)</option>
                  <option value="ar-SA">Arabic (Saudi Arabia)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-brand-navy text-bg-white hover:bg-brand-teal hover:shadow-teal-glow text-xs font-bold rounded shadow-sm transition-default disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="animate-spin" size={14} />
                  Fabricating Content...
                </>
              ) : (
                <>
                  <Cpu size={14} />
                  Run AI Generator
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Side: Generation Result / Pipeline Progress */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Pipeline Progress Indicator */}
          {isGenerating && (
            <div className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy">
                AI Content Fabrication Pipeline
              </h4>
              <div className="space-y-2.5">
                {pipelineStages.map((stage) => {
                  const isActive = activeStep === stage.step;
                  const isCompleted = activeStep !== null && activeStep > stage.step;
                  return (
                    <div
                      key={stage.step}
                      className={`flex items-center gap-3 text-xs p-2.5 border rounded transition-default ${
                        isActive
                          ? "bg-brand-teal/5 border-brand-teal text-brand-navy font-semibold shadow-sm"
                          : isCompleted
                          ? "bg-bg-surface border-color-border-subtle text-text-muted"
                          : "border-transparent text-text-muted/60"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 size={16} className="text-color-success shrink-0" />
                      ) : isActive ? (
                        <Loader2 className="animate-spin text-brand-teal shrink-0" size={16} />
                      ) : (
                        <div className="w-4 h-4 rounded-radius-full border border-color-border-default flex items-center justify-center text-[10px] shrink-0">
                          {stage.step}
                        </div>
                      )}
                      <span>{stage.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Generation Preview */}
          {!isGenerating && generationResult && (
            <div className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-color-border-subtle pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy">
                  AI Generation Output Preview
                </h4>
                <button
                  type="button"
                  onClick={handleCreateDraft}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default"
                >
                  Create Draft Module
                  <ArrowRight size={12} />
                </button>
              </div>

              {/* Title Result */}
              <div>
                <span className="text-[10px] font-bold text-text-secondary uppercase block mb-0.5">GENERATED MODULE TITLE</span>
                <span className="text-sm font-bold text-brand-navy block">{generationResult.title}</span>
              </div>

              {/* Outline Result */}
              <div>
                <span className="text-[10px] font-bold text-text-secondary uppercase block mb-1.5 flex items-center gap-1">
                  <List size={10} /> Course Outline
                </span>
                <div className="bg-bg-surface border border-color-border-subtle p-3.5 rounded-radius-sm space-y-2">
                  {generationResult.outline.sections.map((sec: string, idx: number) => (
                    <div key={idx} className="text-xs text-brand-navy flex items-center gap-2">
                      <span className="font-mono text-brand-teal font-bold">{idx + 1}.</span>
                      <span>{sec}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Slides Result */}
              <div>
                <span className="text-[10px] font-bold text-text-secondary uppercase block mb-1.5 flex items-center gap-1">
                  <FileText size={10} /> Drafted Slides ({generationResult.slides.length})
                </span>
                <div className="space-y-3">
                  {generationResult.slides.map((s: GeneratedSlide, idx: number) => (
                    <div key={idx} className="bg-bg-surface border border-color-border-subtle p-3.5 rounded-radius-sm space-y-1.5">
                      <span className="text-[10px] font-bold text-brand-teal block">SLIDE {idx + 1}: {s.title}</span>
                      <ul className="list-disc pl-4 text-xs text-text-secondary space-y-1">
                        {s.content.map((bullet: string, bIdx: number) => (
                          <li key={bIdx} className="leading-relaxed">{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Questions Result */}
              <div>
                <span className="text-[10px] font-bold text-text-secondary uppercase block mb-1.5 flex items-center gap-1">
                  <CheckSquare size={10} /> Generated Quiz Questions
                </span>
                <div className="space-y-3">
                  {generationResult.questions.map((q: GeneratedQuestion, idx: number) => (
                    <div key={idx} className="bg-bg-surface border border-color-border-subtle p-3.5 rounded-radius-sm space-y-1.5">
                      <span className="text-xs font-semibold text-brand-navy block">Q{idx + 1}: {q.questionText}</span>
                      <div className="grid grid-cols-2 gap-2">
                        {q.options.map((opt: string, optIdx: number) => {
                          const isCorrect = optIdx === q.correctAnswerIdx;
                          return (
                            <div
                              key={optIdx}
                              className={`p-2 border rounded text-[10px] ${
                                isCorrect
                                  ? "bg-color-success-bg border-color-success/20 text-color-success font-semibold"
                                  : "bg-bg-white border-color-border-default text-text-secondary"
                              }`}
                            >
                              {optIdx + 1}) {opt} {isCorrect && "✓"}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Warnings Result */}
              {generationResult.warnings.length > 0 && (
                <div className="p-4 bg-color-warning-bg/40 border border-brand-gold/15 rounded-radius-md space-y-2">
                  <span className="text-xs font-bold text-brand-navy flex items-center gap-1.5">
                    <AlertTriangle className="text-brand-gold" size={14} />
                    Compliance & Pipeline Warnings
                  </span>
                  <ul className="list-disc pl-4 text-[10px] text-text-secondary space-y-1 leading-relaxed">
                    {generationResult.warnings.map((w: string, idx: number) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Empty State */}
          {!isGenerating && !generationResult && (
            <div className="card-hover bg-bg-white border border-color-border-subtle p-8 rounded-radius-md shadow-sm text-center space-y-3">
              <div className="inline-flex p-3 bg-bg-surface rounded-radius-full text-text-muted">
                <Cpu size={24} />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-brand-navy block">Ready for Content Fabrication</span>
                <p className="text-[11px] text-text-muted leading-relaxed">
                  Enter course parameters and target audience specifications in the intake panel, then trigger the generator to construct draft courseware.
                </p>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
