import {
  FabricationStatus,
  IntakeFormInput,
  ModuleBlueprint,
  SubModuleEdit,
  CurriculumOutline,
  FabricationRequestDetail
} from "../types/fabrication";
import { getCookie } from "./devAuth";

export const mockCompetencies = [
  { id: "comp_01", name: "Workplace Harassment Awareness", level: "Foundation" },
  { id: "comp_02", name: "Reporting Obligations", level: "Foundation" },
  { id: "comp_03", name: "Bystander Intervention", level: "Intermediate" },
  { id: "comp_04", name: "Managerial Response Duties", level: "Advanced" },
  { id: "comp_05", name: "FEHA Compliance Standards", level: "Intermediate" }
];

export const mockJurisdictions = [
  { code: "US-CA", name: "California (FEHA/SB 1343)" },
  { code: "US-NY", name: "New York State" },
  { code: "US-FED", name: "US Federal (EEOC)" },
  { code: "UK-NATION", name: "United Kingdom (Equality Act)" }
];

export const isMockMode = (): boolean => {
  if (typeof window !== "undefined") {
    const localFlag = localStorage.getItem("use_mock_fabrication");
    if (localFlag !== null) {
      return localFlag === "true";
    }
  }
  return process.env.NEXT_PUBLIC_USE_MOCK_FABRICATION === "true";
};

const SESSION_PREFIX = "euclid_fab_req_";

interface StoredRequest {
  requestId: string;
  title: string;
  status: FabricationStatus;
  createdAt: string;
  curriculum: CurriculumOutline | null;
  blueprint?: ModuleBlueprint;
}

interface BackendSuccess<T> {
  ok: true;
  data: T;
}

interface BackendFailure {
  ok: false;
  error?: {
    code?: string;
    message?: string;
  };
}

interface GenerateBlueprintResponse {
  blueprintId: string;
  status: FabricationStatus;
  createdAt: string;
  blueprint: ModuleBlueprint;
}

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
  const payload = await response.json().catch(() => null) as BackendSuccess<T> | BackendFailure | null;
  if (!response.ok || !payload?.ok) {
    const message = payload && !payload.ok
      ? payload.error?.message || payload.error?.code
      : `Request failed with HTTP ${response.status}`;
    throw new Error(message || "Request failed.");
  }
  return payload.data;
}

function getStoredRequest(requestId: string): StoredRequest | null {
  if (typeof window === "undefined") return null;
  const data = sessionStorage.getItem(`${SESSION_PREFIX}${requestId}`);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

function saveStoredRequest(requestId: string, req: StoredRequest) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(`${SESSION_PREFIX}${requestId}`, JSON.stringify(req));
}

function blueprintToCurriculum(blueprintId: string, blueprint: ModuleBlueprint): CurriculumOutline {
  const coverageById = new Map(blueprint.mandatoryCoverage.map((coverage) => [coverage.coverageId, coverage]));

  const subModules = blueprint.topics.map((topic) => {
    const regulationReferences = topic.mandatoryCoverageRefs
      .map((coverageId) => coverageById.get(coverageId))
      .filter(Boolean)
      .map((coverage) => {
        if (!coverage) return "";
        return coverage.coverageType === "regulation" ? coverage.sourceReference : coverage.title;
      })
      .filter((value, index, all) => value && all.indexOf(value) === index);

    return {
      subModuleId: topic.topicId,
      title: topic.title,
      learningObjective: topic.learningOutcome,
      estimatedMinutes: topic.estimatedMinutes,
      slideCount: 0,
      regulationReferences: regulationReferences.length > 0 ? regulationReferences : [blueprint.context.jurisdiction]
    };
  });

  return {
    curriculumId: blueprintId,
    totalEstimatedMinutes: blueprint.context?.estimatedDurationMinutes || 30,
    subModules
  };
}

// Clean isolated stub slide generation service based on module data
export async function generateSlidesForBlueprint(
  blueprintId: string,
  modules: Array<{
    moduleId: string;
    title: string;
    learningObjective?: string;
    topics?: string;
    context?: string;
  }>
): Promise<Array<{
  slideId: string;
  moduleId: string;
  slideType: string;
  templateId: string;
  title: string;
  learningPoint: string;
  contentIntent: string;
}>> {
  console.log(`[Fabrication API] Stub slide generation for blueprint: ${blueprintId}`);
  // Synchronous simulated delay
  await new Promise((resolve) => setTimeout(resolve, 1500));

  // Generate dynamic matching slide details
  return modules.flatMap((mod) => [
    {
      slideId: `slide-${mod.moduleId}-1`,
      moduleId: mod.moduleId,
      slideType: "learning",
      templateId: "T1",
      title: `Introduction to ${mod.title}`,
      learningPoint: `Establishing core compliance requirements of ${mod.title}.`,
      contentIntent: `Orient the worker on regulatory rules. Objectives: ${mod.learningObjective || "compliance standards"}.`
    },
    {
      slideId: `slide-${mod.moduleId}-2`,
      moduleId: mod.moduleId,
      slideType: "learning",
      templateId: "T2",
      title: `${mod.title} Essential Standards`,
      learningPoint: `Mandatory coverage list and procedural boundaries.`,
      contentIntent: `Outline key regulations. Key topics: ${mod.topics || "Standard guidelines"}. Org context: ${mod.context || "Standard rules"}.`
    },
    {
      slideId: `slide-${mod.moduleId}-3`,
      moduleId: mod.moduleId,
      slideType: "interaction",
      templateId: "IT4",
      title: `${mod.title} Scenario Assessment`,
      learningPoint: `Decision-making challenge on ${mod.title}.`,
      contentIntent: `Present situational branching options to test capability regarding: ${mod.learningObjective || "workplace situations"}.`
    }
  ]);
}

function toStoredRequest(response: GenerateBlueprintResponse): StoredRequest {
  const blueprintWithId: ModuleBlueprint = {
    ...response.blueprint,
    blueprintId: response.blueprintId
  };

  return {
    requestId: response.blueprintId,
    title: response.blueprint.moduleName,
    status: "CURRICULUM_REVIEW",
    createdAt: response.createdAt,
    curriculum: blueprintToCurriculum(response.blueprintId, blueprintWithId),
    blueprint: blueprintWithId
  };
}

export async function submitFabricationRequest(input: IntakeFormInput): Promise<{
  requestId: string;
  status: FabricationStatus;
  estimatedCreditCost: number;
  creditBalance: number;
}> {
  const response = await fetch(`${getApiBaseUrl()}/v1/module-orchestrator/blueprints`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      ...input,
      targetCompetencyIds: input.targetCompetencyIds || []
    })
  });
  const generated = await parseBackendResponse<GenerateBlueprintResponse>(response);
  const stored = toStoredRequest(generated);
  saveStoredRequest(generated.blueprintId, stored);

  return {
    requestId: generated.blueprintId,
    status: "CURRICULUM_REVIEW",
    estimatedCreditCost: 0,
    creditBalance: 240
  };
}

export async function getFabricationRequest(requestId: string): Promise<FabricationRequestDetail> {
  const stored = getStoredRequest(requestId);
  if (stored) {
    return {
      requestId: stored.requestId,
      title: stored.title,
      status: stored.status,
      createdAt: stored.createdAt,
      curriculum: stored.curriculum,
      blueprint: stored.blueprint
    };
  }

  const response = await fetch(`${getApiBaseUrl()}/v1/module-orchestrator/blueprints/${requestId}`, {
    method: "GET",
    headers: getAuthHeaders()
  });
  const generated = await parseBackendResponse<GenerateBlueprintResponse>(response);
  const nextStored = toStoredRequest(generated);
  saveStoredRequest(requestId, nextStored);

  return {
    requestId: nextStored.requestId,
    title: nextStored.title,
    status: nextStored.status,
    createdAt: nextStored.createdAt,
    curriculum: nextStored.curriculum,
    blueprint: nextStored.blueprint
  };
}

export async function approveCurriculum(
  requestId: string,
  edits: SubModuleEdit[]
): Promise<{
  requestId: string;
  status: FabricationStatus;
}> {
  const req = getStoredRequest(requestId);
  if (req) {
    req.status = "CONTENT_GENERATING";
    if (req.curriculum) {
      req.curriculum.subModules = req.curriculum.subModules.map((subModule) => {
        const edit = edits.find((item) => item.subModuleId === subModule.subModuleId);
        return edit
          ? {
              ...subModule,
              title: edit.title,
              learningObjective: edit.learningObjective,
              estimatedMinutes: edit.estimatedMinutes
            }
          : subModule;
      });
      req.curriculum.totalEstimatedMinutes = req.curriculum.subModules.reduce(
        (total, subModule) => total + subModule.estimatedMinutes,
        0
      );
    }
    saveStoredRequest(requestId, req);
  }

  return {
    requestId,
    status: "CONTENT_GENERATING"
  };
}

export async function rejectCurriculum(
  _requestId: string,
  _rejectionNotes: string
): Promise<{
  requestId: string;
  status: FabricationStatus;
  estimatedCreditCost: number;
}> {
  void _requestId;
  void _rejectionNotes;
  throw new Error("Redesign is not implemented in this MVP slice. Submit a revised User Input V2 request instead.");
}
