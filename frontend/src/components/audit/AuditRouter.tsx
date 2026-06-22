"use client";
import React, { useState } from "react";
import { LayoutDashboard, Activity } from "lucide-react";
import { AuditEvent } from "../../data/audit";

import AuditOverview from "./AuditOverview";
import AuditTrailScreen from "./AuditTrailScreen";
import AuditEventDetailDrawer from "./AuditEventDetailDrawer";

interface AuditRouterProps {
  events: AuditEvent[];
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function AuditRouter({
  events,
  showToast
}: AuditRouterProps) {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleOpenDetail = (event: AuditEvent) => {
    setSelectedEvent(event);
    setIsDrawerOpen(true);
  };

  const handleCloseDetail = () => {
    setIsDrawerOpen(false);
    setSelectedEvent(null);
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case "overview":
        return (
          <AuditOverview
            events={events}
            onTabChange={setActiveTab}
            showToast={showToast}
          />
        );
      case "trail":
        return (
          <AuditTrailScreen
            events={events}
            onOpenDetail={handleOpenDetail}
            showToast={showToast}
          />
        );
      default:
        return null;
    }
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "trail", label: "Audit Trail Logs", icon: Activity, count: events.length }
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
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-radius-full text-[9px] font-bold ${
                    isActive ? "bg-brand-gold text-brand-navy" : "bg-bg-subtle text-brand-teal"
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content pane */}
      <div className="space-y-6">
        {renderActiveTab()}
      </div>

      {/* Shared detail drawer */}
      <AuditEventDetailDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDetail}
        event={selectedEvent}
      />

    </div>
  );
}
