import { useState, useCallback } from "react";
import {
  initialTenantSettings,
  initialSecuritySettings,
  initialIntegrations,
  TenantSettings,
  SecuritySettings,
  IntegrationConfig
} from "../data/settings";
import { initialAuditEvents, AuditEvent } from "../data/audit";

export function useSettingsData() {
  const [tenantSettings, setTenantSettings] = useState<TenantSettings>(initialTenantSettings);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(initialSecuritySettings);
  const [integrations, setIntegrations] = useState<IntegrationConfig[]>(initialIntegrations);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(initialAuditEvents);

  const handleSaveTenantSettings = useCallback((newSettings: TenantSettings) => {
    setTenantSettings(newSettings);
  }, []);

  const handleSaveSecuritySettings = useCallback((newSettings: SecuritySettings) => {
    setSecuritySettings(newSettings);
  }, []);

  const handleUpdateIntegration = useCallback((updated: IntegrationConfig) => {
    setIntegrations((prev) => prev.map((item) => item.id === updated.id ? updated : item));
  }, []);

  return {
    tenantSettings,
    securitySettings,
    integrations,
    auditEvents,
    setTenantSettings,
    setSecuritySettings,
    setIntegrations,
    setAuditEvents,
    handleSaveTenantSettings,
    handleSaveSecuritySettings,
    handleUpdateIntegration
  };
}
