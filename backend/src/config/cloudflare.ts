import Cloudflare from "cloudflare";
import "dotenv/config";

export interface CloudflareRuntimeConfig {
  apiToken: string;
  accountId?: string;
  zoneId: string;
  zoneName?: string;
  frontendHostname?: string;
  frontendTarget?: string;
  frontendProxied: boolean;
}

export interface FrontendDnsRecordInput {
  hostname?: string;
  target?: string;
  proxied?: boolean;
  ttl?: number;
}

let cloudflareClient: Cloudflare | null = null;

function requiredEnv(name: string, value: string | undefined): string {
  if (!value || value.trim() === "") {
    throw new Error(`${name} is required before Cloudflare operations can run.`);
  }
  return value.trim();
}

function optionalEnv(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function booleanEnv(value: string | undefined, fallback: boolean): boolean {
  if (!value) return fallback;
  return value.toLowerCase() === "true";
}

export function getCloudflareConfig(env: NodeJS.ProcessEnv = process.env): CloudflareRuntimeConfig {
  return {
    apiToken: requiredEnv("CLOUDFLARE_API_TOKEN", env.CLOUDFLARE_API_TOKEN),
    accountId: optionalEnv(env.CLOUDFLARE_ACCOUNT_ID),
    zoneId: requiredEnv("CLOUDFLARE_ZONE_ID", env.CLOUDFLARE_ZONE_ID),
    zoneName: optionalEnv(env.CLOUDFLARE_ZONE_NAME),
    frontendHostname: optionalEnv(env.CLOUDFLARE_FRONTEND_HOSTNAME),
    frontendTarget: optionalEnv(env.CLOUDFLARE_FRONTEND_TARGET),
    frontendProxied: booleanEnv(env.CLOUDFLARE_FRONTEND_PROXIED, true)
  };
}

export function getCloudflareClient(): Cloudflare {
  if (!cloudflareClient) {
    const config = getCloudflareConfig();
    cloudflareClient = new Cloudflare({ apiToken: config.apiToken });
  }

  return cloudflareClient;
}

export function resetCloudflareClientForTests(): void {
  cloudflareClient = null;
}

export async function upsertFrontendCnameRecord(input: FrontendDnsRecordInput = {}) {
  const config = getCloudflareConfig();
  const client = getCloudflareClient();
  const hostname = input.hostname ?? config.frontendHostname;
  const target = input.target ?? config.frontendTarget;

  if (!hostname) {
    throw new Error("CLOUDFLARE_FRONTEND_HOSTNAME is required to create the frontend DNS record.");
  }

  if (!target) {
    throw new Error("CLOUDFLARE_FRONTEND_TARGET is required to create the frontend DNS record.");
  }

  const recordParams = {
    zone_id: config.zoneId,
    type: "CNAME" as const,
    name: hostname,
    content: target,
    proxied: input.proxied ?? config.frontendProxied,
    ttl: input.ttl ?? 1
  };

  for await (const record of client.dns.records.list({
    zone_id: config.zoneId,
    name: { exact: hostname },
    type: "CNAME"
  })) {
    return client.dns.records.edit(record.id, recordParams);
  }

  return client.dns.records.create(recordParams);
}
