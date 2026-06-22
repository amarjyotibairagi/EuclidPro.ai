"use client";
import React, { useState } from "react";
import { Search, Mail, Bell, MessageSquare, ToggleLeft, ToggleRight } from "lucide-react";
import { NotificationRule } from "../../data/notifications";

interface NotificationRulesScreenProps {
  rules: NotificationRule[];
  onToggleRule: (id: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function NotificationRulesScreen({
  rules,
  onToggleRule,
  showToast
}: NotificationRulesScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRules = rules.filter((rule) =>
    rule.eventTrigger.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rule.recipientRole.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggle = (rule: NotificationRule) => {
    onToggleRule(rule.id);
    const action = !rule.enabled ? "enabled" : "disabled";
    showToast("success", `Rule "${rule.eventTrigger}" has been ${action}.`);
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case "Email":
        return <Mail size={12} className="text-brand-teal" />;
      case "In-App":
        return <Bell size={12} className="text-brand-gold" />;
      case "SMS":
        return <MessageSquare size={12} className="text-brand-navy" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search Row */}
      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search notification delivery rules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>
      </div>

      {/* Rules Grid */}
      {filteredRules.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRules.map((rule) => (
            <div
              key={rule.id}
              className={`card-hover bg-bg-white p-6 rounded-radius-md border shadow-md flex flex-col justify-between h-44 transition-default ${
                rule.enabled ? "border-color-border-default" : "border-color-border-subtle opacity-75"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-text-muted font-mono bg-bg-surface px-2 py-0.5 rounded border border-color-border-subtle">
                    {rule.id}
                  </span>
                  
                  {/* Switch Toggle */}
                  <button
                    onClick={() => handleToggle(rule)}
                    className="focus:outline-none"
                    aria-label={`Toggle rule: ${rule.eventTrigger}`}
                    title={rule.enabled ? "Disable Rule" : "Enable Rule"}
                  >
                    {rule.enabled ? (
                      <ToggleRight size={28} className="text-brand-teal" />
                    ) : (
                      <ToggleLeft size={28} className="text-text-muted" />
                    )}
                  </button>
                </div>

                <div>
                  <h3 className="font-display font-extrabold text-sm text-brand-navy">
                    {rule.eventTrigger}
                  </h3>
                  <p className="text-xs text-text-muted mt-1">
                    Recipients: <strong className="text-brand-navy">{rule.recipientRole}</strong>
                  </p>
                </div>
              </div>

              {/* Delivery Channels */}
              <div className="border-t border-color-border-subtle pt-4 flex items-center gap-2">
                <span className="text-[10px] text-text-muted uppercase tracking-wider font-semibold mr-1">
                  Channels:
                </span>
                <div className="flex items-center gap-1.5">
                  {rule.channels.map((chan) => (
                    <span
                      key={chan}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-radius-full text-[10px] font-semibold bg-bg-surface text-brand-navy border border-color-border-subtle"
                    >
                      {getChannelIcon(chan)}
                      {chan}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="card-hover bg-bg-white border border-color-border-subtle rounded-radius-md p-12 text-center text-text-muted text-sm shadow-md">
          <Bell className="mx-auto text-text-muted mb-2 opacity-50 animate-pulse" size={36} />
          No delivery rules match your search.
        </div>
      )}

    </div>
  );
}
