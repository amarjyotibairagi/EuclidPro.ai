"use client";
import React from "react";
import { Bell, ToggleLeft, ToggleRight, Mail, MessageSquare } from "lucide-react";
import { NotificationRule } from "../../data/notifications";

interface NotificationSettingsScreenProps {
  rules: NotificationRule[];
  onToggleRule: (id: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function NotificationSettingsScreen({
  rules,
  onToggleRule,
  showToast
}: NotificationSettingsScreenProps) {
  const handleToggle = (id: string, name: string, current: boolean) => {
    onToggleRule(id);
    showToast("success", `Rule "${name}" has been ${!current ? "enabled" : "disabled"}.`);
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
    <div className="space-y-6 max-w-xl">
      <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
        
        <div>
          <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
            System Notification Rules
          </h3>
          <p className="text-xs text-text-muted mt-2">
            Configure system triggers and standard notification delivery methods for operations leads and learners.
          </p>
        </div>

        <div className="divide-y divide-color-border-subtle space-y-4">
          {rules.length > 0 ? (
            rules.map((rule, idx) => (
              <div key={rule.id} className={`flex items-center justify-between pt-4 ${idx === 0 ? "pt-0 border-t-0" : ""}`}>
                <div className="space-y-1 pr-4">
                  <span className="font-semibold text-brand-navy text-xs md:text-sm block">
                    {rule.eventTrigger}
                  </span>
                  <span className="text-[10px] text-text-muted block">
                    Recipients: {rule.recipientRole}
                  </span>
                  
                  {/* Channels Row */}
                  <div className="flex items-center gap-1.5 mt-2">
                    {rule.channels.map((chan) => (
                      <span
                        key={chan}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-radius-full text-[9px] bg-bg-surface text-brand-navy border border-color-border-subtle"
                      >
                        {getChannelIcon(chan)}
                        {chan}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleToggle(rule.id, rule.eventTrigger, rule.enabled)}
                  className="focus:outline-none shrink-0"
                >
                  {rule.enabled ? (
                    <ToggleRight size={32} className="text-brand-teal" />
                  ) : (
                    <ToggleLeft size={32} className="text-text-muted" />
                  )}
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-6 text-xs text-text-muted">
              No notification rules defined.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
