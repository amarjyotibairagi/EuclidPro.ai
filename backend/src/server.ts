import http, { IncomingMessage, ServerResponse } from "http";
import { env } from "./config/env.js";
import { getSession, requireTenant, requireRole } from "./auth/session.js";
import { sendSuccess, sendError } from "./http/responses.js";
import * as tenantsRepo from "./repositories/tenantsRepository.js";
import * as usersRepo from "./repositories/usersRepository.js";
import * as masterDataRepo from "./repositories/masterDataRepository.js";
import * as complianceRepo from "./repositories/complianceRepository.js";
import * as modulesRepo from "./repositories/modulesRepository.js";
import * as assessmentsRepo from "./repositories/assessmentsRepository.js";
import * as certificatesRepo from "./repositories/certificatesRepository.js";
import * as reportsRepo from "./repositories/reportsRepository.js";
import * as notificationsRepo from "./repositories/notificationsRepository.js";
import * as settingsRepo from "./repositories/settingsRepository.js";
import * as auditRepo from "./repositories/auditRepository.js";
import * as moduleOrchestratorService from "./services/moduleOrchestratorService.js";
import * as slideOrchestratorService from "./services/slideOrchestratorService.js";
import * as slideRuntimeService from "./services/slideRuntimeService.js";
import { getMediaService, MediaServiceError } from "./services/media/index.js";
import { logAuditEvent } from "./audit/auditLogger.js";
import { getDb } from "./db/client.js";
import { sql, eq } from "drizzle-orm";
import { z } from "zod";
import * as schemas from "./http/schemas.js";
import { createId } from "./utils/id.js";
import { devLoginAccounts } from "./db/schema.js";
import { verifyTurnstileToken } from "./auth/turnstile.js";

function getRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      resolve(body);
    });
  });
}

function handleCors(req: IncomingMessage, res: ServerResponse): boolean {
  const origin = req.headers.origin || "";
  let isAllowed = false;

  if (env.frontendOrigins.includes(origin)) {
    isAllowed = true;
  }

  if (!isAllowed && env.NODE_ENV === "development") {
    const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    if (isLocalhost) {
      isAllowed = true;
    }
  }

  if (isAllowed) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-tenant-id, x-user-id, x-user-role");
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return true;
  }
  return false;
}

function validateSchema<T extends z.ZodTypeAny>(
  res: ServerResponse,
  schema: T,
  data: any
): z.infer<T> | null {
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
    sendError(res, "VALIDATION_ERROR", `Invalid input parameters: ${issues}`, 400);
    return null;
  }
  return result.data;
}

const server = http.createServer(async (req, res) => {
  if (handleCors(req, res)) return;

  const url = new URL(req.url || "", `http://${req.headers.host}`);
  const path = url.pathname;
  const method = req.method;

  // GET /health
  if (path === "/health" && method === "GET") {
    return sendSuccess(res, { status: "OK", timestamp: new Date().toISOString() });
  }

  // GET /ready
  if (path === "/ready" && method === "GET") {
    try {
      const db = getDb();
      await db.execute(sql`SELECT 1`);
      return sendSuccess(res, { status: "READY", timestamp: new Date().toISOString() });
    } catch (err) {
      console.error("Readiness check failed:", err);
      return sendError(res, "SERVICE_UNAVAILABLE", "Database connection failed", 503);
    }
  }

  // POST /auth/dev-login
  if (path === "/auth/dev-login" && method === "POST") {
    if (!env.enableDevAuth || env.NODE_ENV === "production") {
      return sendError(res, "DEV_AUTH_DISABLED", "Development authentication is disabled.", 403);
    }

    try {
      const bodyText = await getRequestBody(req);
      const body = bodyText ? JSON.parse(bodyText) : {};

      const devLoginSchema = z.object({
        loginId: z.string().min(1, "loginId is required"),
        password: z.string().min(1, "password is required"),
        turnstileToken: z.string().optional(),
      });

      const validated = devLoginSchema.safeParse(body);
      if (!validated.success) {
        const issues = validated.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
        return sendError(res, "VALIDATION_ERROR", `Invalid input parameters: ${issues}`, 400);
      }

      const { loginId, password, turnstileToken } = validated.data;

      if (!turnstileToken) {
        return sendError(res, "TURNSTILE_REQUIRED", "Human verification is required before login.", 403);
      }

      const turnstileResult = await verifyTurnstileToken(turnstileToken, req.socket.remoteAddress);
      if (!turnstileResult.success) {
        return sendError(
          res,
          "TURNSTILE_FAILED",
          "Cloudflare Turnstile verification failed. Please try again.",
          403
        );
      }

      const db = getDb();
      const [account] = await db
        .select()
        .from(devLoginAccounts)
        .where(eq(devLoginAccounts.loginId, loginId))
        .limit(1);

      if (!account || !account.enabled || account.password !== password) {
        return sendError(res, "INVALID_CREDENTIALS", "Invalid login ID or password.", 401);
      }

      let workspaces: string[] = [];
      try {
        workspaces = JSON.parse(account.workspacesJson);
      } catch {
        workspaces = [account.defaultWorkspace];
      }

      return sendSuccess(res, {
        loginId: account.loginId,
        displayName: account.displayName,
        role: account.role,
        tenantId: account.tenantId,
        userId: account.userId,
        workspaces,
        defaultWorkspace: account.defaultWorkspace,
        defaultPage: account.defaultPage,
      });
    } catch (err: any) {
      console.error("Development login error:", err.message);
      return sendError(res, "INTERNAL_SERVER_ERROR", "An unexpected error occurred.", 500);
    }
  }

  const session = getSession(req);

  try {
    const bodyText = await getRequestBody(req);
    const body = bodyText ? JSON.parse(bodyText) : {};

    // 1. Tenants Endpoints (Platform context)
    if (path === "/tenants") {
      if (!requireRole(res, session, ["PLATFORM_ADMIN", "SUPPORT_AGENT"])) return;

      if (method === "GET") {
        const list = await tenantsRepo.listTenants();
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createTenantSchema, body);
        if (!validated) return;
        const id = validated.id || createId("ten");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await tenantsRepo.createTenant({ ...validated, id, createdAt });
        await logAuditEvent({
          tenantId: null,
          userId: session.userId,
          actorName: "PLATFORM ADMIN 001",
          action: "Tenant Created",
          details: `Registered new tenant workspace: ${created.name}`,
          category: "Administrative",
        });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateTenantSchema, body);
        if (!validated) return;
        const updated = await tenantsRepo.updateTenant(id, validated);
        return sendSuccess(res, updated);
      }
    }

    if (path === "/api/v1/media/search" || path === "/v1/media/search") {
      if (method !== "GET") {
        return sendError(res, "METHOD_NOT_ALLOWED", "Method not allowed", 405);
      }

      const query = url.searchParams.get("q") || "";
      const orientation = url.searchParams.get("orientation") || undefined;
      const pageParam = url.searchParams.get("page");
      const perPageParam = url.searchParams.get("perPage");
      const page = pageParam ? Number(pageParam) : undefined;
      const perPage = perPageParam ? Number(perPageParam) : undefined;

      if (orientation && !["landscape", "portrait", "square"].includes(orientation)) {
        return sendError(
          res,
          "INVALID_MEDIA_ORIENTATION",
          "orientation must be one of: landscape, portrait, square",
          400
        );
      }

      if (page !== undefined && (!Number.isInteger(page) || page < 1)) {
        return sendError(res, "INVALID_MEDIA_PAGE", "page must be a positive integer", 400);
      }

      if (perPage !== undefined && (!Number.isInteger(perPage) || perPage < 1 || perPage > 40)) {
        return sendError(res, "INVALID_MEDIA_PER_PAGE", "perPage must be an integer from 1 to 40", 400);
      }

      try {
        const result = await getMediaService().searchImages({
          keywords: query.split(/\s+/).filter(Boolean),
          orientation: orientation as "landscape" | "portrait" | "square" | undefined,
          page,
          perPage,
          type: "image",
        });
        return sendSuccess(res, result);
      } catch (err) {
        if (err instanceof MediaServiceError) {
          return sendError(res, err.code, err.message, err.statusCode);
        }
        return sendError(res, "MEDIA_SEARCH_FAILED", "Media search failed.", 502);
      }
    }

    // Tenant ID Context Check for the remaining endpoints
    const tenantId = requireTenant(res, session);
    if (!tenantId) return;

    const moduleBlueprintPath = /^\/(?:api\/)?v1\/module-orchestrator\/blueprints(?:\/([^/]+))?$/.exec(path);
    if (moduleBlueprintPath) {
      const blueprintId = moduleBlueprintPath[1];

      if (method === "POST" && !blueprintId) {
        const validated = validateSchema(res, schemas.generateModuleBlueprintSchema, body);
        if (!validated) return;
        const result = await moduleOrchestratorService.generateModuleBlueprint({
          tenantId,
          userId: session.userId,
          input: validated,
        });
        return sendSuccess(res, result, 201);
      }

      if (method === "GET" && blueprintId) {
        const result = await moduleOrchestratorService.getModuleBlueprint(tenantId, blueprintId);
        if (!result) {
          return sendError(res, "NOT_FOUND", "Module blueprint was not found.", 404);
        }
        return sendSuccess(res, result);
      }
    }

    const slideBlueprintPath = /^\/(?:api\/)?v1\/slide-orchestrator\/blueprints(?:\/([^/]+)(?:\/(approve|reject))?)?$/.exec(path);
    if (slideBlueprintPath) {
      const slideBlueprintId = slideBlueprintPath[1];
      const action = slideBlueprintPath[2];

      if (method === "POST" && !slideBlueprintId) {
        const validated = validateSchema(res, schemas.initiateSlideBlueprintSchema, body);
        if (!validated) return;
        const result = await slideOrchestratorService.initiateSlideBlueprint({
          tenantId,
          userId: session.userId,
          moduleBlueprintId: validated.moduleBlueprintId,
          onlyTopicIds: validated.onlyTopicIds,
        });
        return sendSuccess(res, result, 202);
      }

      if (method === "GET" && slideBlueprintId && !action) {
        const result = await slideOrchestratorService.getSlideBlueprintDetail({
          tenantId,
          slideBlueprintId,
        });
        if (!result) {
          return sendError(res, "NOT_FOUND", "Slide blueprint was not found.", 404);
        }
        console.log("[Slide Orchestrator] Poll detail", {
          tenantId,
          slideBlueprintId,
          status: result.status,
          totalSlideCount: result.totalSlideCount,
          generationCount: result.generationCount,
        });
        return sendSuccess(res, result);
      }

      if (method === "POST" && slideBlueprintId && action === "approve") {
        const validated = validateSchema(res, schemas.approveSlideBlueprintSchema, body);
        if (!validated) return;
        const result = await slideOrchestratorService.approveSlideBlueprint({
          tenantId,
          slideBlueprintId,
          edits: validated.edits,
        });
        return sendSuccess(res, result);
      }

      if (method === "POST" && slideBlueprintId && action === "reject") {
        const validated = validateSchema(res, schemas.rejectSlideBlueprintSchema, body);
        if (!validated) return;
        const result = await slideOrchestratorService.rejectSlideBlueprint({
          tenantId,
          slideBlueprintId,
          rejectionNotes: validated.rejectionNotes,
        });
        return sendSuccess(res, result);
      }

      return sendError(res, "METHOD_NOT_ALLOWED", "Method not allowed", 405);
    }

    // Slide Runtime Endpoints (Stage 03 compiled slides output)
    const slideRuntimePath = /^\/(?:api\/)?v1\/slide-runtimes(?:\/([^/]+)(?:\/(approve))?)?$/.exec(path);
    if (slideRuntimePath) {
      const slideRuntimeId = slideRuntimePath[1];
      const action = slideRuntimePath[2];

      if (method === "POST" && !slideRuntimeId) {
        const validated = validateSchema(res, schemas.initiateSlideRuntimeSchema, body);
        if (!validated) return;
        const result = await slideRuntimeService.initiateSlideRuntime({
          tenantId,
          userId: session.userId,
          slideBlueprintId: validated.slideBlueprintId,
        });
        return sendSuccess(res, result, 202);
      }

      if (method === "GET" && slideRuntimeId && slideRuntimeId !== "blueprint" && !action) {
        const result = await slideRuntimeService.getSlideRuntimeDetail({
          tenantId,
          slideRuntimeId,
        });
        if (!result) {
          return sendError(res, "NOT_FOUND", "Slide runtime was not found.", 404);
        }
        return sendSuccess(res, result);
      }

      if (method === "POST" && slideRuntimeId && action === "approve") {
        const validated = validateSchema(res, schemas.approveSlideRuntimeSchema, body);
        if (!validated) return;
        const result = await slideRuntimeService.approveSlideRuntime({
          tenantId,
          slideRuntimeId,
          edits: validated.edits,
        });
        return sendSuccess(res, result);
      }
    }

    const slideRuntimeBlueprintPath = /^\/(?:api\/)?v1\/slide-runtimes\/blueprint\/([^/]+)$/.exec(path);
    if (slideRuntimeBlueprintPath) {
      const slideBlueprintId = slideRuntimeBlueprintPath[1];
      if (method === "GET") {
        const result = await slideRuntimeService.getSlideRuntimeByBlueprint({
          tenantId,
          slideBlueprintId,
        });
        if (!result) {
          return sendError(res, "NOT_FOUND", "Slide runtime was not found.", 404);
        }
        return sendSuccess(res, result);
      }
    }

    // 2. Users Endpoints
    if (path === "/users") {
      if (method === "GET") {
        const list = await usersRepo.listUsers(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createUserSchema, body);
        if (!validated) return;
        const id = validated.id || createId("usr");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await usersRepo.createUser(tenantId, { ...validated, id, createdAt });
        await logAuditEvent({
          tenantId,
          userId: session.userId,
          actorName: "TENANT ADMIN 002",
          action: "User Created",
          details: `Created user record: ${created.name} (${created.email})`,
          category: "Security",
        });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateUserSchema, body);
        if (!validated) return;
        const updated = await usersRepo.updateUser(tenantId, id, validated);
        return sendSuccess(res, updated);
      }
    }

    // 3. Teams Endpoints
    if (path === "/master-data/teams") {
      if (method === "GET") {
        const list = await masterDataRepo.listTeams(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createTeamSchema, body);
        if (!validated) return;
        const id = validated.id || createId("team");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await masterDataRepo.createTeam(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateTeamSchema, body);
        if (!validated) return;
        const updated = await masterDataRepo.updateTeam(tenantId, id, validated);
        return sendSuccess(res, updated);
      }
    }

    // 4. Job Roles Endpoints
    if (path === "/master-data/job-roles") {
      if (method === "GET") {
        const list = await masterDataRepo.listJobRoles(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createJobRoleSchema, body);
        if (!validated) return;
        const id = validated.id || createId("role");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await masterDataRepo.createJobRole(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateJobRoleSchema, body);
        if (!validated) return;
        const updated = await masterDataRepo.updateJobRole(tenantId, id, validated);
        return sendSuccess(res, updated);
      }
    }

    // 5. Sites Endpoints
    if (path === "/master-data/sites") {
      if (method === "GET") {
        const list = await masterDataRepo.listSites(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createSiteSchema, body);
        if (!validated) return;
        const id = validated.id || createId("site");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await masterDataRepo.createSite(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateSiteSchema, body);
        if (!validated) return;
        const updated = await masterDataRepo.updateSite(tenantId, id, validated);
        return sendSuccess(res, updated);
      }
    }

    // 6. Work Areas Endpoints
    if (path === "/master-data/work-areas") {
      if (method === "GET") {
        const list = await masterDataRepo.listWorkAreas(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createWorkAreaSchema, body);
        if (!validated) return;
        const id = validated.id || createId("work");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await masterDataRepo.createWorkArea(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateWorkAreaSchema, body);
        if (!validated) return;
        const updated = await masterDataRepo.updateWorkArea(tenantId, id, validated);
        return sendSuccess(res, updated);
      }
    }

    // 7. Compliance Competencies Endpoints
    if (path === "/compliance/competencies") {
      if (method === "GET") {
        const list = await complianceRepo.listCompetencies(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createCompetencySchema, body);
        if (!validated) return;
        const id = validated.id || createId("comp");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await complianceRepo.createCompetency(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateCompetencySchema, body);
        if (!validated) return;
        const updated = await complianceRepo.updateCompetency(tenantId, id, validated);
        return sendSuccess(res, updated);
      }
    }

    // 8. Compliance Rules Endpoints
    if (path === "/compliance/rules") {
      if (method === "GET") {
        const list = await complianceRepo.listRules(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createRuleSchema, body);
        if (!validated) return;
        const id = validated.id || createId("rule");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await complianceRepo.createRule(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateRuleSchema, body);
        if (!validated) return;
        const updated = await complianceRepo.updateRule(tenantId, id, validated);
        return sendSuccess(res, updated);
      }
    }

    // 9. Compliance Mappings Endpoints
    if (path === "/compliance/mappings") {
      if (method === "GET") {
        const list = await complianceRepo.listMappings(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createMappingSchema, body);
        if (!validated) return;
        const id = validated.id || createId("map");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await complianceRepo.createMapping(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateMappingSchema, body);
        if (!validated) return;
        const updated = await complianceRepo.updateMapping(tenantId, id, validated);
        return sendSuccess(res, updated);
      }
    }

    // 10. Compliance Records Endpoints
    if (path === "/compliance/records") {
      if (method === "GET") {
        const list = await complianceRepo.listComplianceRecords(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createComplianceRecordSchema, body);
        if (!validated) return;
        const id = validated.id || createId("rec");
        const createdAt = validated.createdAt || new Date().toISOString();
        const updated = await complianceRepo.updateComplianceRecord(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, updated);
      }
    }

    // 11. Modules Endpoints
    if (path === "/modules") {
      if (method === "GET") {
        const list = await modulesRepo.listModules(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createModuleSchema, body);
        if (!validated) return;
        const id = validated.id || createId("mod");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await modulesRepo.createModule(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateModuleSchema, body);
        if (!validated) return;
        const updated = await modulesRepo.updateModule(tenantId, id, validated);
        return sendSuccess(res, updated);
      }
    }

    // 12. Assessments Endpoints
    if (path === "/assessments") {
      if (method === "GET") {
        const list = await assessmentsRepo.listScheduledAssessments(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createScheduledAssessmentSchema, body);
        if (!validated) return;
        const id = validated.id || createId("sched");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await assessmentsRepo.createScheduledAssessment(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateScheduledAssessmentSchema, body);
        if (!validated) return;
        const updated = await assessmentsRepo.updateScheduledAssessment(tenantId, id, validated);
        return sendSuccess(res, updated);
      }
    }

    // 13. Certificates Endpoints
    if (path === "/certificates") {
      if (method === "GET") {
        const list = await certificatesRepo.listCertificates(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createCertificateSchema, body);
        if (!validated) return;
        const id = validated.id || createId("cert");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await certificatesRepo.createCertificate(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, created, 201);
      }
      if (method === "PATCH") {
        const id = url.searchParams.get("id");
        if (!id) return sendError(res, "MISSING_ID", "ID parameter is required");
        const validated = validateSchema(res, schemas.updateCertificateSchema, body);
        if (!validated) return;
        const updated = await certificatesRepo.updateCertificate(tenantId, id, validated);
        return sendSuccess(res, updated);
      }
    }

    // 14. Reports Endpoints
    if (path === "/reports") {
      if (method === "GET") {
        const list = await reportsRepo.listReports(tenantId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createReportRunSchema, body);
        if (!validated) return;
        const id = validated.id || createId("rep");
        const generatedAt = validated.generatedAt || new Date().toISOString();
        const created = await reportsRepo.createReportRun(tenantId, { ...validated, id, generatedAt });
        return sendSuccess(res, created, 201);
      }
    }

    // 15. Notifications Endpoints
    if (path === "/notifications") {
      if (method === "GET") {
        const userId = url.searchParams.get("userId") || undefined;
        const list = await notificationsRepo.listNotifications(tenantId, userId);
        return sendSuccess(res, list);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.createNotificationSchema, body);
        if (!validated) return;
        const id = validated.id || createId("ntf");
        const createdAt = validated.createdAt || new Date().toISOString();
        const created = await notificationsRepo.createNotification(tenantId, { ...validated, id, createdAt });
        return sendSuccess(res, created, 201);
      }
    }

    // 16. Settings Endpoints
    if (path === "/settings") {
      if (method === "GET") {
        const current = await settingsRepo.getSettings(tenantId);
        return sendSuccess(res, current);
      }
      if (method === "POST") {
        const validated = validateSchema(res, schemas.updateSettingsSchema, body);
        if (!validated) return;
        const updated = await settingsRepo.updateSettings(tenantId, validated);
        return sendSuccess(res, updated);
      }
    }

    // 17. Audit Endpoints
    if (path === "/audit") {
      if (method === "GET") {
        const list = await auditRepo.listAuditEvents(tenantId);
        return sendSuccess(res, list);
      }
    }

    return sendError(res, "NOT_FOUND", "Endpoint not found", 404);
  } catch (err: any) {
    if (err instanceof SyntaxError) {
      return sendError(res, "BAD_REQUEST", "Invalid JSON body", 400);
    }
    if (err?.name === "ModuleBlueprintGenerationError") {
      return sendError(res, err.code || "AI_BLUEPRINT_ERROR", err.message, 502);
    }
    if (err?.name === "SlideOrchestratorError") {
      return sendError(
        res,
        err.code || "SLIDE_ORCHESTRATOR_ERROR",
        err.message,
        err.statusCode || 500
      );
    }
    console.error("Internal Server Error:", err);
    return sendError(res, "INTERNAL_SERVER_ERROR", "An unexpected error occurred", 500);
  }
});

server.listen(env.PORT, env.HOST, () => {
  console.log(`[EuclidPro Backend] Server listening on ${env.HOST}:${env.PORT} in ${env.NODE_ENV} mode.`);
});
