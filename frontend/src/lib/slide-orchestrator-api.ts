import { isMockMode } from "./fabrication-api";
import { getCookie } from "./devAuth";
import {
  SlideBlueprintDetail,
  SlideBlueprintStatus,
  SlideBlueprintEdit,
  SlideBlueprintItem
} from "../types/slideBlueprint";

export type SlideRuntimeContent = {
  category?: string;
  body?: string;
  caption?: string;
  intro?: string;
  items?: Array<{
    itemId?: string;
    itemTitle?: string;
    itemBody?: string;
    itemText?: string;
    correctOrderIndex?: number;
  }>;
  left?: {
    header?: string;
    body?: string;
  };
  right?: {
    header?: string;
    body?: string;
  };
  steps?: Array<{
    stepId?: string;
    stepLabel?: string;
    stepTitle?: string;
    stepBody?: string;
  }>;
  sidebarTitle?: string;
  sidebarBody?: string;
  hotspots?: Array<{
    hotspotId?: string;
    coordsX?: number;
    coordsY?: number;
    hotspotText?: string;
  }>;
  quote?: string;
  citation?: string;
  context?: string;
  commentary?: string;
  question?: string;
  prompt?: string;
  selectionMode?: "single" | "multiple";
  options?: Array<{
    optionId?: string;
    optionText?: string;
    isCorrect?: boolean;
  }>;
  pairs?: Array<{
    pairId?: string;
    keyText?: string;
    valueText?: string;
  }>;
  choices?: Array<{
    choiceId?: string;
    choiceText?: string;
    outcomeText?: string;
    isOptimal?: boolean;
  }>;
  feedback?: {
    success?: string;
    fail?: string;
  };
};

export type SlideRuntimeImageIntent = SlideBlueprintItem["imageIntent"][number] & {
  resolvedUrl?: string;
};

export type SlideRuntimeItem = Omit<SlideBlueprintItem, "content" | "imageIntent"> & {
  content: SlideRuntimeContent;
  imageIntent: SlideRuntimeImageIntent[];
};

export type SlideRuntimeProgress = SlideBlueprintDetail["progress"];

export interface SlideRuntimeDetail {
  slideRuntimeId: string;
  slideBlueprintId: string;
  status: "GENERATING" | "PENDING_REVIEW" | "COMPLETED" | "APPROVED" | "FAILED";
  slides?: SlideRuntimeItem[];
  progress?: SlideRuntimeProgress;
  failureMessage?: string | null;
  runtimeVersion?: string;
}

export type SlideRuntimeEdit = {
  slideId: string;
  content?: SlideRuntimeContent;
};

// Global mock state to simulate polling progress
let mockCallCount = 0;
let mockStatus: SlideBlueprintStatus = "GENERATING";
let mockGenerationCount = 1;
let mockEdits: SlideBlueprintEdit[] = [];

// Base list of slides from handoff
const baseMockSlides: SlideBlueprintItem[] = [
  {
    slideId: "slide-harassment-001",
    moduleId: "topic-harassment-basics",
    topicId: "topic-harassment-basics",
    slideSequence: 1,
    slideType: "learning",
    templateId: "T1",
    title: "What Is Workplace Harassment",
    learningPoint: "Workplace harassment is any unwelcome conduct based on a protected characteristic that creates a hostile work environment.",
    learningImportance: "critical",
    contentIntent: "Define workplace harassment clearly and memorably as the foundation for the module.",
    content: {},
    imageIntent: [
      {
        binding: "PH_MEDIA",
        required: true,
        keywords: ["workplace", "professional environment", "respect"],
        description: "A respectful, professional workplace scene showing diverse colleagues collaborating.",
        style: "professional training illustration",
        orientation: "landscape"
      }
    ],
    iconIntent: [],
    assessmentCoverage: [
      {
        topic: "Harassment definition",
        importance: "critical",
        coverageReason: "Learners must be able to identify what constitutes workplace harassment."
      }
    ],
    scenarioGroup: "Information",
    interactionGoal: null
  },
  {
    slideId: "slide-harassment-002",
    moduleId: "topic-harassment-basics",
    topicId: "topic-harassment-basics",
    slideSequence: 2,
    slideType: "learning",
    templateId: "T2",
    title: "Forms of Harassment",
    learningPoint: "Harassment may be verbal, physical, or visual and can occur in person or through digital channels.",
    learningImportance: "high",
    contentIntent: "List the main forms of harassment so learners can recognize them in varied situations.",
    content: {},
    imageIntent: [],
    iconIntent: [
      {
        binding: "item-verbal",
        keywords: ["speech", "verbal", "conversation"],
        category: "action",
        style: "outline"
      }
    ],
    assessmentCoverage: [
      {
        topic: "Forms of harassment",
        importance: "high",
        coverageReason: "Assessment should verify learners can name and recognize different harassment forms."
      }
    ],
    scenarioGroup: "Information",
    interactionGoal: null
  },
  {
    slideId: "slide-harassment-003",
    moduleId: "topic-harassment-basics",
    topicId: "topic-harassment-basics",
    slideSequence: 3,
    slideType: "interaction",
    templateId: "IT1",
    title: "Knowledge Check",
    learningPoint: "Confirm the learner can identify a workplace harassment scenario.",
    learningImportance: "critical",
    contentIntent: "Present a recall question testing the learner's understanding of the harassment definition.",
    content: {},
    imageIntent: [],
    iconIntent: [],
    assessmentCoverage: [
      {
        topic: "Harassment recognition",
        importance: "critical",
        coverageReason: "This check confirms the learner can apply the definition before the module continues."
      }
    ],
    scenarioGroup: "Interaction",
    interactionGoal: "Verify the learner can identify workplace harassment from a described scenario."
  },
  {
    slideId: "slide-reporting-001",
    moduleId: "topic-reporting-procedure",
    topicId: "topic-reporting-procedure",
    slideSequence: 1,
    slideType: "learning",
    templateId: "T4",
    title: "How to Report a Concern",
    learningPoint: "A harassment concern should be reported through a clear sequence: observe, document, report, and follow up.",
    learningImportance: "critical",
    contentIntent: "Walk the learner through the step-by-step reporting workflow as a sequential process.",
    content: {},
    imageIntent: [],
    iconIntent: [],
    assessmentCoverage: [
      {
        topic: "Reporting sequence",
        importance: "critical",
        coverageReason: "Assessment should verify the learner knows the correct reporting order."
      }
    ],
    scenarioGroup: "Process",
    interactionGoal: null
  },
  {
    slideId: "slide-reporting-002",
    moduleId: "topic-reporting-procedure",
    topicId: "topic-reporting-procedure",
    slideSequence: 2,
    slideType: "learning",
    templateId: "T3",
    title: "Report Early vs Delay",
    learningPoint: "Early reporting reduces harm and preserves evidence; delaying a report can make a concern harder to resolve.",
    learningImportance: "high",
    contentIntent: "Compare the outcomes of early reporting against delay to reinforce timely action.",
    content: {},
    imageIntent: [],
    iconIntent: [],
    assessmentCoverage: [
      {
        topic: "Early reporting behavior",
        importance: "high",
        coverageReason: "Learners should understand why reporting promptly matters."
      }
    ],
    scenarioGroup: "Explanation",
    interactionGoal: null
  },
  {
    slideId: "slide-reporting-003",
    moduleId: "topic-reporting-procedure",
    topicId: "topic-reporting-procedure",
    slideSequence: 3,
    slideType: "learning",
    templateId: "T6",
    title: "A Concern Left Unreported",
    learningPoint: "Concerns that are not reported can escalate and affect the wider team.",
    learningImportance: "high",
    contentIntent: "Present a case study showing the consequences of delayed or absent reporting.",
    content: {},
    imageIntent: [],
    iconIntent: [],
    assessmentCoverage: [
      {
        topic: "Consequences of non-reporting",
        importance: "high",
        coverageReason: "Assessment may test understanding of reporting obligations and consequences."
      }
    ],
    scenarioGroup: "Application",
    interactionGoal: null
  },
  {
    slideId: "slide-reporting-004",
    moduleId: "topic-reporting-procedure",
    topicId: "topic-reporting-procedure",
    slideSequence: 4,
    slideType: "interaction",
    templateId: "IT4",
    title: "Scenario Decision",
    learningPoint: "Learners should choose the correct response when observing a potential harassment situation.",
    learningImportance: "critical",
    contentIntent: "Present a workplace scenario requiring the learner to decide whether and how to report.",
    content: {},
    imageIntent: [],
    iconIntent: [],
    assessmentCoverage: [
      {
        topic: "Applied reporting judgment",
        importance: "critical",
        coverageReason: "Assessment should verify the learner can select the right response in a realistic situation."
      }
    ],
    scenarioGroup: "Interaction",
    interactionGoal: "Learner must choose the safest and most appropriate action when a potential harassment incident is observed."
  },
  {
    slideId: "slide-reinforcement-001",
    moduleId: "topic-reporting-procedure",
    topicId: "topic-reporting-procedure",
    slideSequence: 5,
    slideType: "learning",
    templateId: "T1",
    title: "Your Responsibility",
    learningPoint: "Every employee has a duty to report harassment — this is protected by law and company policy.",
    learningImportance: "critical",
    contentIntent: "Close the module with a strong, memorable reminder of the legal and ethical obligation to report.",
    content: {},
    imageIntent: [
      {
        binding: "PH_MEDIA",
        required: true,
        keywords: ["responsibility", "commitment", "workplace"],
        description: "An image conveying personal responsibility and commitment in a professional context.",
        style: "professional training illustration",
        orientation: "landscape"
      }
    ],
    iconIntent: [],
    assessmentCoverage: [
      {
        topic: "Reporting obligation",
        importance: "critical",
        coverageReason: "Assessment must confirm the learner understands the duty to report as a legal obligation."
      }
    ],
    scenarioGroup: "Reinforcement",
    interactionGoal: null
  }
];

function getApiBaseUrl() {
  return (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000").replace(/\/+$/, "");
}

function getAuthHeaders() {
  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };
  const tenantId = getCookie("dev_tenant_id") || process.env.NEXT_PUBLIC_DEV_TENANT_ID || "ten-1";
  const userId = getCookie("dev_user_id") || process.env.NEXT_PUBLIC_DEV_USER_ID || "usr-admin";
  const role = getCookie("dev_user_role") || process.env.NEXT_PUBLIC_DEV_USER_ROLE || "TENANT_ADMIN";

  if (tenantId) headers["x-tenant-id"] = tenantId;
  if (userId) headers["x-user-id"] = userId;
  if (role) headers["x-user-role"] = role;

  return headers;
}

async function parseBackendResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.ok) {
    const message = payload && !payload.ok
      ? payload.error?.message || payload.error?.code
      : `Request failed with HTTP ${response.status}`;
    throw new Error(message || "Request failed.");
  }
  return payload.data;
}

export async function initiateSlideBlueprintGeneration(
  moduleBlueprintId: string,
  onlyTopicIds?: string[]
): Promise<{
  slideBlueprintId: string;
  moduleBlueprintId: string;
  status: SlideBlueprintStatus;
}> {
  if (isMockMode()) {
    console.log(`[Slide Orchestrator API] Stub initiateSlideBlueprintGeneration for moduleBlueprint: ${moduleBlueprintId}, onlyTopicIds: ${onlyTopicIds?.join(",")}`);
    mockCallCount = 0;
    mockStatus = "GENERATING";
    mockEdits = [];
    return {
      slideBlueprintId: "sb_stub_001",
      moduleBlueprintId,
      status: "GENERATING"
    };
  }

  console.log("[Slide Orchestrator API] Creating slide blueprint", { moduleBlueprintId, onlyTopicIds });
  const response = await fetch(`${getApiBaseUrl()}/v1/slide-orchestrator/blueprints`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ moduleBlueprintId, onlyTopicIds })
  });
  const result = await parseBackendResponse<{
    slideBlueprintId: string;
    moduleBlueprintId: string;
    status: SlideBlueprintStatus;
  }>(response);
  console.log("[Slide Orchestrator API] Slide blueprint created", result);
  return result;
}

export async function getSlideBlueprintDetail(
  slideBlueprintId: string
): Promise<SlideBlueprintDetail> {
  if (isMockMode()) {
    console.log(`[Slide Orchestrator API] Stub getSlideBlueprintDetail for: ${slideBlueprintId}, count: ${mockCallCount}`);

    // Simulate generation polling
    if (mockStatus === "GENERATING") {
      mockCallCount++;
      if (mockCallCount >= 3) {
        mockStatus = "PENDING_REVIEW";
      }
    }

    const createdAt = new Date(Date.now() - 30000).toISOString();
    const updatedAt = new Date().toISOString();

    let draftIds: string[] = [];
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("euclid_modules_draft");
      if (stored) {
        try {
          draftIds = JSON.parse(stored);
        } catch {
          // ignore
        }
      }
    }
    if (!draftIds || draftIds.length === 0) {
      draftIds = ["topic-harassment-basics", "topic-reporting-procedure"];
    }

    const totalBatches = draftIds.length;
    let completedBatchIds: string[] = [];
    let activeBatchIds: string[] = [];
    const failedBatchIds: string[] = [];

    if (mockStatus === "GENERATING") {
      if (mockCallCount === 1) {
        activeBatchIds = [draftIds[0]];
      } else if (mockCallCount === 2) {
        completedBatchIds = [draftIds[0]];
        if (draftIds.length > 1) {
          activeBatchIds = [draftIds[1]];
        }
      }
    } else {
      completedBatchIds = [...draftIds];
    }

    const progress = {
      totalBatches,
      completedBatches: completedBatchIds.length,
      activeBatches: activeBatchIds.length,
      completedBatchIds,
      activeBatchIds,
      failedBatchIds
    };

    if (mockStatus === "GENERATING") {
      return {
        slideBlueprintId,
        moduleBlueprintId: "bp_stub_001",
        status: "GENERATING",
        totalSlideCount: null,
        slides: null,
        generationCount: mockGenerationCount,
        progress,
        createdAt,
        updatedAt
      };
    }

    // Apply any edits to mock response
    const slides = baseMockSlides.map((slide) => {
      const edit = mockEdits.find(e => e.slideId === slide.slideId);
      if (edit) {
        return {
          ...slide,
          title: edit.title,
          learningPoint: edit.learningPoint,
          contentIntent: edit.contentIntent,
          learningImportance: edit.learningImportance
        };
      }
      return slide;
    });

    return {
      slideBlueprintId,
      moduleBlueprintId: "bp_stub_001",
      status: mockStatus,
      totalSlideCount: slides.length,
      slides,
      generationCount: mockGenerationCount,
      createdAt,
      updatedAt
    };
  }

  const response = await fetch(`${getApiBaseUrl()}/v1/slide-orchestrator/blueprints/${slideBlueprintId}`, {
    method: "GET",
    headers: getAuthHeaders()
  });
  const result = await parseBackendResponse<SlideBlueprintDetail>(response);
  console.log("[Slide Orchestrator API] Poll status", {
    slideBlueprintId,
    status: result.status,
    totalSlideCount: result.totalSlideCount,
    generationCount: result.generationCount,
    progress: result.progress
  });
  return result;
}

export async function approveSlideBlueprintStub(
  slideBlueprintId: string,
  edits: SlideBlueprintEdit[]
): Promise<{
  slideBlueprintId: string;
  status: SlideBlueprintStatus;
}> {
  if (isMockMode()) {
    console.log(`[Slide Orchestrator API] Stub approveSlideBlueprintStub: ${slideBlueprintId}`, edits);
    mockStatus = "APPROVED";
    // Merge edits into our local mockEdits list
    edits.forEach(edit => {
      const index = mockEdits.findIndex(e => e.slideId === edit.slideId);
      if (index !== -1) {
        mockEdits[index] = edit;
      } else {
        mockEdits.push(edit);
      }
    });
    return {
      slideBlueprintId,
      status: "APPROVED"
    };
  }

  const response = await fetch(`${getApiBaseUrl()}/v1/slide-orchestrator/blueprints/${slideBlueprintId}/approve`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ edits })
  });
  return parseBackendResponse(response);
}

export async function rejectSlideBlueprintStub(
  slideBlueprintId: string,
  rejectionNotes: string
): Promise<{
  slideBlueprintId: string;
  status: SlideBlueprintStatus;
  generationCount: number;
}> {
  if (isMockMode()) {
    console.log(`[Slide Orchestrator API] Stub rejectSlideBlueprintStub: ${slideBlueprintId}`, rejectionNotes);
    if (mockGenerationCount >= 5) {
      throw new Error("MAX_REROLL_LIMIT_REACHED");
    }
    mockGenerationCount++;
    mockCallCount = 0;
    mockStatus = "GENERATING";
    return {
      slideBlueprintId,
      status: "GENERATING",
      generationCount: mockGenerationCount
    };
  }

  const response = await fetch(`${getApiBaseUrl()}/v1/slide-orchestrator/blueprints/${slideBlueprintId}/reject`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ rejectionNotes })
  });
  return parseBackendResponse(response);
}

export async function initiateSlideRuntime(
  slideBlueprintId: string
): Promise<{
  slideRuntimeId: string;
  slideBlueprintId: string;
  status: string;
}> {
  if (isMockMode()) {
    console.log(`[Slide Orchestrator API] Stub initiateSlideRuntime for blueprint: ${slideBlueprintId}`);
    return {
      slideRuntimeId: "sr_stub_001",
      slideBlueprintId,
      status: "GENERATING"
    };
  }

  const response = await fetch(`${getApiBaseUrl()}/v1/slide-runtimes`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ slideBlueprintId })
  });
  return parseBackendResponse(response);
}

export async function getSlideRuntimeDetail(
  slideRuntimeId: string
): Promise<SlideRuntimeDetail> {
  if (isMockMode()) {
    console.log(`[Slide Orchestrator API] Stub getSlideRuntimeDetail for: ${slideRuntimeId}`);
    return {
      slideRuntimeId,
      slideBlueprintId: "sb_stub_001",
      status: "PENDING_REVIEW",
      slides: baseMockSlides.map((slide) => {
        let mockContent: SlideRuntimeContent = {};
        if (slide.templateId === "T1") {
          mockContent = { body: slide.learningPoint, category: "Core Concept" };
        } else if (slide.templateId === "T2") {
          mockContent = {
            intro: slide.learningPoint,
            items: [
              { itemId: "i-1", itemTitle: "Verbal Harassment", itemBody: "Unwelcome comments or jokes." },
              { itemId: "i-2", itemTitle: "Visual Harassment", itemBody: "Offensive posters or emails." }
            ]
          };
        } else if (slide.templateId === "T3") {
          mockContent = {
            left: { header: "Act Early", body: slide.learningPoint },
            right: { header: "Delay", body: "Waiting allows minor issues to grow." }
          };
        } else if (slide.templateId === "T4") {
          mockContent = {
            steps: [
              { stepId: "s-1", stepLabel: "01", stepTitle: "Observe", stepBody: "Spot the concern." },
              { stepId: "s-2", stepLabel: "02", stepTitle: "Pause", stepBody: "Stop the work." },
              { stepId: "s-3", stepLabel: "03", stepTitle: "Notify", stepBody: "Report upward." }
            ]
          };
        } else if (slide.templateId === "T5") {
          mockContent = {
            sidebarTitle: "Control points",
            sidebarBody: slide.learningPoint,
            hotspots: [{ hotspotId: "h-1", coordsX: 30, coordsY: 45, hotspotText: "Access boundary indicator." }]
          };
        } else if (slide.templateId === "T6") {
          mockContent = {
            quote: "The concern was visible early.",
            context: slide.contentIntent,
            commentary: "Early reporting protects team health."
          };
        } else if (slide.templateId === "IT1") {
          mockContent = {
            question: "When should a worker report a concern?",
            selectionMode: "single",
            options: [
              { optionId: "opt-1", optionText: "Immediately when spotted.", isCorrect: true },
              { optionId: "opt-2", optionText: "At the end of the month.", isCorrect: false }
            ],
            feedback: { success: "Correct, immediately!", fail: "No, don't delay." }
          };
        } else if (slide.templateId === "IT4") {
          mockContent = {
            context: "A supervisor observes a potential compliance issue.",
            prompt: "What should they do?",
            choices: [
              { choiceId: "c-1", choiceText: "Log and report immediately.", outcomeText: "Issue is managed cleanly.", isOptimal: true },
              { choiceId: "c-2", choiceText: "Ignore it.", outcomeText: "Risk compounds.", isOptimal: false }
            ],
            feedback: { success: "Correct action taken.", fail: "Sub-optimal choice." }
          };
        }

        return {
          ...slide,
          content: mockContent,
          imageIntent: slide.imageIntent.map(intent => ({
            ...intent,
            resolvedUrl: "/branding/Demo background.png"
          }))
        };
      }),
      failureMessage: null,
      runtimeVersion: "1.0.0"
    };
  }

  const response = await fetch(`${getApiBaseUrl()}/v1/slide-runtimes/${slideRuntimeId}`, {
    method: "GET",
    headers: getAuthHeaders()
  });
  return parseBackendResponse(response);
}

export async function getSlideRuntimeByBlueprint(
  slideBlueprintId: string
): Promise<SlideRuntimeDetail> {
  if (isMockMode()) {
    return getSlideRuntimeDetail("sr_stub_001");
  }

  const response = await fetch(`${getApiBaseUrl()}/v1/slide-runtimes/blueprint/${slideBlueprintId}`, {
    method: "GET",
    headers: getAuthHeaders()
  });
  return parseBackendResponse(response);
}

export async function approveSlideRuntime(
  slideRuntimeId: string,
  edits: SlideRuntimeEdit[]
): Promise<{
  slideRuntimeId: string;
  status: SlideRuntimeDetail["status"];
}> {
  if (isMockMode()) {
    console.log(`[Slide Orchestrator API] Stub approveSlideRuntime: ${slideRuntimeId}`, edits);
    return {
      slideRuntimeId,
      status: "APPROVED"
    };
  }

  const response = await fetch(`${getApiBaseUrl()}/v1/slide-runtimes/${slideRuntimeId}/approve`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ edits })
  });
  return parseBackendResponse(response);
}
