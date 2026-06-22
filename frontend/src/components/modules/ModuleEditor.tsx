"use client";

import React, { useEffect, useRef, useState } from "react";
import { Plus, Trash, Layers, Play, Sparkles, Check } from "lucide-react";
import { TrainingModule, Slide, Question, templatesCatalog } from "../../data/modules";

interface ModuleEditorProps {
  module: TrainingModule | null;
  activeSectionTab?: "training" | "assessment" | "localization";
  onUpdateModule: (updated: TrainingModule) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onRedirectToRepository: () => void;
  onRedirectToPreview: () => void;
}

export default function ModuleEditor({
  module,
  activeSectionTab = "training",
  onUpdateModule,
  showToast,
  onRedirectToRepository,
  onRedirectToPreview
}: ModuleEditorProps) {
  // Local states for active tabs
  const [activeTab, setActiveTab] = useState<"overview" | "training" | "assessment" | "localization">("training");

  // Credit balance state for simulation (BR-CR-1)
  const [creditBalance, setCreditBalance] = useState(140);
  const [showCreditConfirm, setShowCreditConfirm] = useState(false);
  const [translationLanguages, setTranslationLanguages] = useState<string[]>([]); // ["ar"] or ["ur"] etc.
  const [isGeneratingTranslation, setIsGeneratingTranslation] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const translationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const translationCompletionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Active indices
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [selectedQuestionIdx, setSelectedQuestionIdx] = useState(0);

  // Form states initialized from module
  const [moduleTitle, setModuleTitle] = useState(module?.title || "");
  const [moduleDescription, setModuleDescription] = useState(module?.description || "");
  const [moduleVersion, setModuleVersion] = useState(module?.version || "");
  const [passMark, setPassMark] = useState(module?.passMarks || 10);

  // Sync state during render to avoid useEffect set-state cascading renders
  const [prevModuleId, setPrevModuleId] = useState(module?.id || "");
  if (module && module.id !== prevModuleId) {
    setModuleTitle(module.title);
    setModuleDescription(module.description);
    setModuleVersion(module.version);
    setPassMark(module.passMarks);
    setPrevModuleId(module.id);
  }

  const [prevActiveSectionTab, setPrevActiveSectionTab] = useState(activeSectionTab);
  if (activeSectionTab !== prevActiveSectionTab) {
    setActiveTab(activeSectionTab);
    setPrevActiveSectionTab(activeSectionTab);
  }

  useEffect(() => {
    return () => {
      if (translationIntervalRef.current) clearInterval(translationIntervalRef.current);
      if (translationCompletionTimeoutRef.current) clearTimeout(translationCompletionTimeoutRef.current);
    };
  }, []);

  if (!module) {
    return (
      <div className="card-hover bg-bg-white border border-color-border-subtle p-8 text-center rounded-radius-md shadow-md max-w-lg mx-auto space-y-4">
        <Layers size={48} className="mx-auto text-text-muted" />
        <h3 className="font-display font-semibold text-lg text-brand-navy">No Module Loaded</h3>
        <p className="text-xs text-text-muted">
          Please select a training module draft to open in the editor workspace.
        </p>
        <button
          onClick={onRedirectToRepository}
          className="px-4 py-2 text-sm font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default font-bold"
        >
          Go to Repository
        </button>
      </div>
    );
  }

  const handleOverviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateModule({
      ...module,
      title: moduleTitle,
      description: moduleDescription,
      version: moduleVersion,
      passMarks: passMark,
      lastUpdated: new Date().toISOString().split("T")[0]
    });
    showToast("success", "Module overview metadata saved.");
  };

  // Slides mutations
  const handleAddSlide = () => {
    const newSlide: Slide = {
      id: `slide-${Date.now()}-${module.slides.length + 1}`,
      title: "New Slide Outline",
      body: "Write slide body text explaining compliance standards here.",
      templateId: "checklist",
      mediaType: "none",
      mediaUrl: "",
      speakerNotes: "Key points to explain during audio."
    };
    const updatedSlides = [...module.slides, newSlide];
    onUpdateModule({
      ...module,
      slides: updatedSlides,
      lastUpdated: new Date().toISOString().split("T")[0]
    });
    setSelectedSlideIdx(updatedSlides.length - 1);
    showToast("success", "Added slide.");
  };

  const handleUpdateSlide = (updatedSlide: Slide) => {
    const updatedSlides = module.slides.map((s, idx) => (idx === selectedSlideIdx ? updatedSlide : s));
    onUpdateModule({
      ...module,
      slides: updatedSlides,
      lastUpdated: new Date().toISOString().split("T")[0]
    });
  };

  const handleDeleteSlide = (idxToDelete: number) => {
    if (module.slides.length <= 1) {
      showToast("error", "At least one slide is required in a module draft.");
      return;
    }
    const updatedSlides = module.slides.filter((_, idx) => idx !== idxToDelete);
    onUpdateModule({
      ...module,
      slides: updatedSlides,
      lastUpdated: new Date().toISOString().split("T")[0]
    });
    setSelectedSlideIdx(Math.max(0, idxToDelete - 1));
    showToast("warning", "Slide removed.");
  };

  // Questions mutations
  const handleAddQuestion = () => {
    const newQuestion: Question = {
      id: `q-${Date.now()}-${module.questions.length + 1}`,
      question: "Editable assessment question text?",
      options: ["Correct Answer Option", "Alternative Option B"],
      correctAnswer: "Correct Answer Option",
      explanation: "Explain correct validation conditions."
    };
    const updatedQuestions = [...module.questions, newQuestion];
    onUpdateModule({
      ...module,
      questions: updatedQuestions,
      totalMarks: updatedQuestions.length * 10, // 10 marks per question
      lastUpdated: new Date().toISOString().split("T")[0]
    });
    setSelectedQuestionIdx(updatedQuestions.length - 1);
    showToast("success", "Added question.");
  };

  const handleUpdateQuestion = (updatedQuestion: Question) => {
    const updatedQuestions = module.questions.map((q, idx) => (idx === selectedQuestionIdx ? updatedQuestion : q));
    onUpdateModule({
      ...module,
      questions: updatedQuestions,
      lastUpdated: new Date().toISOString().split("T")[0]
    });
  };

  const handleDeleteQuestion = (idxToDelete: number) => {
    const updatedQuestions = module.questions.filter((_, idx) => idx !== idxToDelete);
    onUpdateModule({
      ...module,
      questions: updatedQuestions,
      totalMarks: updatedQuestions.length * 10,
      lastUpdated: new Date().toISOString().split("T")[0]
    });
    setSelectedQuestionIdx(Math.max(0, idxToDelete - 1));
    showToast("warning", "Assessment question removed.");
  };

  // Check validation rules
  const handlePassMarkChange = (val: number) => {
    const maxAllowed = module.questions.length * 10;
    if (val > maxAllowed) {
      showToast("warning", `Pass marks cannot exceed total marks (${maxAllowed}). Enforcing max marks.`);
      setPassMark(maxAllowed);
    } else {
      setPassMark(val);
    }
  };

  // Credit calculation
  const totalCost = translationLanguages.length * 10; // 5 for translation + 5 for narration per language

  const triggerTranslationSimulation = () => {
    if (translationLanguages.length === 0) {
      showToast("warning", "Please select at least one language to translate.");
      return;
    }
    if (creditBalance < totalCost) {
      showToast("error", `Insufficient credit balance. You need ${totalCost} credits but have ${creditBalance}.`);
      return;
    }

    setShowCreditConfirm(false);
    setIsGeneratingTranslation(true);
    setGenerationProgress(10);

    if (translationIntervalRef.current) clearInterval(translationIntervalRef.current);
    if (translationCompletionTimeoutRef.current) clearTimeout(translationCompletionTimeoutRef.current);

    const interval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          translationIntervalRef.current = null;
          translationCompletionTimeoutRef.current = setTimeout(() => {
            setIsGeneratingTranslation(false);
            setCreditBalance((bal) => bal - totalCost);
            
            // Add translation languages to enabled list
            const newLanguages = Array.from(new Set([...module.languagesEnabled, ...translationLanguages]));
            onUpdateModule({
              ...module,
              languagesEnabled: newLanguages,
              lastUpdated: new Date().toISOString().split("T")[0]
            });
            showToast("success", `AI translation & TTS generation completed for: ${translationLanguages.join(", ").toUpperCase()}`);
            translationCompletionTimeoutRef.current = null;
          }, 500);
          return 100;
        }
        return prev + 20;
      });
    }, 400);
    translationIntervalRef.current = interval;
  };

  const toggleLanguageOption = (lang: string) => {
    setTranslationLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  return (
    <div className="flex flex-col gap-6 relative">
      {/* Editor sub-header with tab switcher */}
      <div className="card-hover flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-sm">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "overview", label: "Module Overview" },
            { id: "training", label: "Training Slides" },
            { id: "assessment", label: "Quiz Questions" },
            { id: "localization", label: "AI Localization" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as "overview" | "training" | "assessment" | "localization")}
              className={`px-3 py-1.5 text-xs font-semibold rounded ${
                activeTab === tab.id
                  ? "bg-color-secondary text-color-text-inverse shadow-sm"
                  : "text-text-secondary hover:bg-color-secondary-bg"
              } transition-default`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 self-end lg:self-auto">
          <button
            onClick={onRedirectToPreview}
            className="h-9 px-3 rounded-radius-sm border border-color-secondary text-color-secondary hover:bg-color-secondary-bg transition-default text-xs font-bold flex items-center gap-1.5"
          >
            <Play size={14} />
            Simulator Preview
          </button>
          <button
            onClick={onRedirectToRepository}
            className="h-9 px-3 rounded-radius-sm bg-bg-surface hover:bg-bg-subtle text-brand-navy transition-default text-xs font-semibold"
          >
            Exit Editor
          </button>
        </div>
      </div>

      {/* Overview View */}
      {activeTab === "overview" && (
        <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md">
          <h2 className="font-display font-semibold text-base text-brand-navy mb-4 border-b border-color-border-subtle pb-2">
            Module Information & Grade Rules
          </h2>
          <form onSubmit={handleOverviewSubmit} className="space-y-4 max-w-2xl">
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                Module Title <span className="text-color-danger">*</span>
              </label>
              <input
                type="text"
                required
                value={moduleTitle}
                onChange={(e) => setModuleTitle(e.target.value)}
                className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                Syllabus Description
              </label>
              <textarea
                rows={3}
                value={moduleDescription}
                onChange={(e) => setModuleDescription(e.target.value)}
                className="w-full p-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                  Draft Version Code
                </label>
                <input
                  type="text"
                  value={moduleVersion}
                  onChange={(e) => setModuleVersion(e.target.value)}
                  className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                  Assigned Pass Mark (Marks)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={passMark}
                  onChange={(e) => handlePassMarkChange(parseInt(e.target.value, 10) || 0)}
                  className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                  Total Assessment Marks
                </label>
                <input
                  type="text"
                  disabled
                  value={`${module.questions.length * 10} Marks (${module.questions.length} questions)`}
                  className="w-full h-10 px-3 bg-color-bg-disabled border border-color-border-default rounded-radius-sm text-sm text-text-muted cursor-not-allowed"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow hover:bg-color-primary-hover transition-default font-bold"
            >
              Save Details
            </button>
          </form>
        </div>
      )}

      {/* Training Slides View */}
      {activeTab === "training" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Slides navigation deck */}
          <div className="card-hover bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-md lg:col-span-1 space-y-4">
            <div className="flex justify-between items-center border-b border-color-border-subtle pb-2">
              <h3 className="text-xs font-bold text-brand-navy uppercase tracking-wider">Slide Deck ({module.slides.length})</h3>
              <button
                onClick={handleAddSlide}
                className="p-1 rounded bg-color-secondary-bg hover:bg-color-secondary/20 text-color-secondary transition-default"
                title="Add New Slide"
              >
                <Plus size={14} />
              </button>
            </div>
            <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
              {module.slides.map((s, idx) => (
                <div
                  key={s.id}
                  onClick={() => setSelectedSlideIdx(idx)}
                  className={`p-2.5 rounded text-xs cursor-pointer border flex justify-between items-center group transition-default ${
                    selectedSlideIdx === idx
                      ? "bg-color-secondary-bg border-color-secondary text-color-secondary font-bold"
                      : "bg-bg-base hover:bg-bg-subtle border-transparent text-text-primary"
                  }`}
                >
                  <div className="truncate flex-1 pr-2">
                    <span className="font-mono text-[10px] me-1.5 text-text-muted">{idx + 1}.</span>
                    {s.title || "Untitled Slide"}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSlide(idx);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-color-danger transition-default text-text-muted shrink-0"
                    title="Delete Slide"
                  >
                    <Trash size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Slide Editor Panel */}
          {module.slides[selectedSlideIdx] && (
            <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md lg:col-span-3">
              <h3 className="font-display font-semibold text-base text-brand-navy mb-4 border-b border-color-border-subtle pb-2">
                Slide Configuration: #{selectedSlideIdx + 1}
              </h3>
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                      Slide Heading Title
                    </label>
                    <input
                      type="text"
                      value={module.slides[selectedSlideIdx].title}
                      onChange={(e) => handleUpdateSlide({ ...module.slides[selectedSlideIdx], title: e.target.value })}
                      className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                      Visual Template Layout
                    </label>
                    <select
                      value={module.slides[selectedSlideIdx].templateId}
                      onChange={(e) => handleUpdateSlide({ ...module.slides[selectedSlideIdx], templateId: e.target.value })}
                      className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
                    >
                      {templatesCatalog.map((tc) => (
                        <option key={tc.id} value={tc.id}>{tc.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                    Slide Body Content (HTML/Markdown allowed)
                  </label>
                  <textarea
                    rows={4}
                    value={module.slides[selectedSlideIdx].body}
                    onChange={(e) => handleUpdateSlide({ ...module.slides[selectedSlideIdx], body: e.target.value })}
                    className="w-full p-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                      Media Attachment Type
                    </label>
                    <select
                      value={module.slides[selectedSlideIdx].mediaType}
                      onChange={(e) => handleUpdateSlide({ ...module.slides[selectedSlideIdx], mediaType: e.target.value as Slide["mediaType"] })}
                      className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
                    >
                      <option value="none">No Attachment</option>
                      <option value="image">Stock Image asset</option>
                      <option value="video">Training Video embed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                      Media Placeholder URL / Path
                    </label>
                    <input
                      type="text"
                      disabled={module.slides[selectedSlideIdx].mediaType === "none"}
                      placeholder="/images/example.jpg"
                      value={module.slides[selectedSlideIdx].mediaUrl}
                      onChange={(e) => handleUpdateSlide({ ...module.slides[selectedSlideIdx], mediaUrl: e.target.value })}
                      className="w-full h-10 px-3 bg-color-bg-input disabled:bg-color-bg-disabled border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                    Trainer / Speaker Notes (For Voice Synthesis)
                  </label>
                  <textarea
                    rows={2}
                    value={module.slides[selectedSlideIdx].speakerNotes}
                    onChange={(e) => handleUpdateSlide({ ...module.slides[selectedSlideIdx], speakerNotes: e.target.value })}
                    className="w-full p-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                  />
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Quiz Questions View */}
      {activeTab === "assessment" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Question selection deck */}
          <div className="card-hover bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-md lg:col-span-1 space-y-4">
            <div className="flex justify-between items-center border-b border-color-border-subtle pb-2">
              <h3 className="text-xs font-bold text-brand-navy uppercase tracking-wider">Quizzes ({module.questions.length})</h3>
              <button
                onClick={handleAddQuestion}
                className="p-1 rounded bg-color-secondary-bg hover:bg-color-secondary/20 text-color-secondary transition-default"
                title="Add New Question"
              >
                <Plus size={14} />
              </button>
            </div>
            <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
              {module.questions.map((q, idx) => (
                <div
                  key={q.id}
                  onClick={() => setSelectedQuestionIdx(idx)}
                  className={`p-2.5 rounded text-xs cursor-pointer border flex justify-between items-center group transition-default ${
                    selectedQuestionIdx === idx
                      ? "bg-color-secondary-bg border-color-secondary text-color-secondary font-bold"
                      : "bg-bg-base hover:bg-bg-subtle border-transparent text-text-primary"
                  }`}
                >
                  <div className="truncate flex-1 pr-2">
                    <span className="font-mono text-[10px] me-1.5 text-text-muted">Q{idx + 1}.</span>
                    {q.question || "Blank Question"}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteQuestion(idx);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-color-danger transition-default text-text-muted shrink-0"
                    title="Delete Question"
                  >
                    <Trash size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Question configuration form */}
          {module.questions[selectedQuestionIdx] && (
            <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md lg:col-span-3">
              <h3 className="font-display font-semibold text-base text-brand-navy mb-4 border-b border-color-border-subtle pb-2">
                Assessment Item: Question #{selectedQuestionIdx + 1}
              </h3>
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                    Question Prompt
                  </label>
                  <input
                    type="text"
                    value={module.questions[selectedQuestionIdx].question}
                    onChange={(e) => handleUpdateQuestion({ ...module.questions[selectedQuestionIdx], question: e.target.value })}
                    className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                  />
                </div>

                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                    Answer Choice Options
                  </label>
                  {module.questions[selectedQuestionIdx].options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const newOpts = [...module.questions[selectedQuestionIdx].options];
                          const oldVal = newOpts[oIdx];
                          newOpts[oIdx] = e.target.value;
                          
                          // If this option was selected as correct, update correct answer string
                          let correct = module.questions[selectedQuestionIdx].correctAnswer;
                          if (correct === oldVal) correct = e.target.value;

                          handleUpdateQuestion({
                            ...module.questions[selectedQuestionIdx],
                            options: newOpts,
                            correctAnswer: correct
                          });
                        }}
                        className="flex-1 h-9 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (module.questions[selectedQuestionIdx].options.length <= 2) {
                            showToast("error", "At least 2 options are required.");
                            return;
                          }
                          const newOpts = module.questions[selectedQuestionIdx].options.filter((_, idx) => idx !== oIdx);
                          let correct = module.questions[selectedQuestionIdx].correctAnswer;
                          if (!newOpts.includes(correct)) correct = newOpts[0];

                          handleUpdateQuestion({
                            ...module.questions[selectedQuestionIdx],
                            options: newOpts,
                            correctAnswer: correct
                          });
                        }}
                        className="p-2 text-color-danger hover:bg-bg-surface rounded transition-default"
                        title="Delete Option"
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const newOpts = [...module.questions[selectedQuestionIdx].options, `Option ${module.questions[selectedQuestionIdx].options.length + 1}`];
                      handleUpdateQuestion({
                        ...module.questions[selectedQuestionIdx],
                        options: newOpts
                      });
                    }}
                    className="text-xs font-semibold text-color-secondary hover:text-color-secondary-hover flex items-center gap-1 mt-1.5"
                  >
                    <Plus size={13} /> Add Choice Option
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                      Correct Answer Selection
                    </label>
                    <select
                      value={module.questions[selectedQuestionIdx].correctAnswer}
                      onChange={(e) => handleUpdateQuestion({ ...module.questions[selectedQuestionIdx], correctAnswer: e.target.value })}
                      className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
                    >
                      {module.questions[selectedQuestionIdx].options.map((opt, oIdx) => (
                        <option key={oIdx} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                      Incorrect Attempt Explanation
                    </label>
                    <input
                      type="text"
                      value={module.questions[selectedQuestionIdx].explanation}
                      onChange={(e) => handleUpdateQuestion({ ...module.questions[selectedQuestionIdx], explanation: e.target.value })}
                      className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                    />
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* AI Localization View */}
      {activeTab === "localization" && (
        <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-color-border-subtle pb-3 gap-2">
            <div>
              <h2 className="font-display font-semibold text-base text-brand-navy">
                AI Translation & Narration Engine (TTS)
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                Automatically generate translation text and speech files using localized regional accents.
              </p>
            </div>
            <div className="px-3 py-1.5 rounded bg-bg-surface border border-color-border-default text-xs font-semibold text-brand-navy shrink-0">
              Tenant Credits Balance: <span className="font-bold text-color-secondary font-mono">{creditBalance}</span> Credits
            </div>
          </div>

          {/* Translation Generator Simulator */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-xs font-bold text-brand-navy uppercase tracking-wider">1. Select Target Languages</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: "ar", label: "Arabic (Right-to-Left Layout)", region: "Gulf Accent Profile" },
                  { id: "ur", label: "Urdu (Right-to-Left Layout)", region: "Subcontinental Accents" },
                  { id: "fr", label: "French (Standard Europe)", region: "Multilingual Workforce Profile" }
                ].map((lang) => {
                  const isEnabled = module.languagesEnabled.includes(lang.id);
                  const isChecked = translationLanguages.includes(lang.id);
                  return (
                    <div
                      key={lang.id}
                      onClick={() => !isEnabled && toggleLanguageOption(lang.id)}
                      className={`p-3.5 border rounded-radius-sm flex items-center justify-between transition-default select-none ${
                        isEnabled
                          ? "bg-color-success-bg border-color-success/20 text-text-muted cursor-default"
                          : isChecked
                          ? "bg-color-secondary-bg border-color-secondary text-brand-navy cursor-pointer"
                          : "bg-bg-base hover:bg-bg-subtle border-transparent text-text-primary cursor-pointer"
                      }`}
                    >
                      <div>
                        <div className="font-bold text-xs flex items-center gap-1.5">
                          {lang.label}
                          {isEnabled && <span className="text-[10px] text-color-success font-bold font-sans flex items-center gap-0.5">(Generated)</span>}
                        </div>
                        <div className="text-[10px] text-text-muted mt-0.5">{lang.region}</div>
                      </div>
                      {isEnabled ? (
                        <Check size={16} className="text-color-success" />
                      ) : (
                        <div className={`w-4 h-4 rounded border flex items-center justify-center text-[8px] font-bold ${
                          isChecked ? "bg-color-secondary border-color-secondary text-color-text-inverse" : "border-color-border-default"
                        }`}>
                          {isChecked && "✓"}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!isGeneratingTranslation && (
                <div className="bg-bg-surface p-4 border border-color-border-subtle rounded-radius-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">Estimated pipeline cost</span>
                    <span className="text-sm font-bold text-brand-navy">{totalCost} Credits</span>
                    <span className="text-[10px] text-text-muted ms-2">(5 credits translation + 5 credits TTS accent per language)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (translationLanguages.length === 0) {
                        showToast("warning", "Select at least one language to translate.");
                        return;
                      }
                      setShowCreditConfirm(true);
                    }}
                    className="h-10 px-4 rounded-radius-md bg-brand-gold text-brand-navy font-bold text-xs shadow-sm hover:shadow-gold-glow flex items-center gap-1.5"
                  >
                    <Sparkles size={14} />
                    Run AI Generation
                  </button>
                </div>
              )}

              {/* Progress bar */}
              {isGeneratingTranslation && (
                <div className="bg-bg-surface p-5 border border-color-border-subtle rounded-radius-sm space-y-3">
                  <div className="flex justify-between items-center text-xs font-bold text-brand-navy">
                    <span className="flex items-center gap-1.5 animate-pulse">
                      <Sparkles size={14} className="text-brand-gold" />
                      Running content extraction & speech accent generation...
                    </span>
                    <span>{generationProgress}%</span>
                  </div>
                  <div className="w-full bg-color-bg-subtle h-2.5 rounded-radius-full overflow-hidden">
                    <div
                      className="bg-brand-gold h-full transition-all duration-300"
                      style={{ width: `${generationProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar metadata rules */}
            <div className="bg-bg-surface border border-color-border-subtle p-4 rounded-radius-sm space-y-3 text-xs">
              <h4 className="font-bold text-brand-navy uppercase tracking-wider text-[10px]">Fabrication Credit Rules</h4>
              <p className="text-text-muted leading-relaxed">
                EuclidPro operates a dual-layer AI pipeline mapping text overlays and Azure TTS accent soundwaves.
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-[11px] text-text-secondary font-medium">
                <li>Text translation layer: 5 credits</li>
                <li>Voice recording overlay: 5 credits</li>
                <li>Source elements are preserved</li>
                <li>Arabic/Urdu triggers RTL orientation</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Custom inline overlay modal to avoid native confirm() - compliance check */}
      {showCreditConfirm && (
        <div className="fixed inset-0 z-50 bg-brand-charcoal/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-bg-white border border-color-border-default p-6 rounded-radius-md shadow-lg max-w-sm w-full space-y-4">
            <div className="flex items-center gap-3 text-brand-gold">
              <Sparkles size={24} />
              <h3 className="font-display font-bold text-brand-navy text-sm">Approve Credit Soft Hold</h3>
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              Initiating AI generation will reserve <span className="font-bold text-brand-navy">{totalCost} credits</span> from your balance. Credits will be finalized upon successful compile.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowCreditConfirm(false)}
                className="px-3 py-1.5 text-xs font-semibold rounded border border-color-secondary text-color-secondary hover:bg-color-secondary-bg transition-default"
              >
                Go Back
              </button>
              <button
                onClick={triggerTranslationSimulation}
                className="px-3.5 py-1.5 text-xs font-semibold rounded bg-brand-gold text-brand-navy font-bold shadow-sm hover:shadow-gold-glow transition-default"
              >
                Approve & Deduct
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
