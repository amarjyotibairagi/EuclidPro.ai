"use client";
import React, { useState } from "react";
import { Building, Shield, Bell, Link2 } from "lucide-react";
import type { NavItem } from "../../types/navigation";
import { TenantSettings, SecuritySettings, IntegrationConfig } from "../../data/settings";
import { NotificationRule } from "../../data/notifications";

import GeneralSettingsScreen from "./GeneralSettingsScreen";
import SecuritySettingsScreen from "./SecuritySettingsScreen";
import NotificationSettingsScreen from "./NotificationSettingsScreen";
import IntegrationSettingsScreen from "./IntegrationSettingsScreen";

interface SettingsRouterProps {
  activeItem: NavItem;
  tenantSettings: TenantSettings;
  onSaveTenantSettings: (s: TenantSettings) => void;
  securitySettings: SecuritySettings;
  onSaveSecuritySettings: (s: SecuritySettings) => void;
  notificationRules: NotificationRule[];
  onToggleNotificationRule: (id: string) => void;
  integrations: IntegrationConfig[];
  onUpdateIntegration: (i: IntegrationConfig) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

const routeTabMap: Record<string, string> = {
  ad_settings: "general",
  ad_set_branding: "general",
  ad_set_roles: "security",
  ad_set_languages: "general",
  ad_set_integrations: "integrations"
};

export default function SettingsRouter({
  activeItem,
  tenantSettings,
  onSaveTenantSettings,
  securitySettings,
  onSaveSecuritySettings,
  notificationRules,
  onToggleNotificationRule,
  integrations,
  onUpdateIntegration,
  showToast
}: SettingsRouterProps) {
  const [activeTab, setActiveTab] = useState<string>(routeTabMap[activeItem.id] ?? "general");

  const renderActiveTab = () => {
    switch (activeTab) {
      case "general":
        return (
          <GeneralSettingsScreen
            settings={tenantSettings}
            onSave={onSaveTenantSettings}
            showToast={showToast}
          />
        );
      case "security":
        return (
          <SecuritySettingsScreen
            settings={securitySettings}
            onSave={onSaveSecuritySettings}
            showToast={showToast}
          />
        );
      case "notifications":
        return (
          <NotificationSettingsScreen
            rules={notificationRules}
            onToggleRule={onToggleNotificationRule}
            showToast={showToast}
          />
        );
      case "integrations":
        return (
          <IntegrationSettingsScreen
            integrations={integrations}
            onUpdateIntegration={onUpdateIntegration}
            showToast={showToast}
          />
        );
      default:
        return null;
    }
  };

  const tabs = [
    { id: "general", label: "General Settings", icon: Building },
    { id: "security", label: "Security Policies", icon: Shield },
    { id: "notifications", label: "Notification Rules", icon: Bell },
    { id: "integrations", label: "Connected Systems", icon: Link2 }
  ];

  return (
    <div className="space-y-6">
      
      {/* Tabs navigation bar */}
      <div className="card-hover flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-sm">
        <div className="flex flex-wrap gap-2 w-full">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-radius-md text-xs font-semibold transition-default ${
                  isActive
                    ? "bg-brand-navy text-bg-white shadow-sm font-bold"
                    : "text-text-secondary hover:bg-bg-subtle hover:text-brand-navy"
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content pane */}
      <div className="space-y-6">
        {renderActiveTab()}
      </div>

    </div>
  );
}
