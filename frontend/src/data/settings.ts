export interface TenantSettings {
  tenantName: string;
  industry: string;
  primaryLocale: string;
  brandingLogoUrl: string;
}

export interface SecuritySettings {
  mfaRequired: boolean;
  sessionTimeoutMinutes: number;
  passwordMinLength: number;
  accessReviewCadenceMonths: number;
}

export interface IntegrationConfig {
  id: string;
  systemName: string;
  status: "Connected" | "Disconnected" | "Pending";
  apiKeySnippet: string;
  webhookUrl: string;
}

export const initialTenantSettings: TenantSettings = {
  tenantName: "Euclid Global Operations",
  industry: "Energy & Infrastructure",
  primaryLocale: "en-US",
  brandingLogoUrl: "/branding/euclid-logo.svg"
};

export const initialSecuritySettings: SecuritySettings = {
  mfaRequired: true,
  sessionTimeoutMinutes: 30,
  passwordMinLength: 12,
  accessReviewCadenceMonths: 6
};

export const initialIntegrations: IntegrationConfig[] = [
  {
    id: "int-1",
    systemName: "Core HRIS System Sync",
    status: "Connected",
    apiKeySnippet: "ak_live_...4a92x",
    webhookUrl: "https://api.euclidpro.local/webhooks/hris-sync"
  },
  {
    id: "int-2",
    systemName: "Active Directory SSO Integration",
    status: "Connected",
    apiKeySnippet: "ak_live_...93f4s",
    webhookUrl: "https://api.euclidpro.local/webhooks/ad-sso"
  },
  {
    id: "int-3",
    systemName: "External Compliance Reporting API",
    status: "Pending",
    apiKeySnippet: "ak_live_...77a1p",
    webhookUrl: "https://api.euclidpro.local/webhooks/compliance-api"
  }
];
