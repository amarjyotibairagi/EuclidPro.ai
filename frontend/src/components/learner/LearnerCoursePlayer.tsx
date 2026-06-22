"use client";

import React, { useState } from "react";
import { X, ArrowLeft, ArrowRight, Volume2, Info, AlertTriangle, Check } from "lucide-react";
import { TrainingModule, Slide, Question } from "../../data/modules";
import { IT1SelectionRenderer } from "../../template-system/renderers/interaction/IT1SelectionRenderer";
import type { IT1SelectionContent } from "../../template-system";

interface LearnerCoursePlayerProps {
    module: TrainingModule;
    onClose: () => void;
    onComplete: (score: number) => void;
    showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function LearnerCoursePlayer({
    module,
    onClose,
    onComplete,
    showToast
}: LearnerCoursePlayerProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [narrationPlaying, setNarrationPlaying] = useState(false);

    const totalSlides = module.slides.length;
    const totalQuestions = module.questions.length;
    const totalSteps = totalSlides + totalQuestions;

    const isSlideStep = currentIndex < totalSlides;
    const activeSlide = isSlideStep ? module.slides[currentIndex] : null;
    const activeQuestion = !isSlideStep ? module.questions[currentIndex - totalSlides] : null;

    const handleNext = () => {
        if (currentIndex < totalSteps - 1) {
            setCurrentIndex((prev) => prev + 1);
            setNarrationPlaying(false);
        } else {
            // Calculate score based on correct answers
            let correctAnswersCount = 0;
            module.questions.forEach((q) => {
                if (answers[q.id] === q.correctAnswer) {
                    correctAnswersCount += 1;
                }
            });

            const score = Math.round((correctAnswersCount / totalQuestions) * 20); // Scale to totalMarks (20)
            onComplete(score);
            showToast("success", `Congratulations! You completed ${module.title}`);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex((prev) => prev - 1);
            setNarrationPlaying(false);
        }
    };

    const toggleNarration = () => {
        setNarrationPlaying((prev) => !prev);
        if (!narrationPlaying) {
            showToast("info", "Narration voice playing (Azure TTS engine placeholder)...");
        }
    };

    // Render a slide according to its custom template type
    const renderSlideContent = (slide: Slide) => {
        switch (slide.templateId) {
            case "warning_caution":
                return (
                    <div className="flex-1 flex flex-col justify-center max-w-xl mx-auto space-y-6 text-center select-none py-6">
                        <div className="mx-auto w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 animate-pulse">
                            <AlertTriangle size={32} />
                        </div>
                        <div className="space-y-3">
                            <span className="text-[10px] font-extrabold tracking-wider uppercase text-red-500 px-2.5 py-1 bg-red-500/10 rounded-full inline-block">
                                Critical Safety Warning
                            </span>
                            <h3 className="font-display font-bold text-lg md:text-xl text-brand-navy">
                                {slide.title}
                            </h3>
                            <p className="text-xs md:text-sm text-text-secondary leading-relaxed bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle">
                                {slide.body}
                            </p>
                        </div>
                    </div>
                );

            case "checklist":
                const points = slide.body.split(". ").filter(Boolean);
                return (
                    <div className="flex-1 flex flex-col justify-center max-w-xl mx-auto space-y-6 py-6 select-none">
                        <div>
                            <span className="text-[10px] font-extrabold tracking-wider uppercase text-brand-teal px-2.5 py-1 bg-brand-teal/10 rounded-full inline-block mb-3">
                                Key Action Checklist
                            </span>
                            <h3 className="font-display font-bold text-lg md:text-xl text-brand-navy">
                                {slide.title}
                            </h3>
                        </div>
                        <div className="space-y-3">
                            {points.map((point, index) => (
                                <div key={index} className="flex gap-3 p-3.5 bg-bg-surface border border-color-border-subtle rounded-radius-md shadow-sm items-start">
                                    <span className="w-5 h-5 rounded-full bg-brand-teal text-bg-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                        {index + 1}
                                    </span>
                                    <p className="text-xs text-text-secondary leading-relaxed font-semibold">
                                        {point}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case "legal_definition_hero":
                return (
                    <div className="flex-1 flex flex-col justify-center max-w-xl mx-auto space-y-6 select-none py-6">
                        <div className="p-5 border-l-4 border-brand-gold bg-brand-gold/5 rounded-r-radius-md space-y-3">
                            <span className="text-[10px] font-extrabold tracking-wider uppercase text-brand-gold px-2.5 py-1 bg-brand-gold/10 rounded-full inline-block">
                                Regulatory Compliance Standard
                            </span>
                            <h3 className="font-display font-bold text-lg md:text-xl text-brand-navy leading-snug">
                                {slide.title}
                            </h3>
                            <p className="text-xs md:text-sm text-text-secondary leading-relaxed">
                                {slide.body}
                            </p>
                        </div>
                    </div>
                );

            default: // default single focus fallback
                return (
                    <div className="flex-1 flex flex-col justify-center max-w-xl mx-auto space-y-6 select-none py-6">
                        {slide.mediaUrl && (
                            <div className="w-full h-40 md:h-52 rounded-radius-md overflow-hidden border border-color-border-subtle relative shadow-md shrink-0">
                                {/* Dynamic training media may come from provider URLs that are not known at build time. */}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={slide.mediaUrl}
                                    alt={slide.title}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        // Fallback to demo background
                                        (e.currentTarget as HTMLImageElement).src = "/branding/Demo background.png";
                                    }}
                                />
                                <div className="absolute top-3 left-3 bg-brand-navy/85 backdrop-blur-sm text-[9px] font-bold text-bg-white uppercase tracking-wider px-2 py-0.5 rounded shadow-sm">
                                    T1 Single Focus
                                </div>
                            </div>
                        )}
                        <div className="space-y-2 text-center">
                            <h3 className="font-display font-bold text-lg md:text-xl text-brand-navy">
                                {slide.title}
                            </h3>
                            <p className="text-xs md:text-sm text-text-secondary leading-relaxed bg-bg-surface/50 p-4 rounded-radius-md border border-color-border-subtle">
                                {slide.body}
                            </p>
                        </div>
                    </div>
                );
        }
    };

    // Convert legacy Question structure to IT1SelectionContent schema
    const getIT1SelectionContent = (q: Question): IT1SelectionContent => {
        return {
            question: q.question,
            options: q.options.map((text, index) => ({
                id: `opt-${q.id}-${index}`,
                text: text,
                isCorrect: text === q.correctAnswer
            })),
            feedbackSuccess: q.explanation,
            feedbackFail: q.explanation
        };
    };

    const stepProgress = Math.round(((currentIndex + 1) / totalSteps) * 100);

    return (
        <div className="fixed inset-0 bg-brand-navy/95 backdrop-blur-md z-50 flex items-center justify-center p-4">
            {/* Mobile Player container optimized for 375px - 768px viewports */}
            <div className="bg-bg-base w-full max-w-md h-[90vh] rounded-radius-lg border border-color-border-default shadow-gold-glow flex flex-col overflow-hidden relative">

                {/* Progress Tracker Bar */}
                <div className="w-full h-1.5 bg-color-border-subtle">
                    <div
                        style={{ width: `${stepProgress}%` }}
                        className="h-full bg-brand-teal transition-all duration-300"
                    />
                </div>

                {/* Player Header */}
                <header className="p-4 border-b border-color-border-subtle bg-bg-white flex items-center justify-between shrink-0">
                    <div>
                        <span className="text-[9px] font-bold uppercase tracking-widest text-brand-teal block mb-0.5">
                            Player {currentIndex + 1} / {totalSteps} ({stepProgress}%)
                        </span>
                        <h4 className="font-display font-bold text-xs text-brand-navy line-clamp-1 max-w-[240px]">
                            {module.title}
                        </h4>
                    </div>

                    <div className="flex items-center gap-2">
                        {isSlideStep && (
                            <button
                                type="button"
                                onClick={toggleNarration}
                                className={`p-2 rounded-radius-md border transition-default ${narrationPlaying
                                        ? "bg-brand-gold/10 border-brand-gold text-brand-gold animate-bounce"
                                        : "border-color-border-default text-text-secondary hover:bg-bg-subtle"
                                    }`}
                                title="Listen to Narration"
                            >
                                <Volume2 size={14} />
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-2 rounded-radius-md border border-color-border-default text-text-muted hover:bg-bg-subtle transition-default"
                            title="Close Player"
                        >
                            <X size={14} />
                        </button>
                    </div>
                </header>

                {/* Active Content Window */}
                <main className="flex-1 overflow-y-auto p-5 bg-bg-surface flex flex-col justify-between">

                    {isSlideStep && activeSlide ? (
                        /* Render slide according to template styles */
                        renderSlideContent(activeSlide)
                    ) : activeQuestion ? (
                        /* Render active question using interactive IT1 selection template */
                        <div className="flex-1 flex flex-col justify-center">
                            <IT1SelectionRenderer
                                viewportSize="mobile"
                                content={getIT1SelectionContent(activeQuestion)}
                            />
                            {/* Overlay option capturing into state */}
                            <div className="mt-4 px-2">
                                <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">
                                    Select correct answer below to save progress:
                                </span>
                                <div className="flex flex-col gap-2">
                                    {activeQuestion.options.map((opt, idx) => {
                                        const isSelected = answers[activeQuestion.id] === opt;
                                        return (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => {
                                                    setAnswers((prev) => ({ ...prev, [activeQuestion.id]: opt }));
                                                }}
                                                className={`p-2.5 rounded-radius-md border text-left text-xs transition-default flex items-center justify-between ${isSelected
                                                        ? "bg-brand-teal/10 border-brand-teal text-brand-teal font-bold"
                                                        : "bg-bg-white border-color-border-subtle text-text-secondary hover:border-text-muted"
                                                    }`}
                                            >
                                                <span>{opt}</span>
                                                {isSelected && <Check size={12} className="text-brand-teal shrink-0" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {/* Speaker notes helper box (Trainee aid) */}
                    {isSlideStep && activeSlide?.speakerNotes && (
                        <div className="mt-4 p-3 bg-brand-navy/5 rounded-radius-md border border-brand-navy/10 flex gap-2 items-start shrink-0">
                            <Info size={14} className="text-brand-navy shrink-0 mt-0.5" />
                            <p className="text-[10px] text-text-secondary leading-relaxed">
                                <strong>Study Tip:</strong> {activeSlide.speakerNotes}
                            </p>
                        </div>
                    )}

                </main>

                {/* Player Controls Footer */}
                <footer className="p-4 border-t border-color-border-subtle bg-bg-white flex items-center justify-between gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        className="px-3.5 h-10 rounded-radius-md border border-color-border-default text-text-secondary font-bold text-xs flex items-center gap-1 hover:bg-bg-subtle transition-default disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                        <ArrowLeft size={14} />
                        <span>Prev</span>
                    </button>

                    {/* Next Button / Score Submit Trigger */}
                    <button
                        type="button"
                        onClick={handleNext}
                        disabled={!isSlideStep && !answers[activeQuestion?.id || ""]}
                        className="flex-1 bg-brand-teal text-bg-white h-10 rounded-radius-md text-xs font-bold shadow-sm hover:opacity-95 transition-default flex items-center justify-center gap-1 disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                        <span>
                            {currentIndex === totalSteps - 1 ? "Finish & Submit" : "Next Slide"}
                        </span>
                        <ArrowRight size={14} />
                    </button>
                </footer>

            </div>
        </div>
    );
}
