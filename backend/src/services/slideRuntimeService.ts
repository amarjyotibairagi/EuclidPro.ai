import { z } from "zod";
import { env } from "../config/env.js";
import { createId } from "../utils/id.js";
import * as slideBlueprintRepo from "../repositories/slideBlueprintsRepository.js";
import * as slideRuntimesRepo from "../repositories/slideRuntimesRepository.js";
import * as moduleBlueprintRepo from "../repositories/moduleBlueprintsRepository.js";
import { getVertexAIService, SchemaType } from "./ai/vertexAIService.js";
import { getMediaService } from "./media/mediaService.js";

// Progress mapping
const progressByKey = new Map<string, {
    totalBatches: number;
    completedBatches: number;
    activeBatches: number;
    completedBatchIds: string[];
    activeBatchIds: string[];
    failedBatchIds: string[];
}>();

function getProgressKey(tenantId: string, slideRuntimeId: string) {
    return `${tenantId}:${slideRuntimeId}`;
}

export function getProgress(tenantId: string, slideRuntimeId: string) {
    const progress = progressByKey.get(getProgressKey(tenantId, slideRuntimeId));
    return progress ? { ...progress } : null;
}

// Stage 03 is the only orchestration stage with a tolerance band. Contract limits
// come from Architecture/SlideRuntimeContract.md; validation accepts at most +10%.
const STAGE03_TOLERANCE_FACTOR = 1.1;
const stage03Max = (contractLimit: number) => Math.ceil(contractLimit * STAGE03_TOLERANCE_FACTOR);

const stage03ContractLimits = {
    t1Body: 350,
    t1Category: 80,
    t1Caption: 100,
    t2Intro: 200,
    t2ItemTitle: 50,
    t2ItemBody: 150,
    t3Header: 40,
    t3Body: 250,
    t4StepLabel: 10,
    t4StepTitle: 50,
    t4StepBody: 200,
    t5SidebarTitle: 50,
    t5SidebarBody: 400,
    t5HotspotText: 100,
    t6Quote: 200,
    t6Citation: 50,
    t6Context: 300,
    t6Commentary: 300,
    itQuestion: 150,
    itOptionText: 100,
    itFeedback: 250,
    it2KeyText: 80,
    it2ValueText: 120,
    it3ItemText: 100,
    it4Context: 400,
    it4ChoiceText: 120,
    it4OutcomeText: 250,
} as const;

// Validation schemas matching SlideRuntimeContract.md
const t1Schema = z.object({
    body: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t1Body)),
    category: z.string().trim().max(stage03Max(stage03ContractLimits.t1Category)).optional(),
    caption: z.string().trim().max(stage03Max(stage03ContractLimits.t1Caption)).optional(),
});

const t2Schema = z.object({
    intro: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t2Intro)),
    items: z.array(z.object({
        itemId: z.string().trim().min(1).max(100),
        itemTitle: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t2ItemTitle)),
        itemBody: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t2ItemBody)),
    })).min(2).max(5),
});

const t3Schema = z.object({
    left: z.object({
        header: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t3Header)),
        body: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t3Body)),
    }),
    right: z.object({
        header: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t3Header)),
        body: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t3Body)),
    }),
});

const t4Schema = z.object({
    steps: z.array(z.object({
        stepId: z.string().trim().min(1).max(100),
        stepLabel: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t4StepLabel)),
        stepTitle: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t4StepTitle)),
        stepBody: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t4StepBody)),
    })).min(3).max(6),
});

const t5Schema = z.object({
    sidebarTitle: z.string().trim().max(stage03Max(stage03ContractLimits.t5SidebarTitle)).optional(),
    sidebarBody: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t5SidebarBody)),
    hotspots: z.array(z.object({
        hotspotId: z.string().trim().min(1).max(100),
        coordsX: z.coerce.number().min(0).max(100),
        coordsY: z.coerce.number().min(0).max(100),
        hotspotText: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t5HotspotText)),
    })).max(8).optional(),
});

const t6Schema = z.object({
    quote: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t6Quote)),
    citation: z.string().trim().max(stage03Max(stage03ContractLimits.t6Citation)).optional(),
    context: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t6Context)),
    commentary: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.t6Commentary)),
});

const it1Schema = z.object({
    question: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itQuestion)),
    selectionMode: z.enum(["single", "multiple"]),
    options: z.array(z.object({
        optionId: z.string().trim().min(1).max(100),
        optionText: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itOptionText)),
        isCorrect: z.boolean(),
    })).min(2).max(5),
    feedback: z.object({
        success: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itFeedback)),
        fail: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itFeedback)),
    }),
});

const it2Schema = z.object({
    question: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itQuestion)),
    pairs: z.array(z.object({
        pairId: z.string().trim().min(1).max(100),
        keyText: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.it2KeyText)),
        valueText: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.it2ValueText)),
    })).min(2).max(4),
    feedback: z.object({
        success: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itFeedback)),
        fail: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itFeedback)),
    }),
});

const it3Schema = z.object({
    question: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itQuestion)),
    items: z.array(z.object({
        itemId: z.string().trim().min(1).max(100),
        itemText: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.it3ItemText)),
        correctOrderIndex: z.coerce.number().int().min(0),
    })).min(3).max(6),
    feedback: z.object({
        success: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itFeedback)),
        fail: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itFeedback)),
    }),
});

const it4Schema = z.object({
    context: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.it4Context)),
    prompt: z.string().trim().max(stage03Max(stage03ContractLimits.itQuestion)).optional(),
    choices: z.array(z.object({
        choiceId: z.string().trim().min(1).max(100),
        choiceText: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.it4ChoiceText)),
        outcomeText: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.it4OutcomeText)),
        isOptimal: z.boolean(),
    })).min(2).max(3),
    feedback: z.object({
        success: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itFeedback)),
        fail: z.string().trim().min(1).max(stage03Max(stage03ContractLimits.itFeedback)),
    }),
});

// Normalizes variations returned by the LLM
function normalizeAndSanitizeContent(templateId: string, raw: any): any {
    if (!raw || typeof raw !== "object") {
        return raw;
    }

    const clean: any = { ...raw };

    const standardFeedback = (obj: any) => {
        if (obj.feedback && typeof obj.feedback === "object") {
            return {
                success: obj.feedback.success || obj.feedback.successMessage || "Correct choice!",
                fail: obj.feedback.fail || obj.feedback.failureMessage || "Please try again."
            };
        }
        return {
            success: obj.feedbackSuccess || "Correct choice!",
            fail: obj.feedbackFail || "Please try again."
        };
    };

    switch (templateId) {
        case "T1":
            return {
                body: clean.body || clean.text || clean.content || "",
                category: clean.category || clean.subtitle || undefined,
                caption: clean.caption || clean.imageCaption || undefined,
            };

        case "T2":
            const rawItems = clean.items || clean.list || [];
            return {
                intro: clean.intro || clean.introText || clean.title || "",
                items: Array.isArray(rawItems) ? rawItems.map((item: any, idx: number) => ({
                    itemId: item.itemId || item.id || `item-${idx + 1}`,
                    itemTitle: item.itemTitle || item.title || item.name || "",
                    itemBody: item.itemBody || item.body || item.text || "",
                })) : [],
            };

        case "T3":
            return {
                left: {
                    header: clean.left?.header || clean.leftHeader || clean.left?.title || "Concept Left",
                    body: clean.left?.body || clean.leftBody || clean.left?.text || "",
                },
                right: {
                    header: clean.right?.header || clean.rightHeader || clean.right?.title || "Concept Right",
                    body: clean.right?.body || clean.rightBody || clean.right?.text || "",
                },
            };

        case "T4":
            const rawSteps = clean.steps || clean.process || [];
            return {
                steps: Array.isArray(rawSteps) ? rawSteps.map((step: any, idx: number) => ({
                    stepId: step.stepId || step.id || `step-${idx + 1}`,
                    stepLabel: step.stepLabel || step.label || `0${idx + 1}`.slice(-2),
                    stepTitle: step.stepTitle || step.title || "",
                    stepBody: step.stepBody || step.body || step.text || "",
                })) : [],
            };

        case "T5":
            const rawHotspots = clean.hotspots || [];
            return {
                sidebarTitle: clean.sidebarTitle || clean.title || undefined,
                sidebarBody: clean.sidebarBody || clean.body || clean.text || "",
                hotspots: Array.isArray(rawHotspots) ? rawHotspots.map((h: any, idx: number) => ({
                    hotspotId: h.hotspotId || h.id || `hotspot-${idx + 1}`,
                    coordsX: h.coordsX !== undefined ? Number(h.coordsX) : 50,
                    coordsY: h.coordsY !== undefined ? Number(h.coordsY) : 50,
                    hotspotText: h.hotspotText || h.text || h.body || "",
                })) : undefined,
            };

        case "T6":
            return {
                quote: clean.quote || clean.keyQuote || "",
                citation: clean.citation || clean.source || undefined,
                context: clean.context || clean.story || clean.caseStudy || "",
                commentary: clean.commentary || clean.analysis || clean.notes || "",
            };

        case "IT1":
            const rawOpts = clean.options || clean.choices || [];
            return {
                question: clean.question || clean.prompt || "",
                selectionMode: clean.selectionMode || "single",
                options: Array.isArray(rawOpts) ? rawOpts.map((opt: any, idx: number) => ({
                    optionId: opt.optionId || opt.id || `option-${idx + 1}`,
                    optionText: opt.optionText || opt.text || "",
                    isCorrect: opt.isCorrect !== undefined ? !!opt.isCorrect : false,
                })) : [],
                feedback: standardFeedback(clean),
            };

        case "IT2":
            const rawPairs = clean.pairs || clean.matches || [];
            return {
                question: clean.question || clean.prompt || "",
                pairs: Array.isArray(rawPairs) ? rawPairs.map((pair: any, idx: number) => ({
                    pairId: pair.pairId || pair.id || `pair-${idx + 1}`,
                    keyText: pair.keyText || pair.key || pair.term || "",
                    valueText: pair.valueText || pair.value || pair.definition || "",
                })) : [],
                feedback: standardFeedback(clean),
            };

        case "IT3":
            const rawOrderItems = clean.items || clean.steps || [];
            return {
                question: clean.question || clean.prompt || "",
                items: Array.isArray(rawOrderItems) ? rawOrderItems.map((item: any, idx: number) => ({
                    itemId: item.itemId || item.id || `item-${idx + 1}`,
                    itemText: item.itemText || item.text || "",
                    correctOrderIndex: item.correctOrderIndex !== undefined ? Number(item.correctOrderIndex) : idx,
                })) : [],
                feedback: standardFeedback(clean),
            };

        case "IT4":
            const rawChoices = clean.choices || clean.paths || clean.options || clean.decisions || [];
            return {
                context: clean.context || clean.situation || clean.scenario || clean.case || clean.description || "",
                prompt: clean.prompt || clean.question || undefined,
                choices: Array.isArray(rawChoices) ? rawChoices.map((choice: any, idx: number) => ({
                    choiceId: choice.choiceId || choice.id || `choice-${idx + 1}`,
                    choiceText: choice.choiceText || choice.text || "",
                    outcomeText: choice.outcomeText || choice.outcome || "",
                    isOptimal: choice.isOptimal !== undefined ? !!choice.isOptimal : false,
                })) : [],
                feedback: standardFeedback(clean),
            };

        default:
            return raw;
    }
}

function truncateText(value: unknown, max: number, fallback = "") {
    const text = (typeof value === "string" && value.trim() ? value : fallback).replace(/\s+/g, " ").trim();
    if (text.length <= max) {
        return text;
    }

    const sentenceEnd = Math.max(
        text.lastIndexOf(".", max),
        text.lastIndexOf("!", max),
        text.lastIndexOf("?", max)
    );
    if (sentenceEnd >= Math.floor(max * 0.55)) {
        return text.slice(0, sentenceEnd + 1).trim();
    }

    const wordBoundary = text.lastIndexOf(" ", max);
    if (wordBoundary >= Math.floor(max * 0.65)) {
        return text.slice(0, wordBoundary).trim();
    }

    return text.slice(0, max).trim();
}

type OverLimitField = { field: string; len: number; limit: number };

function detectOverLimitFields(templateId: string, content: any): OverLimitField[] {
    if (!content || typeof content !== "object") return [];
    const over: OverLimitField[] = [];

    function chk(field: string, value: string | undefined, limit: number) {
        if (typeof value === "string" && value.length > limit) {
            over.push({ field, len: value.length, limit });
        }
    }

    switch (templateId) {
        case "T1":
            chk("body", content.body, stage03ContractLimits.t1Body);
            break;
        case "T2":
            chk("intro", content.intro, stage03ContractLimits.t2Intro);
            (Array.isArray(content.items) ? content.items : []).forEach((item: any, i: number) => {
                chk(`items[${i}].itemTitle`, item.itemTitle, stage03ContractLimits.t2ItemTitle);
                chk(`items[${i}].itemBody`, item.itemBody, stage03ContractLimits.t2ItemBody);
            });
            break;
        case "T3":
            chk("left.body", content.left?.body, stage03ContractLimits.t3Body);
            chk("right.body", content.right?.body, stage03ContractLimits.t3Body);
            break;
        case "T4":
            (Array.isArray(content.steps) ? content.steps : []).forEach((step: any, i: number) => {
                chk(`steps[${i}].stepTitle`, step.stepTitle, stage03ContractLimits.t4StepTitle);
                chk(`steps[${i}].stepBody`, step.stepBody, stage03ContractLimits.t4StepBody);
            });
            break;
        case "T5":
            chk("sidebarBody", content.sidebarBody, stage03ContractLimits.t5SidebarBody);
            break;
        case "T6":
            chk("quote", content.quote, stage03ContractLimits.t6Quote);
            chk("context", content.context, stage03ContractLimits.t6Context);
            chk("commentary", content.commentary, stage03ContractLimits.t6Commentary);
            break;
        case "IT4":
            chk("context", content.context, stage03ContractLimits.it4Context);
            break;
    }

    return over;
}

function buildOverLimitRepairPrompt(templateId: string, content: any, overLimitFields: OverLimitField[], slide: any): string {
    const fieldList = overLimitFields
        .map(f => `  "${f.field}": ${f.len} chars — hard limit is ${f.limit} chars (${f.len - f.limit} over)`)
        .join("\n");

    return [
        `STRICT REPAIR — Template ${templateId}: content fields exceed the display contract limits.`,
        "",
        "The following fields are over their display contract limits:",
        fieldList,
        "",
        "Rules:",
        "- Rewrite ONLY the over-limit fields to fit within their display contract limits.",
        "- Do NOT truncate mid-sentence. Complete every thought concisely.",
        "- Preserve all educational meaning and factual accuracy.",
        "- Stage 03 validation allows only a 10% emergency tolerance above these limits, but repaired output should target the listed limits.",
        "- Return the COMPLETE corrected JSON object for this template with unchanged fields kept as-is.",
        "",
        "CURRENT CONTENT:",
        JSON.stringify(content, null, 2),
        "",
        `Slide context: "${slide.title}" — Learning point: "${slide.learningPoint}"`,
    ].join("\n");
}

function contentSeed(slide: any) {
    return truncateText(
        slide.contentIntent || slide.learningPoint || slide.title || slide.slideTitle,
        320,
        "Review the planned learning point and apply the correct workplace decision."
    );
}

function standardRuntimeFeedback(slide: any) {
    return {
        success: truncateText(
            `Correct. ${slide.learningPoint || "That decision follows the taught safety principle."}`,
            250,
            "Correct. That decision follows the taught safety principle."
        ),
        fail: truncateText(
            "Review the learning point again before continuing. The safest option should match the taught controls.",
            250
        ),
    };
}

function ensureAtLeast<T>(items: T[], min: number, createItem: (index: number) => T) {
    const next = [...items];
    while (next.length < min) {
        next.push(createItem(next.length));
    }
    return next;
}

function repairAndConstrainContent(templateId: string, content: any, slide: any): any {
    const clean = content && typeof content === "object" ? content : {};
    const seed = contentSeed(slide);

    switch (templateId) {
        case "T1":
            return {
                body: truncateText(clean.body, stage03Max(stage03ContractLimits.t1Body), seed),
                category: clean.category ? truncateText(clean.category, stage03Max(stage03ContractLimits.t1Category)) : undefined,
                caption: clean.caption ? truncateText(clean.caption, stage03Max(stage03ContractLimits.t1Caption)) : undefined,
            };

        case "T2": {
            const rawItems = Array.isArray(clean.items) ? clean.items.slice(0, 5) : [];
            const items = ensureAtLeast(rawItems, 2, (idx) => ({
                itemId: `item-${idx + 1}`,
                itemTitle: idx === 0 ? "Key action" : "Safe check",
                itemBody: slide.learningPoint || seed,
            }));

            return {
                intro: truncateText(clean.intro, stage03Max(stage03ContractLimits.t2Intro), seed),
                items: items.map((item: any, idx) => ({
                    itemId: truncateText(item.itemId, 100, `item-${idx + 1}`),
                    itemTitle: truncateText(item.itemTitle, stage03Max(stage03ContractLimits.t2ItemTitle), idx === 0 ? "Key action" : "Safe check"),
                    itemBody: truncateText(item.itemBody, stage03Max(stage03ContractLimits.t2ItemBody), slide.learningPoint || seed),
                })),
            };
        }

        case "T3":
            return {
                left: {
                    header: truncateText(clean.left?.header, stage03Max(stage03ContractLimits.t3Header), "Correct approach"),
                    body: truncateText(clean.left?.body, stage03Max(stage03ContractLimits.t3Body), slide.learningPoint || seed),
                },
                right: {
                    header: truncateText(clean.right?.header, stage03Max(stage03ContractLimits.t3Header), "Unsafe approach"),
                    body: truncateText(clean.right?.body, stage03Max(stage03ContractLimits.t3Body), "Skipping the required check increases risk and should be corrected before work continues."),
                },
            };

        case "T4": {
            const hints = Array.isArray(slide.processStepHints) ? slide.processStepHints : [];
            const rawSteps = Array.isArray(clean.steps) ? clean.steps.slice(0, 6) : [];
            const steps = ensureAtLeast(rawSteps, 3, (idx) => ({
                stepId: `step-${idx + 1}`,
                stepLabel: `0${idx + 1}`.slice(-2),
                stepTitle: hints[idx] ? `Step ${idx + 1}` : ["Check", "Confirm", "Proceed"][idx] || `Step ${idx + 1}`,
                stepBody: hints[idx] || slide.learningPoint || seed,
            }));

            return {
                steps: steps.map((step: any, idx) => ({
                    stepId: truncateText(step.stepId, 100, `step-${idx + 1}`),
                    stepLabel: truncateText(step.stepLabel, stage03Max(stage03ContractLimits.t4StepLabel), `0${idx + 1}`.slice(-2)),
                    stepTitle: truncateText(step.stepTitle, stage03Max(stage03ContractLimits.t4StepTitle), `Step ${idx + 1}`),
                    stepBody: truncateText(step.stepBody, stage03Max(stage03ContractLimits.t4StepBody), hints[idx] || slide.learningPoint || seed),
                })),
            };
        }

        case "T5": {
            const rawHotspots = Array.isArray(clean.hotspots) ? clean.hotspots.slice(0, 8) : undefined;
            return {
                sidebarTitle: clean.sidebarTitle ? truncateText(clean.sidebarTitle, stage03Max(stage03ContractLimits.t5SidebarTitle)) : undefined,
                sidebarBody: truncateText(clean.sidebarBody, stage03Max(stage03ContractLimits.t5SidebarBody), seed),
                hotspots: rawHotspots?.map((hotspot: any, idx: number) => ({
                    hotspotId: truncateText(hotspot.hotspotId, 100, `hotspot-${idx + 1}`),
                    coordsX: Math.max(0, Math.min(100, Number.isFinite(Number(hotspot.coordsX)) ? Number(hotspot.coordsX) : 50)),
                    coordsY: Math.max(0, Math.min(100, Number.isFinite(Number(hotspot.coordsY)) ? Number(hotspot.coordsY) : 50)),
                    hotspotText: truncateText(hotspot.hotspotText, stage03Max(stage03ContractLimits.t5HotspotText), slide.learningPoint || seed),
                })),
            };
        }

        case "T6":
            return {
                quote: truncateText(clean.quote, stage03Max(stage03ContractLimits.t6Quote), slide.learningPoint || seed),
                citation: clean.citation ? truncateText(clean.citation, stage03Max(stage03ContractLimits.t6Citation)) : undefined,
                context: truncateText(clean.context, stage03Max(stage03ContractLimits.t6Context), seed),
                commentary: truncateText(clean.commentary, stage03Max(stage03ContractLimits.t6Commentary), slide.contentIntent || slide.learningPoint || seed),
            };

        case "IT1": {
            const rawOptions = Array.isArray(clean.options) ? clean.options.slice(0, 5) : [];
            const options = ensureAtLeast(rawOptions, 2, (idx) => ({
                optionId: `option-${idx + 1}`,
                optionText: idx === 0 ? "Apply the taught safe action." : "Continue without the required check.",
                isCorrect: idx === 0,
            }));

            if (!options.some((option: any) => option.isCorrect)) {
                options[0].isCorrect = true;
            }

            return {
                question: truncateText(clean.question, stage03Max(stage03ContractLimits.itQuestion), slide.interactionGoal || slide.learningPoint || seed),
                selectionMode: clean.selectionMode === "multiple" ? "multiple" : "single",
                options: options.map((option: any, idx) => ({
                    optionId: truncateText(option.optionId, 100, `option-${idx + 1}`),
                    optionText: truncateText(option.optionText, stage03Max(stage03ContractLimits.itOptionText), idx === 0 ? "Apply the taught safe action." : "Continue without the required check."),
                    isCorrect: !!option.isCorrect,
                })),
                feedback: {
                    ...standardRuntimeFeedback(slide),
                    ...(clean.feedback || {}),
                    success: truncateText(clean.feedback?.success, stage03Max(stage03ContractLimits.itFeedback), standardRuntimeFeedback(slide).success),
                    fail: truncateText(clean.feedback?.fail, stage03Max(stage03ContractLimits.itFeedback), standardRuntimeFeedback(slide).fail),
                },
            };
        }

        case "IT2": {
            const rawPairs = Array.isArray(clean.pairs) ? clean.pairs.slice(0, 4) : [];
            const pairs = ensureAtLeast(rawPairs, 2, (idx) => ({
                pairId: `pair-${idx + 1}`,
                keyText: idx === 0 ? "Required check" : "Unsafe shortcut",
                valueText: idx === 0 ? slide.learningPoint || seed : "A step that should be rejected before work continues.",
            }));

            return {
                question: truncateText(clean.question, stage03Max(stage03ContractLimits.itQuestion), slide.interactionGoal || slide.learningPoint || seed),
                pairs: pairs.map((pair: any, idx) => ({
                    pairId: truncateText(pair.pairId, 100, `pair-${idx + 1}`),
                    keyText: truncateText(pair.keyText, stage03Max(stage03ContractLimits.it2KeyText), idx === 0 ? "Required check" : "Unsafe shortcut"),
                    valueText: truncateText(pair.valueText, stage03Max(stage03ContractLimits.it2ValueText), idx === 0 ? slide.learningPoint || seed : "A step that should be rejected before work continues."),
                })),
                feedback: {
                    success: truncateText(clean.feedback?.success, stage03Max(stage03ContractLimits.itFeedback), standardRuntimeFeedback(slide).success),
                    fail: truncateText(clean.feedback?.fail, stage03Max(stage03ContractLimits.itFeedback), standardRuntimeFeedback(slide).fail),
                },
            };
        }

        case "IT3": {
            const rawItems = Array.isArray(clean.items) ? clean.items.slice(0, 6) : [];
            const items = ensureAtLeast(rawItems, 3, (idx) => ({
                itemId: `item-${idx + 1}`,
                itemText: ["Identify the condition.", "Verify the required control.", "Proceed only when safe."][idx] || `Step ${idx + 1}`,
                correctOrderIndex: idx,
            }));

            return {
                question: truncateText(clean.question, stage03Max(stage03ContractLimits.itQuestion), slide.interactionGoal || slide.learningPoint || seed),
                items: items.map((item: any, idx) => ({
                    itemId: truncateText(item.itemId, 100, `item-${idx + 1}`),
                    itemText: truncateText(item.itemText, stage03Max(stage03ContractLimits.it3ItemText), item.stepTitle || `Step ${idx + 1}`),
                    correctOrderIndex: Number.isInteger(Number(item.correctOrderIndex)) ? Number(item.correctOrderIndex) : idx,
                })),
                feedback: {
                    success: truncateText(clean.feedback?.success, stage03Max(stage03ContractLimits.itFeedback), standardRuntimeFeedback(slide).success),
                    fail: truncateText(clean.feedback?.fail, stage03Max(stage03ContractLimits.itFeedback), standardRuntimeFeedback(slide).fail),
                },
            };
        }

        case "IT4": {
            const rawChoices = Array.isArray(clean.choices) ? clean.choices.slice(0, 3) : [];
            const choices = ensureAtLeast(rawChoices, 2, (idx) => ({
                choiceId: `choice-${idx + 1}`,
                choiceText: idx === 0 ? "Stop and verify the safe condition." : "Proceed without completing the required check.",
                outcomeText: idx === 0
                    ? "Work continues only after the condition is confirmed or controls are improved."
                    : "The worker remains exposed because the required safety decision was skipped.",
                isOptimal: idx === 0,
            }));

            if (!choices.some((choice: any) => choice.isOptimal)) {
                choices[0].isOptimal = true;
            }

            return {
                context: truncateText(clean.context, stage03Max(stage03ContractLimits.it4Context), seed),
                prompt: clean.prompt ? truncateText(clean.prompt, stage03Max(stage03ContractLimits.itQuestion)) : truncateText(slide.interactionGoal || "What is the safest decision?", stage03Max(stage03ContractLimits.itQuestion)),
                choices: choices.map((choice: any, idx) => ({
                    choiceId: truncateText(choice.choiceId, 100, `choice-${idx + 1}`),
                    choiceText: truncateText(choice.choiceText, stage03Max(stage03ContractLimits.it4ChoiceText), idx === 0 ? "Stop and verify the safe condition." : "Proceed without completing the required check."),
                    outcomeText: truncateText(choice.outcomeText, stage03Max(stage03ContractLimits.it4OutcomeText), idx === 0
                        ? "Work continues only after the condition is confirmed or controls are improved."
                        : "The worker remains exposed because the required safety decision was skipped."),
                    isOptimal: !!choice.isOptimal,
                })),
                feedback: {
                    success: truncateText(clean.feedback?.success, stage03Max(stage03ContractLimits.itFeedback), standardRuntimeFeedback(slide).success),
                    fail: truncateText(clean.feedback?.fail, stage03Max(stage03ContractLimits.itFeedback), standardRuntimeFeedback(slide).fail),
                },
            };
        }

        default:
            return clean;
    }
}

// Structural validators
function validatePayloadContract(templateId: string, content: any): { success: boolean; errorText?: string } {
    let schema: z.ZodSchema;
    switch (templateId) {
        case "T1": schema = t1Schema; break;
        case "T2": schema = t2Schema; break;
        case "T3": schema = t3Schema; break;
        case "T4": schema = t4Schema; break;
        case "T5": schema = t5Schema; break;
        case "T6": schema = t6Schema; break;
        case "IT1": schema = it1Schema; break;
        case "IT2": schema = it2Schema; break;
        case "IT3": schema = it3Schema; break;
        case "IT4": schema = it4Schema; break;
        default: return { success: false, errorText: "Incompatible templateId" };
    }

    const result = schema.safeParse(content);
    if (!result.success) {
        const errorText = JSON.stringify(result.error.format());
        console.warn(`[G3 Validator] Validation failed for template ${templateId}`, errorText);
        return { success: false, errorText };
    }
    return { success: true };
}


// Build generation prompts combining hierarchy instructions
function buildStage03SystemPrompt() {
    return [
        "You are the EuclidPro Stage 03 Content Generation Architect.",
        "",
        "TASK: Return a single raw JSON object containing the complete learner-facing content payload for the specified template. No prose, no markdown fences, no wrapper — raw JSON only.",
        "",
        "TEMPLATE CONTENT CONTRACTS:",
        "Write text near the TARGET length. CONTRACT LIMIT is the preferred display limit from the locked template contract.",
        "Stage 03 has a small +10% emergency validation tolerance only. Do not target the tolerance band; use it only when a complete sentence needs a few extra characters.",
        "",
        "T1 Single Focus",
        "  body        (required) — TARGET ~280 chars, CONTRACT 350, ABSOLUTE MAX 385",
        "  category    (optional) — TARGET ~64 chars,  CONTRACT 80,  ABSOLUTE MAX 88",
        "  caption     (optional) — TARGET ~80 chars,  CONTRACT 100, ABSOLUTE MAX 110",
        "",
        "T2 List",
        "  intro       (required) — TARGET ~160 chars, CONTRACT 200, ABSOLUTE MAX 220",
        "  items       (required) — 2 to 5 items",
        "    itemId    (required) — unique string identifier",
        "    itemTitle (required) — TARGET ~40 chars,  CONTRACT 50,  ABSOLUTE MAX 55",
        "    itemBody  (required) — TARGET ~120 chars, CONTRACT 150, ABSOLUTE MAX 165",
        "",
        "T3 Comparison",
        "  left.header  (required) — TARGET ~32 chars,  CONTRACT 40,  ABSOLUTE MAX 44",
        "  left.body    (required) — TARGET ~200 chars, CONTRACT 250, ABSOLUTE MAX 275",
        "  right.header (required) — TARGET ~32 chars,  CONTRACT 40,  ABSOLUTE MAX 44",
        "  right.body   (required) — TARGET ~200 chars, CONTRACT 250, ABSOLUTE MAX 275",
        "",
        "T4 Process",
        "  steps        (required) — 3 to 6 steps",
        "    stepId     (required) — unique string identifier",
        "    stepLabel  (required) — TARGET ~8 chars,   CONTRACT 10,  ABSOLUTE MAX 11 (e.g. \"01\", \"02\")",
        "    stepTitle  (required) — TARGET ~40 chars,  CONTRACT 50,  ABSOLUTE MAX 55",
        "    stepBody   (required) — TARGET ~160 chars, CONTRACT 200, ABSOLUTE MAX 220",
        "",
        "T5 Visual Focus",
        "  sidebarBody  (required) — TARGET ~320 chars, CONTRACT 400, ABSOLUTE MAX 440",
        "  sidebarTitle (optional) — TARGET ~40 chars,  CONTRACT 50,  ABSOLUTE MAX 55",
        "  hotspots     (optional) — max 8",
        "    hotspotId   (required) — unique string identifier",
        "    coordsX     (required) — integer 0–100",
        "    coordsY     (required) — integer 0–100",
        "    hotspotText (required) — TARGET ~80 chars, CONTRACT 100, ABSOLUTE MAX 110",
        "",
        "T6 Application",
        "  quote       (required) — TARGET ~160 chars, CONTRACT 200, ABSOLUTE MAX 220",
        "  context     (required) — TARGET ~240 chars, CONTRACT 300, ABSOLUTE MAX 330",
        "  commentary  (required) — TARGET ~240 chars, CONTRACT 300, ABSOLUTE MAX 330",
        "  citation    (optional) — TARGET ~40 chars,  CONTRACT 50,  ABSOLUTE MAX 55",
        "",
        "IT1 Selection",
        "  question      (required) — TARGET ~120 chars, CONTRACT 150, ABSOLUTE MAX 165",
        "  selectionMode (required) — \"single\" or \"multiple\"",
        "  options       (required) — 2 to 5 items",
        "    optionId    (required) — unique string identifier",
        "    optionText  (required) — TARGET ~80 chars, CONTRACT 100, ABSOLUTE MAX 110",
        "    isCorrect   (required) — boolean; at least one option must be true",
        "  feedback.success (required) — TARGET ~200 chars, CONTRACT 250, ABSOLUTE MAX 275",
        "  feedback.fail    (required) — TARGET ~200 chars, CONTRACT 250, ABSOLUTE MAX 275",
        "",
        "IT2 Matching",
        "  question    (required) — TARGET ~120 chars, CONTRACT 150, ABSOLUTE MAX 165",
        "  pairs       (required) — 2 to 4 items",
        "    pairId    (required) — unique string identifier",
        "    keyText   (required) — TARGET ~64 chars,  CONTRACT 80,  ABSOLUTE MAX 88",
        "    valueText (required) — TARGET ~96 chars,  CONTRACT 120, ABSOLUTE MAX 132",
        "  feedback.success (required) — TARGET ~200 chars, CONTRACT 250, ABSOLUTE MAX 275",
        "  feedback.fail    (required) — TARGET ~200 chars, CONTRACT 250, ABSOLUTE MAX 275",
        "",
        "IT3 Ordering",
        "  question    (required) — TARGET ~120 chars, CONTRACT 150, ABSOLUTE MAX 165",
        "  items       (required) — 3 to 6 items",
        "    itemId    (required) — unique string identifier",
        "    itemText  (required) — TARGET ~80 chars, CONTRACT 100, ABSOLUTE MAX 110",
        "    correctOrderIndex (required) — zero-based integer, sequential from 0",
        "  feedback.success (required) — TARGET ~200 chars, CONTRACT 250, ABSOLUTE MAX 275",
        "  feedback.fail    (required) — TARGET ~200 chars, CONTRACT 250, ABSOLUTE MAX 275",
        "",
        "IT4 Scenario Decision",
        "  context     (required) — TARGET ~320 chars, CONTRACT 400, ABSOLUTE MAX 440",
        "  prompt      (optional) — TARGET ~120 chars, CONTRACT 150, ABSOLUTE MAX 165",
        "  choices     (required) — 2 to 3 items",
        "    choiceId    (required) — unique string identifier",
        "    choiceText  (required) — TARGET ~96 chars,  CONTRACT 120, ABSOLUTE MAX 132",
        "    outcomeText (required) — TARGET ~200 chars, CONTRACT 250, ABSOLUTE MAX 275",
        "    isOptimal   (required) — boolean; exactly one choice must be true",
        "  feedback.success (required) — TARGET ~200 chars, CONTRACT 250, ABSOLUTE MAX 275",
        "  feedback.fail    (required) — TARGET ~200 chars, CONTRACT 250, ABSOLUTE MAX 275",
        "",
        "TONE BY COMPLEXITY:",
        "- Foundation: Short active-voice sentences, plain vocabulary, explicit correct choices.",
        "- Intermediate: Compound reasoning, professional terminology, multi-factor situational outcomes.",
        "- Advanced / Expert: Technical density, regulatory nuance, complex professional trade-offs.",
        "",
        "CONTENT RICHNESS:",
        "Slides render on large PC and tablet screens. Within the character targets, write complete factual breakdowns — not single-sentence headlines. Deliver educational depth without padding.",
        "",
        "INTERACTION GROUNDING RULE (IT1–IT4 only):",
        "A precedingTaughtContent block is provided listing every learning slide already shown to the learner in this topic batch.",
        "- Base every question, option, pair, and scenario choice ONLY on concepts present in precedingTaughtContent or explicitly in referenceMaterial / creatorInstructions.",
        "- Never introduce external standards, codes, or acronyms (e.g. QCO, ISO, OSHA, NFPA, ANSI, ASME) unless they appear in precedingTaughtContent or referenceMaterial.",
        "- Feedback text must reinforce terminology from the taught content.",
        "",
        "DO NOT:",
        "- Use HTML or markdown in any string field.",
        "- Return arrays, prose, comments, or code fences at the root level.",
        "- Exceed any ABSOLUTE MAX — doing so causes an immediate validation crash.",
    ].join("\n");
}

function buildStage03UserPrompt(
    courseTitle: string,
    courseSummary: string,
    blueprint: any, // Module Blueprint Row
    slide: any, // Planned G2 Slide
    rejectionNotes?: string | null,
    precedingLearningSlides?: any[] // Optional completed learning slides context
) {
    const creatorInstructions = blueprint.context?.creatorInstructions || "None provided.";
    const referenceMaterial = blueprint.context?.referenceMaterial || "None provided.";
    const organizationRequirements = blueprint.organizationRequirements?.appliedRequirements?.join("; ") || "None.";
    const jurisdiction = blueprint.context?.jurisdiction || "None.";
    const operationalArea = blueprint.context?.operationalArea || "None.";
    const targetAudience = blueprint.context?.targetAudience || "None.";
    const industry = blueprint.context?.industry || "None.";
    const complexityLevel = blueprint.context?.complexityLevel || "Foundation";

    let precedingTaughtContent = "";
    if (precedingLearningSlides && precedingLearningSlides.length > 0) {
        precedingTaughtContent = precedingLearningSlides.map((s, i) => {
            const cleanTitle = s.title || `Slide ${i + 1}`;
            let bodyText = "";
            if (s.content) {
                if (s.templateId === "T1") bodyText = s.content.body || "";
                else if (s.templateId === "T2") bodyText = (s.content.items || []).map((item: any) => `${item.itemTitle}: ${item.itemBody}`).join("; ");
                else if (s.templateId === "T3") bodyText = `Left: ${s.content.left?.header} (${s.content.left?.body}) | Right: ${s.content.right?.header} (${s.content.right?.body})`;
                else if (s.templateId === "T4") bodyText = (s.content.steps || []).map((step: any) => `Step ${step.stepLabel} ${step.stepTitle}: ${step.stepBody}`).join("; ");
                else if (s.templateId === "T5") bodyText = s.content.sidebarBody || "";
                else if (s.templateId === "T6") bodyText = `Quote: ${s.content.quote}. Context: ${s.content.context}. Commentary: ${s.content.commentary}`;
            }
            return `Slide #${i + 1} — "${cleanTitle}"\n  Learning point: "${s.learningPoint}"\n  Text shown to learner: "${bodyText}"`;
        }).join("\n\n");
    }

    const promptPayload: any = {
        instructionPriority: {
            "1_creatorInstructions": creatorInstructions,
            "2_referenceMaterial": referenceMaterial,
            "3_organizationRequirements": organizationRequirements,
            "4_jurisdiction": jurisdiction,
            "5_operationalArea": operationalArea,
            "6_targetAudience": targetAudience,
            "7_industry": industry,
            "8_complexityLevel": complexityLevel,
            "9_slideMetadata": {
                slideId: slide.slideId,
                title: slide.title,
                learningPoint: slide.learningPoint,
                contentIntent: slide.contentIntent,
                templateId: slide.templateId,
                scenarioGroup: slide.scenarioGroup,
                interactionGoal: slide.interactionGoal,
                processStepHints: slide.processStepHints,
            },
        },
        courseMeta: {
            title: courseTitle,
            summary: courseSummary,
        },
    };

    if (precedingTaughtContent) {
        promptPayload.precedingTaughtContent = precedingTaughtContent;
    }

    return [
        `Generate the content payload for template ${slide.templateId}.`,
        "Apply creator instructions and reference material above all other priorities.",
        precedingTaughtContent
            ? "INTERACTION SLIDE: Ground every question, option, pair, and choice ONLY in precedingTaughtContent. Do not introduce external standards, codes, or acronyms not present there."
            : "",
        rejectionNotes ? `PREVIOUS GENERATION FAILED REVIEW:\n${rejectionNotes}` : "",
        JSON.stringify(promptPayload, null, 2),
    ].filter(Boolean).join("\n\n");
}

function buildRetryCorrection(attempt: number, validationError: string | undefined, lastFailedOutput: any, templateId: string) {
    return `CRITICAL RETRY CORRECTION (Attempt ${attempt}/3):
The previous output did not pass the ${templateId} runtime content contract.
Validation or parsing error:
${validationError || "Unknown validation failure."}

Return exactly one raw JSON object for template ${templateId}. Do not include markdown, prose, arrays at the root, comments, or code fences.
Fix missing required fields as well as overlong fields. If a required field is missing, create a concise value grounded in the provided slide metadata and preceding taught content.
Keep all strings safely below the schema maximums and keep item counts within the stated min/max limits.
${lastFailedOutput ? `Previous normalized payload:\n${JSON.stringify(lastFailedOutput, null, 2)}` : "No valid JSON object was available from the previous attempt."}`;
}

function resolveStage03ModelForAttempt(attempt: number) {
    if (attempt > 1 && env.stage03FallbackAiModel) {
        return env.stage03FallbackAiModel;
    }

    return env.vertexAiModel;
}

async function tryRepairOverLimitContent(
    templateId: string,
    normalized: any,
    overLimitFields: OverLimitField[],
    slide: any,
    precedingLearningSlides?: any[]
): Promise<any | null> {
    try {
        const model = env.stage03FallbackAiModel || env.vertexAiModel;
        const repairOutput = await getVertexAIService().generateJson({
            model,
            systemInstruction: buildStage03SystemPrompt(),
            prompt: buildOverLimitRepairPrompt(templateId, normalized, overLimitFields, slide),
            temperature: 0.15,
        });
        let repairNormalized = normalizeAndSanitizeContent(templateId, repairOutput);
        if (precedingLearningSlides) {
            repairNormalized = neutralizeObviousReferences(repairNormalized, precedingLearningSlides, {});
        }
        const stillOver = detectOverLimitFields(templateId, repairNormalized);
        if (stillOver.length === 0) {
            return repairNormalized;
        }
        console.warn(`[Stage 03 Repair] Repair call still has ${stillOver.length} over-limit fields for slide ${slide.slideId}`);
        return null;
    } catch (err) {
        console.warn(`[Stage 03 Repair] Repair AI call failed for slide ${slide.slideId}`, {
            model: env.stage03FallbackAiModel || env.vertexAiModel,
            error: err instanceof Error ? err.message : err,
        });
        return null;
    }
}

// Parallel Concurrency Runner helper
async function runLimitedConcurrency<T, TResult>(
    items: T[],
    limit: number,
    worker: (item: T, index: number) => Promise<TResult>
): Promise<TResult[]> {
    const results = new Array<TResult>(items.length);
    let nextIndex = 0;

    async function runNext() {
        while (nextIndex < items.length) {
            const index = nextIndex;
            nextIndex += 1;
            results[index] = await worker(items[index], index);
        }
    }

    await Promise.all(
        Array.from({ length: Math.min(limit, items.length) }, () => runNext())
    );

    return results;
}

type RuntimeImageIntent = {
    binding?: string;
    required: boolean;
    keywords: string[];
    description: string;
    style: string;
    orientation: "landscape" | "portrait" | "square" | "wide" | "any";
    sourceStage: "stage03_runtime";
    referenceImageIntent?: {
        keywords?: string[];
        description?: string;
        style?: string;
        orientation?: string;
    };
};

const mediaKeywordStopWords = new Set([
    "about",
    "after",
    "again",
    "against",
    "also",
    "before",
    "being",
    "between",
    "check",
    "course",
    "during",
    "every",
    "from",
    "have",
    "into",
    "learner",
    "module",
    "must",
    "only",
    "process",
    "review",
    "safe",
    "safety",
    "should",
    "slide",
    "stage",
    "that",
    "their",
    "there",
    "these",
    "this",
    "training",
    "when",
    "where",
    "with",
    "work",
    "worker",
    "workers",
]);

function normalizeIntentKeywordList(value: unknown): string[] {
    const raw = Array.isArray(value)
        ? value
        : typeof value === "string"
            ? value.split(/[,;]+/)
            : [];

    return raw
        .map((item) => String(item).replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .map((item) => truncateText(item, 50))
        .filter(Boolean);
}

function collectRuntimeContentText(value: unknown, output: string[] = []): string[] {
    if (typeof value === "string") {
        const text = value.replace(/\s+/g, " ").trim();
        if (text) {
            output.push(text);
        }
        return output;
    }

    if (Array.isArray(value)) {
        value.forEach((item) => collectRuntimeContentText(item, output));
        return output;
    }

    if (value && typeof value === "object") {
        Object.values(value as Record<string, unknown>).forEach((item) => collectRuntimeContentText(item, output));
    }

    return output;
}

function keywordPhrase(value: unknown, maxWords = 5) {
    if (typeof value !== "string") {
        return "";
    }
    return value
        .replace(/[^\p{L}\p{N}\s/-]+/gu, " ")
        .replace(/\s+/g, " ")
        .trim()
        .split(" ")
        .filter(Boolean)
        .slice(0, maxWords)
        .join(" ");
}

function extractRuntimeKeywordTokens(textValues: string[], maxItems: number) {
    const tokenCounts = new Map<string, number>();
    const joined = textValues.join(" ").toLowerCase();
    const tokens = joined.match(/[\p{L}\p{N}][\p{L}\p{N}/-]{2,}/gu) || [];

    for (const token of tokens) {
        const normalized = token.replace(/^[-/]+|[-/]+$/g, "");
        if (
            normalized.length < 4 ||
            mediaKeywordStopWords.has(normalized) ||
            /^\d+$/.test(normalized)
        ) {
            continue;
        }
        tokenCounts.set(normalized, (tokenCounts.get(normalized) || 0) + 1);
    }

    return [...tokenCounts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([token]) => token)
        .slice(0, maxItems);
}

function mergeKeywords(...keywordGroups: string[][]) {
    const seen = new Set<string>();
    const merged: string[] = [];

    for (const group of keywordGroups) {
        for (const keyword of group) {
            const cleaned = keyword.replace(/\s+/g, " ").trim();
            if (!cleaned) {
                continue;
            }
            const key = cleaned.toLowerCase();
            if (seen.has(key)) {
                continue;
            }
            seen.add(key);
            merged.push(truncateText(cleaned, 50));
            if (merged.length >= 12) {
                return merged;
            }
        }
    }

    return merged;
}

function normalizeRuntimeMediaOrientation(value: unknown): RuntimeImageIntent["orientation"] {
    if (value === "portrait" || value === "square" || value === "wide" || value === "any") {
        return value;
    }
    return "landscape";
}

function normalizePexelsOrientation(value: RuntimeImageIntent["orientation"]) {
    if (value === "portrait" || value === "square") {
        return value;
    }
    if (value === "any") {
        return undefined;
    }
    return "landscape";
}

function deriveStage03RuntimeImageIntents(slide: any, slideContent: any, moduleBlueprint: any): RuntimeImageIntent[] {
    const referenceIntents = Array.isArray(slide.imageIntent) ? slide.imageIntent : [];
    const requiresMedia = ["T1", "T5"].includes(slide.templateId);
    const baseReferenceIntents = referenceIntents.length > 0
        ? referenceIntents
        : requiresMedia
            ? [{
                binding: "PH_MEDIA",
                required: true,
                keywords: [],
                description: "",
                style: "professional training visual",
                orientation: "landscape",
            }]
            : [];

    if (baseReferenceIntents.length === 0) {
        return [];
    }

    const contentTexts = collectRuntimeContentText(slideContent).slice(0, 24);
    const titlePhrase = keywordPhrase(slide.title || slide.slideTitle, 6);
    const learningPhrase = keywordPhrase(slide.learningPoint, 7);
    const contextKeywords = [
        moduleBlueprint.context?.industry,
        moduleBlueprint.context?.operationalArea,
        moduleBlueprint.context?.jurisdiction,
        moduleBlueprint.context?.targetAudience,
    ]
        .map((item) => keywordPhrase(item, 4))
        .filter(Boolean);
    const contentTokens = extractRuntimeKeywordTokens([
        slide.title || "",
        slide.learningPoint || "",
        slide.contentIntent || "",
        ...contentTexts,
    ], 8);

    return baseReferenceIntents.map((intent: any) => {
        const referenceKeywords = normalizeIntentKeywordList(intent.keywords);
        const runtimeKeywords = mergeKeywords(
            [titlePhrase, learningPhrase].filter(Boolean),
            contentTokens,
            contextKeywords,
            referenceKeywords
        );
        const fallbackKeywords = mergeKeywords(
            contextKeywords,
            referenceKeywords,
            [moduleBlueprint.moduleName, slide.title || slide.slideTitle].map((item) => keywordPhrase(item, 5)).filter(Boolean)
        );
        const keywords = runtimeKeywords.length > 0 ? runtimeKeywords : fallbackKeywords;
        const runtimeDescription = truncateText(
            [
                "Runtime visual for generated slide content",
                slide.title || slide.slideTitle,
                slide.learningPoint,
                contentTexts[0],
            ].filter(Boolean).join(": "),
            280,
            intent.description || `Runtime visual for ${slide.title || "this slide"}.`
        );

        return {
            binding: intent.binding,
            required: requiresMedia && intent.binding === "PH_MEDIA" ? true : !!intent.required,
            keywords,
            description: runtimeDescription,
            style: truncateText(intent.style, 80, "professional training visual"),
            orientation: normalizeRuntimeMediaOrientation(intent.orientation),
            sourceStage: "stage03_runtime",
            referenceImageIntent: {
                keywords: referenceKeywords,
                description: intent.description,
                style: intent.style,
                orientation: intent.orientation,
            },
        };
    }).slice(0, 4);
}

// Non-blocking Pexels Search Resolution
async function resolveImageIntentUrl(imageIntent: any, usedMediaAssetIds?: Set<string>): Promise<{
    imageUrl: string;
    pexelsPhotoId: string;
    photographer: string;
    sourceUrl: string;
}> {
    const defaultFallback = {
        imageUrl: "/branding/Demo background.png",
        pexelsPhotoId: "fallback-media",
        photographer: "EuclidPro",
        sourceUrl: ""
    };

    if (!imageIntent || !imageIntent.keywords || imageIntent.keywords.length === 0) {
        return defaultFallback;
    }

    try {
        const mediaService = getMediaService();
        const orientation = normalizePexelsOrientation(normalizeRuntimeMediaOrientation(imageIntent.orientation));
        const result = await mediaService.searchImages({
            keywords: Array.isArray(imageIntent.keywords) ? imageIntent.keywords : [imageIntent.keywords],
            orientation,
            perPage: 10,
            page: 1
        });

        let bestAsset = result?.assets?.find(asset => !usedMediaAssetIds?.has(String(asset.providerAssetId)));

        if (!bestAsset && result?.assets?.length) {
            const nextResult = await mediaService.searchImages({
                keywords: Array.isArray(imageIntent.keywords) ? imageIntent.keywords : [imageIntent.keywords],
                orientation,
                perPage: 10,
                page: 2
            });
            bestAsset = nextResult?.assets?.find(asset => !usedMediaAssetIds?.has(String(asset.providerAssetId)));
        }

        if (!bestAsset && result?.assets?.length) {
            bestAsset = result.assets[0];
        }

        if (result && result.assets && result.assets.length > 0) {
            if (!bestAsset) {
                return defaultFallback;
            }
            usedMediaAssetIds?.add(String(bestAsset.providerAssetId));
            return {
                imageUrl: bestAsset.url,
                pexelsPhotoId: bestAsset.providerAssetId,
                photographer: bestAsset.photographer || "Pexels Creator",
                sourceUrl: bestAsset.photographerUrl || ""
            };
        }
    } catch (err) {
        console.warn("[Stage 03 Pexels Fallback] Media query failed, applying fallback.", err);
    }

    return defaultFallback;
}

export async function initiateSlideRuntime({
    tenantId,
    userId,
    slideBlueprintId,
}: {
    tenantId: string;
    userId: string | null;
    slideBlueprintId: string;
}) {
    console.log("[Stage 03] Initiate request received", { tenantId, slideBlueprintId });

    const blueprintRow = await slideBlueprintRepo.getSlideBlueprintById(tenantId, slideBlueprintId);
    if (!blueprintRow) {
        throw new Error("Slide blueprint was not found.");
    }

    const moduleRow = await moduleBlueprintRepo.getModuleBlueprint(tenantId, blueprintRow.moduleBlueprintId);
    if (!moduleRow) {
        throw new Error("Module blueprint was not found.");
    }

    const moduleBlueprint = JSON.parse(moduleRow.blueprintJson);

    const now = new Date().toISOString();
    const runtimeRow = await slideRuntimesRepo.insertSlideRuntime(tenantId, {
        id: createId("sr"),
        slideBlueprintId,
        status: "GENERATING",
        slidesJson: null,
        failureMessage: null,
        runtimeVersion: "1.0.0",
        generatedAt: now,
        generationModel: env.vertexAiModel || "gemini-3.5-flash",
        createdAt: now,
        updatedAt: now,
    });

    void executeRuntimeHydration({
        tenantId,
        slideRuntimeId: runtimeRow.id,
        blueprintRow,
        moduleBlueprint,
        rejectionNotes: blueprintRow.rejectionNotes
    });

    return {
        slideRuntimeId: runtimeRow.id,
        slideBlueprintId,
        status: "GENERATING" as const,
    };
}

function neutralizeObviousReferences(content: any, precedingLearningSlides: any[], blueprint: any): any {
    if (!content || typeof content !== "object") return content;

    // Collate all valid taught/ref context text
    let contextText = (blueprint.context?.referenceMaterial || "") + " " + (blueprint.context?.creatorInstructions || "");
    if (precedingLearningSlides && precedingLearningSlides.length > 0) {
        precedingLearningSlides.forEach(s => {
            contextText += " " + (s.title || "") + " " + (s.learningPoint || "") + " " + (s.contentIntent || "");
            if (s.content && typeof s.content === "object") {
                contextText += " " + JSON.stringify(s.content);
            }
        });
    }
    contextText = contextText.toLowerCase();

    // Regex to find obvious standards/codes: QCO, ISO, OSHA, NFPA, ANSI, ASME, etc. (case insensitive)
    const codes = ["qco", "iso", "osha", "nfpa", "ansi", "asme"];

    // Recursive string scanner and replacer
    function scanAndReplace(val: any): any {
        if (typeof val === "string") {
            let replaced = val;
            codes.forEach(code => {
                // If code is in the string but NOT in our allowed taught context text
                if (replaced.toLowerCase().includes(code) && !contextText.includes(code)) {
                    // Replace with generic safe phrases
                    const regex = new RegExp(`\\b${code}\\b(\\s*\\d+)?`, "gi");
                    replaced = replaced.replace(regex, "standard safety regulations");
                }
            });
            return replaced;
        } else if (Array.isArray(val)) {
            return val.map(scanAndReplace);
        } else if (val && typeof val === "object") {
            const cleaned: any = {};
            for (const key in val) {
                cleaned[key] = scanAndReplace(val[key]);
            }
            return cleaned;
        }
        return val;
    }

    return scanAndReplace(content);
}

async function executeRuntimeHydration({
    tenantId,
    slideRuntimeId,
    blueprintRow,
    moduleBlueprint,
    rejectionNotes
}: {
    tenantId: string;
    slideRuntimeId: string;
    blueprintRow: any;
    moduleBlueprint: any;
    rejectionNotes?: string | null;
}) {
    console.log("[Stage 03 Orchestrator] Generation thread started", { slideRuntimeId });

    try {
        const plannedSlides = JSON.parse(blueprintRow.slidesJson || "[]");
        if (!Array.isArray(plannedSlides) || plannedSlides.length === 0) {
            throw new Error("Planned slides are missing or empty in the slide blueprint row.");
        }

        const totalBatches = plannedSlides.length;
        const progress = {
            totalBatches,
            completedBatches: 0,
            activeBatches: 0,
            completedBatchIds: [] as string[],
            activeBatchIds: [] as string[],
            failedBatchIds: [] as string[],
        };
        progressByKey.set(getProgressKey(tenantId, slideRuntimeId), progress);

        const stage03Concurrency = env.slideOrchestratorConcurrency || 5;
        console.log(`[Stage 03] Dispatching ${plannedSlides.length} slide generations with progressive topic grounding`);

        // Group plannedSlides by moduleId (representing a single topic batch)
        const slidesByModule = new Map<string, any[]>();
        for (const slide of plannedSlides) {
            const modId = slide.moduleId || "default";
            if (!slidesByModule.has(modId)) {
                slidesByModule.set(modId, []);
            }
            slidesByModule.get(modId)!.push(slide);
        }

        const compiledSlides: any[] = [];
        const usedMediaAssetIds = new Set<string>();

        // Progressively generate each topic's slides sequentially
        for (const [modId, moduleSlides] of slidesByModule.entries()) {
            console.log(`[Stage 03] Progressively processing topic ${modId} with ${moduleSlides.length} planned slides`);

            const learningSlides = moduleSlides.filter(s => s.slideType === "learning");
            const interactionSlides = moduleSlides.filter(s => s.slideType === "interaction");

            // 1. Compile all learning slides for this topic in parallel
            const compiledLearning = await runLimitedConcurrency(
                learningSlides,
                stage03Concurrency,
                async (slide: any) => {
                    progress.activeBatchIds.push(slide.slideId);
                    progress.activeBatches = progress.activeBatchIds.length;

                    try {
                        let slideContent: any = null;
                        let lastFailedOutput: any = null;
                        let validationError: string | undefined = undefined;
                        let repairAttempted = false;

                        for (let attempt = 1; attempt <= 3; attempt += 1) {
                            const model = resolveStage03ModelForAttempt(attempt);
                            try {
                                let promptText = buildStage03UserPrompt(
                                    moduleBlueprint.moduleName,
                                    moduleBlueprint.moduleSummary || "",
                                    moduleBlueprint,
                                    slide,
                                    rejectionNotes
                                );

                                if (attempt > 1) {
                                    promptText += `\n\n${buildRetryCorrection(attempt, validationError, lastFailedOutput, slide.templateId)}`;
                                }

                                const rawOutput = await getVertexAIService().generateJson({
                                    model,
                                    systemInstruction: buildStage03SystemPrompt(),
                                    prompt: promptText,
                                    temperature: 0.25,
                                });

                                const normalized = normalizeAndSanitizeContent(slide.templateId, rawOutput);

                                // If any field would be hard-clipped, try an AI repair call first
                                const overLimitFields = detectOverLimitFields(slide.templateId, normalized);
                                if (overLimitFields.length > 0 && !repairAttempted) {
                                    repairAttempted = true;
                                    console.log(`[Stage 03 Repair] Slide ${slide.slideId} has ${overLimitFields.length} over-limit field(s), attempting AI repair`);
                                    const repaired = await tryRepairOverLimitContent(slide.templateId, normalized, overLimitFields, slide);
                                    if (repaired !== null) {
                                        const repairClean = repairAndConstrainContent(slide.templateId, repaired, slide);
                                        const repairValidation = validatePayloadContract(slide.templateId, repairClean);
                                        if (repairValidation.success) {
                                            console.log(`[Stage 03 Repair] Repaired over-limit content for slide ${slide.slideId}`);
                                            slideContent = repairClean;
                                            break;
                                        }
                                    }
                                }

                                const cleanContent = repairAndConstrainContent(slide.templateId, normalized, slide);
                                lastFailedOutput = cleanContent;

                                const validation = validatePayloadContract(slide.templateId, cleanContent);
                                if (validation.success) {
                                    slideContent = cleanContent;
                                    break;
                                } else {
                                    validationError = validation.errorText;
                                }
                            } catch (err: any) {
                                validationError = err instanceof Error ? err.message : String(err);
                                console.warn(`[Stage 03 AI Retry] Slide ${slide.slideId} attempt ${attempt} failed`, {
                                    model,
                                    error: validationError,
                                });
                            }
                        }

                        if (!slideContent) {
                            const fallbackContent = repairAndConstrainContent(slide.templateId, {}, slide);
                            const fallbackValidation = validatePayloadContract(slide.templateId, fallbackContent);
                            if (fallbackValidation.success) {
                                console.warn("[Stage 03 Fallback] Using blueprint-derived runtime content after AI payload failures", {
                                    slideId: slide.slideId,
                                    templateId: slide.templateId,
                                    lastError: validationError || "unknown validation failure"
                                });
                                slideContent = fallbackContent;
                            } else {
                                throw new Error(`Failed to generate valid content payload for slide ${slide.slideId} after 3 attempts. Last error: ${validationError || fallbackValidation.errorText || "unknown validation failure"}`);
                            }
                        }

                        const imageIntents = deriveStage03RuntimeImageIntents(slide, slideContent, moduleBlueprint);
                        const resolvedImageIntents = await Promise.all(
                            imageIntents.map(async (intent: any) => {
                                const pexelsRes = await resolveImageIntentUrl(intent, usedMediaAssetIds);
                                return {
                                    ...intent,
                                    resolvedUrl: pexelsRes.imageUrl,
                                    pexelsPhotoId: pexelsRes.pexelsPhotoId,
                                    photographer: pexelsRes.photographer,
                                    sourceUrl: pexelsRes.sourceUrl,
                                };
                            })
                        );

                        const iconIntents = (slide.iconIntent || []).map((icon: any) => ({
                            ...icon,
                            resolvedIconName: icon.keywords?.[0] || "CheckCircle",
                        }));

                        progress.completedBatchIds.push(slide.slideId);
                        progress.activeBatchIds = progress.activeBatchIds.filter(id => id !== slide.slideId);
                        progress.completedBatches = progress.completedBatchIds.length;
                        progress.activeBatches = progress.activeBatchIds.length;

                        return {
                            ...slide,
                            content: slideContent,
                            imageIntent: resolvedImageIntents,
                            iconIntent: iconIntents,
                        };
                    } catch (err) {
                        progress.failedBatchIds.push(slide.slideId);
                        progress.activeBatchIds = progress.activeBatchIds.filter(id => id !== slide.slideId);
                        progress.activeBatches = progress.activeBatchIds.length;
                        throw err;
                    }
                }
            );

            compiledSlides.push(...compiledLearning);

            // 2. Compile all interaction slides sequentially/concurrently, strictly grounding them in Phase 1 learning slides
            const compiledInteractions = await runLimitedConcurrency(
                interactionSlides,
                stage03Concurrency,
                async (slide: any) => {
                    progress.activeBatchIds.push(slide.slideId);
                    progress.activeBatches = progress.activeBatchIds.length;

                    try {
                        let slideContent: any = null;
                        let lastFailedOutput: any = null;
                        let validationError: string | undefined = undefined;
                        let repairAttempted = false;

                        for (let attempt = 1; attempt <= 3; attempt += 1) {
                            const model = resolveStage03ModelForAttempt(attempt);
                            try {
                                let promptText = buildStage03UserPrompt(
                                    moduleBlueprint.moduleName,
                                    moduleBlueprint.moduleSummary || "",
                                    moduleBlueprint,
                                    slide,
                                    rejectionNotes,
                                    compiledLearning // Pass compiled learning slides context
                                );

                                if (attempt > 1) {
                                    promptText += `\n\n${buildRetryCorrection(attempt, validationError, lastFailedOutput, slide.templateId)}`;
                                }

                                const rawOutput = await getVertexAIService().generateJson({
                                    model,
                                    systemInstruction: buildStage03SystemPrompt(),
                                    prompt: promptText,
                                    temperature: 0.25,
                                });

                                // Apply content normalization and reference neutralization
                                let normalized = normalizeAndSanitizeContent(slide.templateId, rawOutput);
                                normalized = neutralizeObviousReferences(normalized, compiledLearning, moduleBlueprint);

                                // If any field would be hard-clipped, try an AI repair call first
                                const overLimitFields = detectOverLimitFields(slide.templateId, normalized);
                                if (overLimitFields.length > 0 && !repairAttempted) {
                                    repairAttempted = true;
                                    console.log(`[Stage 03 Repair] Interaction slide ${slide.slideId} has ${overLimitFields.length} over-limit field(s), attempting AI repair`);
                                    const repaired = await tryRepairOverLimitContent(slide.templateId, normalized, overLimitFields, slide, compiledLearning);
                                    if (repaired !== null) {
                                        const repairClean = repairAndConstrainContent(slide.templateId, repaired, slide);
                                        const repairValidation = validatePayloadContract(slide.templateId, repairClean);
                                        if (repairValidation.success) {
                                            console.log(`[Stage 03 Repair] Repaired over-limit content for interaction slide ${slide.slideId}`);
                                            slideContent = repairClean;
                                            break;
                                        }
                                    }
                                }

                                const cleanContent = repairAndConstrainContent(slide.templateId, normalized, slide);
                                lastFailedOutput = cleanContent;

                                const validation = validatePayloadContract(slide.templateId, cleanContent);
                                if (validation.success) {
                                    slideContent = cleanContent;
                                    break;
                                } else {
                                    validationError = validation.errorText;
                                }
                            } catch (err: any) {
                                validationError = err instanceof Error ? err.message : String(err);
                                console.warn(`[Stage 03 AI Retry] Interaction slide ${slide.slideId} attempt ${attempt} failed`, {
                                    model,
                                    error: validationError,
                                });
                            }
                        }

                        if (!slideContent) {
                            const fallbackContent = repairAndConstrainContent(slide.templateId, {}, slide);
                            const fallbackValidation = validatePayloadContract(slide.templateId, fallbackContent);
                            if (fallbackValidation.success) {
                                console.warn("[Stage 03 Fallback] Using blueprint-derived runtime interaction after AI payload failures", {
                                    slideId: slide.slideId,
                                    templateId: slide.templateId,
                                    lastError: validationError || "unknown validation failure"
                                });
                                slideContent = fallbackContent;
                            } else {
                                throw new Error(`Failed to generate valid content payload for slide ${slide.slideId} after 3 attempts. Last error: ${validationError || fallbackValidation.errorText || "unknown validation failure"}`);
                            }
                        }

                        const imageIntents = deriveStage03RuntimeImageIntents(slide, slideContent, moduleBlueprint);
                        const resolvedImageIntents = await Promise.all(
                            imageIntents.map(async (intent: any) => {
                                const pexelsRes = await resolveImageIntentUrl(intent, usedMediaAssetIds);
                                return {
                                    ...intent,
                                    resolvedUrl: pexelsRes.imageUrl,
                                    pexelsPhotoId: pexelsRes.pexelsPhotoId,
                                    photographer: pexelsRes.photographer,
                                    sourceUrl: pexelsRes.sourceUrl,
                                };
                            })
                        );

                        const iconIntents = (slide.iconIntent || []).map((icon: any) => ({
                            ...icon,
                            resolvedIconName: icon.keywords?.[0] || "CheckCircle",
                        }));

                        progress.completedBatchIds.push(slide.slideId);
                        progress.activeBatchIds = progress.activeBatchIds.filter(id => id !== slide.slideId);
                        progress.completedBatches = progress.completedBatchIds.length;
                        progress.activeBatches = progress.activeBatchIds.length;

                        return {
                            ...slide,
                            content: slideContent,
                            imageIntent: resolvedImageIntents,
                            iconIntent: iconIntents,
                        };
                    } catch (err) {
                        progress.failedBatchIds.push(slide.slideId);
                        progress.activeBatchIds = progress.activeBatchIds.filter(id => id !== slide.slideId);
                        progress.activeBatches = progress.activeBatchIds.length;
                        throw err;
                    }
                }
            );

            compiledSlides.push(...compiledInteractions);
        }

        const now = new Date().toISOString();
        await slideRuntimesRepo.updateSlideRuntimeSlides(
            tenantId,
            slideRuntimeId,
            JSON.stringify(compiledSlides),
            "PENDING_REVIEW",
            now
        );

        console.log("[Stage 03 Orchestrator] Completed progressive hydration successfully", { slideRuntimeId });
    } catch (err: any) {
        console.error("[Stage 03 Orchestrator] Critical exception occurred during thread execution", err);
        const now = new Date().toISOString();
        await slideRuntimesRepo.updateSlideRuntimeFailure(
            tenantId,
            slideRuntimeId,
            err instanceof Error ? err.message : "Unspecified runtime generation error.",
            now
        );
    }
}

export async function getSlideRuntimeDetail({
    tenantId,
    slideRuntimeId,
}: {
    tenantId: string;
    slideRuntimeId: string;
}) {
    const row = await slideRuntimesRepo.getSlideRuntimeById(tenantId, slideRuntimeId);
    if (!row) {
        return null;
    }

    const progress = getProgress(tenantId, slideRuntimeId);
    return {
        slideRuntimeId: row.id,
        slideBlueprintId: row.slideBlueprintId,
        status: row.status,
        slides: row.slidesJson ? JSON.parse(row.slidesJson) : null,
        failureMessage: row.failureMessage,
        runtimeVersion: row.runtimeVersion,
        generatedAt: row.generatedAt,
        generationModel: row.generationModel,
        progress,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
    };
}

export async function getSlideRuntimeByBlueprint({
    tenantId,
    slideBlueprintId,
}: {
    tenantId: string;
    slideBlueprintId: string;
}) {
    const row = await slideRuntimesRepo.getSlideRuntimeByBlueprintId(tenantId, slideBlueprintId);
    if (!row) {
        return null;
    }

    const progress = getProgress(tenantId, row.id);
    return {
        slideRuntimeId: row.id,
        slideBlueprintId: row.slideBlueprintId,
        status: row.status,
        slides: row.slidesJson ? JSON.parse(row.slidesJson) : null,
        failureMessage: row.failureMessage,
        runtimeVersion: row.runtimeVersion,
        generatedAt: row.generatedAt,
        generationModel: row.generationModel,
        progress,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
    };
}

export async function approveSlideRuntime({
    tenantId,
    slideRuntimeId,
    edits = [],
}: {
    tenantId: string;
    slideRuntimeId: string;
    edits?: any[];
}) {
    const row = await slideRuntimesRepo.getSlideRuntimeById(tenantId, slideRuntimeId);
    if (!row) {
        throw new Error("Slide runtime record was not found.");
    }

    const slides = row.slidesJson ? JSON.parse(row.slidesJson) : [];
    const updatedSlides = slides.map((slide: any) => {
        const edit = edits.find(e => e.slideId === slide.slideId);
        if (!edit) {
            return slide;
        }

        return {
            ...slide,
            title: edit.title || slide.title,
            content: edit.content || slide.content,
        };
    });

    const now = new Date().toISOString();
    return slideRuntimesRepo.updateSlideRuntimeSlides(
        tenantId,
        slideRuntimeId,
        JSON.stringify(updatedSlides),
        "APPROVED",
        now
    );
}
