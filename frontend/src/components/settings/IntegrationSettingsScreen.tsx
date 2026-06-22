"use client";
import React, { useState } from "react";
import { Link2, Link2Off, Key, Radio, Save } from "lucide-react";
import { IntegrationConfig } from "../../data/settings";

interface IntegrationSettingsScreenProps {
  integrations: IntegrationConfig[];
  onUpdateIntegration: (integration: IntegrationConfig) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function IntegrationSettingsScreen({
  integrations,
  onUpdateIntegration,
  showToast
}: IntegrationSettingsScreenProps) {
  // Local state to track key/webhook modifications per integration
  const [editedConfigs, setEditedConfigs] = useState<Record<string, { key: string; webhook: string }>>({});

  const handleFieldChange = (id: string, field: "key" | "webhook", value: string) => {
    const original = integrations.find((i) => i.id === id);
    if (!original) return;

    setEditedConfigs((prev) => ({
      ...prev,
      [id]: {
        key: prev[id]?.key ?? original.apiKeySnippet,
        webhook: prev[id]?.webhook ?? original.webhookUrl,
        [field]: value
      }
    }));
  };

  const handleToggleStatus = (integration: IntegrationConfig) => {
    const nextStatus = integration.status === "Connected" ? "Disconnected" : "Connected";
    onUpdateIntegration({
      ...integration,
      status: nextStatus
    });
    showToast("success", `Integration "${integration.systemName}" is now ${nextStatus.toLowerCase()}.`);
  };

  const handleSaveConfig = (e: React.FormEvent, integration: IntegrationConfig) => {
    e.preventDefault();
    const edited = editedConfigs[integration.id];
    if (!edited) {
      showToast("info", "No changes made to config.");
      return;
    }

    onUpdateIntegration({
      ...integration,
      apiKeySnippet: edited.key,
      webhookUrl: edited.webhook
    });
    showToast("success", `Credentials for "${integration.systemName}" saved successfully.`);
  };

  const getStatusBadgeClass = (status: IntegrationConfig["status"]) => {
    switch (status) {
      case "Connected":
        return "bg-color-success-bg text-color-success border-color-success/15";
      case "Pending":
        return "bg-color-warning-bg text-brand-gold border-brand-gold/15";
      case "Disconnected":
        return "bg-color-error-bg text-color-danger border-color-danger/15";
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="space-y-4">
        {integrations.map((item) => {
          const edited = editedConfigs[item.id] ?? { key: item.apiKeySnippet, webhook: item.webhookUrl };
          const isConnected = item.status === "Connected";

          return (
            <div
              key={item.id}
              className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md space-y-4 transition-default"
            >
              {/* Header block */}
              <div className="flex items-center justify-between border-b border-color-border-subtle pb-3">
                <div>
                  <h4 className="font-display font-bold text-sm text-brand-navy">
                    {item.systemName}
                  </h4>
                  <span className="text-[10px] text-text-muted font-mono">
                    ID: {item.id}
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-0.5 rounded-radius-full text-[10px] font-bold border uppercase tracking-wider ${getStatusBadgeClass(item.status)}`}>
                    {item.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item)}
                    className={`p-1.5 rounded border text-xs font-semibold flex items-center gap-1 transition-default ${
                      isConnected
                        ? "bg-bg-surface hover:bg-color-error-bg hover:text-color-danger hover:border-color-danger/30 text-text-secondary border-color-border-default"
                        : "bg-brand-teal text-bg-white hover:bg-brand-teal/90 border-transparent shadow-sm"
                    }`}
                  >
                    {isConnected ? (
                      <>
                        <Link2Off size={14} /> Disconnect
                      </>
                    ) : (
                      <>
                        <Link2 size={14} /> Connect
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Form block */}
              <form onSubmit={(e) => handleSaveConfig(e, item)} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* API Key */}
                  <div className="space-y-1.5">
                    <label className="font-bold text-text-primary uppercase tracking-wide flex items-center gap-1">
                      <Key size={12} className="text-brand-teal" /> API Access Key / Token
                    </label>
                    <input
                      type="text"
                      required
                      value={edited.key}
                      onChange={(e) => handleFieldChange(item.id, "key", e.target.value)}
                      className="w-full h-8 px-2 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs font-mono text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                    />
                  </div>

                  {/* Webhook Endpoint */}
                  <div className="space-y-1.5">
                    <label className="font-bold text-text-primary uppercase tracking-wide flex items-center gap-1">
                      <Radio size={12} className="text-brand-teal" /> Webhook Listener URL
                    </label>
                    <input
                      type="url"
                      required
                      value={edited.webhook}
                      onChange={(e) => handleFieldChange(item.id, "webhook", e.target.value)}
                      className="w-full h-8 px-2 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs font-mono text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                    />
                  </div>

                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-bg-surface hover:bg-bg-subtle border border-color-border-default text-brand-navy rounded-radius-md text-[11px] font-bold shadow-sm flex items-center gap-1 transition-default"
                  >
                    <Save size={12} className="text-brand-teal" /> Save Config
                  </button>
                </div>
              </form>

            </div>
          );
        })}
      </div>
    </div>
  );
}
