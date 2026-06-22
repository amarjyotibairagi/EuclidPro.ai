"use client";
import React, { useState } from "react";
import { LayoutDashboard, BookOpen, FileText } from "lucide-react";
import { ReportTemplate, GeneratedReport } from "../../data/reports";
import { Site } from "../../data/admin";

import ReportsOverview from "./ReportsOverview";
import ReportCatalogScreen from "./ReportCatalogScreen";
import GeneratedReportsScreen from "./GeneratedReportsScreen";
import ReportDetailDrawer from "./ReportDetailDrawer";

interface ReportsRouterProps {
  reports: GeneratedReport[];
  templates: ReportTemplate[];
  sites: Site[];
  onGenerateReport: (report: GeneratedReport) => void;
  onDeleteReport: (id: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function ReportsRouter({
  reports,
  templates,
  sites,
  onGenerateReport,
  onDeleteReport,
  showToast
}: ReportsRouterProps) {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleSelectTemplate = (template: ReportTemplate) => {
    setSelectedTemplate(template);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedTemplate(null);
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case "overview":
        return (
          <ReportsOverview
            reports={reports}
            onTabChange={setActiveTab}
          />
        );
      case "catalog":
        return (
          <ReportCatalogScreen
            templates={templates}
            onSelectTemplate={handleSelectTemplate}
          />
        );
      case "history":
        return (
          <GeneratedReportsScreen
            reports={reports}
            onDeleteReport={onDeleteReport}
            showToast={showToast}
          />
        );
      default:
        return null;
    }
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "catalog", label: "Report Catalog", icon: BookOpen },
    { id: "history", label: "Generated History", icon: FileText, count: reports.length }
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

      {/* Report Parameter Details Drawer */}
      <ReportDetailDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        template={selectedTemplate}
        sites={sites}
        onGenerate={(newReport) => {
          onGenerateReport(newReport);
          setActiveTab("history");
        }}
        showToast={showToast}
      />

    </div>
  );
}
