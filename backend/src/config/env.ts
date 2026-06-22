import { z } from "zod";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid connection URL"),
  PORT: z.coerce.number().default(4000),
  HOST: z.string().default("127.0.0.1"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  FRONTEND_ORIGINS: z.string().default("http://localhost:3000,http://127.0.0.1:3000"),
  ENABLE_DEV_AUTH: z.string().optional().default("false").transform((val) => val === "true"),
  TURNSTILE_SECRET_KEY: z.string().min(1).default("1x0000000000000000000000000000000AA"),
  GOOGLE_CLOUD_PROJECT: z.string().optional(),
  GOOGLE_CLOUD_PROJECT_ID: z.string().optional(),
  GOOGLE_CLOUD_LOCATION: z.string().optional(),
  GOOGLE_CLOUD_API_KEY: z.string().optional(),
  VERTEX_AI_API_ENDPOINT: z.string().optional(),
  PEXELS_API_KEY: z.string().optional(),
  PEXELS_API_BASE_URL: z.string().url().optional().default("https://api.pexels.com/v1"),
  FABRICATION_AI_PROVIDER: z.string().optional(),
  FABRICATION_AI_MODEL: z.string().optional(),
  FABRICATION_AI_TEMPERATURE: z.coerce.number().min(0).max(2).optional().default(0.4),
  FABRICATION_AI_TIMEOUT_MS: z.coerce.number().int().positive().optional().default(90000),
  SLIDE_ORCHESTRATOR_CONCURRENCY: z.coerce.number().int().positive().optional().default(3),
  STAGE01_AI_MODEL: z.string().optional(),
  STAGE01_FALLBACK_AI_MODEL: z.string().optional(),
  STAGE02_FALLBACK_AI_MODEL: z.string().optional(),
  STAGE03_FALLBACK_AI_MODEL: z.string().optional(),
  VERTEX_AI_MODEL: z.string().optional().default("gemini-3.5-flash"),
  VERTEX_AI_TEMPERATURE: z.coerce.number().min(0).max(2).optional().default(0.4),
  VERTEX_AI_TOP_P: z.coerce.number().min(0).max(1).optional().default(0.95),
  VERTEX_AI_MAX_RETRIES: z.coerce.number().int().min(0).max(5).optional().default(2),
  VERTEX_AI_THINKING_LEVEL: z.enum(["MINIMAL", "LOW", "MEDIUM", "HIGH"]).optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.format());
  process.exit(1);
}

if (
  parsed.data.NODE_ENV === "production" &&
  parsed.data.TURNSTILE_SECRET_KEY === "1x0000000000000000000000000000000AA"
) {
  console.error("TURNSTILE_SECRET_KEY must be set to a production secret key when NODE_ENV=production.");
  process.exit(1);
}

export const env = {
  ...parsed.data,
  frontendOrigins: parsed.data.FRONTEND_ORIGINS.split(",").map((o) => o.trim()),
  enableDevAuth: parsed.data.ENABLE_DEV_AUTH,
  turnstileSecretKey: parsed.data.TURNSTILE_SECRET_KEY,
  googleCloudProject: parsed.data.GOOGLE_CLOUD_PROJECT || parsed.data.GOOGLE_CLOUD_PROJECT_ID,
  googleCloudProjectId: parsed.data.GOOGLE_CLOUD_PROJECT_ID || parsed.data.GOOGLE_CLOUD_PROJECT,
  googleCloudLocation: parsed.data.GOOGLE_CLOUD_LOCATION,
  googleCloudApiKey: parsed.data.GOOGLE_CLOUD_API_KEY,
  vertexAiApiEndpoint: parsed.data.VERTEX_AI_API_ENDPOINT,
  pexelsApiKey: parsed.data.PEXELS_API_KEY,
  pexelsApiBaseUrl: parsed.data.PEXELS_API_BASE_URL,
  fabricationAiProvider: parsed.data.FABRICATION_AI_PROVIDER || "vertex-ai",
  fabricationAiModel: parsed.data.FABRICATION_AI_MODEL || parsed.data.VERTEX_AI_MODEL,
  stage01AiModel: parsed.data.STAGE01_AI_MODEL || parsed.data.FABRICATION_AI_MODEL || parsed.data.VERTEX_AI_MODEL,
  stage01FallbackAiModel: parsed.data.STAGE01_FALLBACK_AI_MODEL || parsed.data.VERTEX_AI_MODEL,
  stage02FallbackAiModel:
    parsed.data.STAGE02_FALLBACK_AI_MODEL ||
    parsed.data.STAGE01_AI_MODEL ||
    parsed.data.FABRICATION_AI_MODEL ||
    parsed.data.VERTEX_AI_MODEL,
  stage03FallbackAiModel:
    parsed.data.STAGE03_FALLBACK_AI_MODEL ||
    parsed.data.STAGE01_AI_MODEL ||
    parsed.data.FABRICATION_AI_MODEL ||
    parsed.data.VERTEX_AI_MODEL,
  fabricationAiTemperature: parsed.data.FABRICATION_AI_TEMPERATURE,
  fabricationAiTimeoutMs: parsed.data.FABRICATION_AI_TIMEOUT_MS,
  slideOrchestratorConcurrency: parsed.data.SLIDE_ORCHESTRATOR_CONCURRENCY,
  vertexAiModel: parsed.data.VERTEX_AI_MODEL,
  vertexAiTemperature: parsed.data.VERTEX_AI_TEMPERATURE,
  vertexAiTopP: parsed.data.VERTEX_AI_TOP_P,
  vertexAiMaxRetries: parsed.data.VERTEX_AI_MAX_RETRIES,
  vertexAiThinkingLevel: parsed.data.VERTEX_AI_THINKING_LEVEL,
};
