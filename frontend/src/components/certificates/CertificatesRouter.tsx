"use client";
import React, { useState } from "react";
import { LayoutDashboard, Award, BookOpen } from "lucide-react";
import { IssuedCertificate, CertificateTemplate } from "../../data/certificates";
import { UserRecord, Site } from "../../data/admin";
import { Competency } from "../../data/compliance";

import CertificatesOverview from "./CertificatesOverview";
import CertificateRegistryScreen from "./CertificateRegistryScreen";
import CertificateTemplatesScreen from "./CertificateTemplatesScreen";
import CertificateDetailDrawer from "./CertificateDetailDrawer";

interface CertificatesRouterProps {
  issuedCertificates: IssuedCertificate[];
  templates: CertificateTemplate[];
  users: UserRecord[];
  sites: Site[];
  competencies: Competency[];
  onUpdateStatus: (
    id: string,
    status: IssuedCertificate["status"],
    issueDate?: string,
    expiryDate?: string
  ) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function CertificatesRouter({
  issuedCertificates,
  templates,
  users,
  sites,
  competencies,
  onUpdateStatus,
  showToast
}: CertificatesRouterProps) {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [selectedCert, setSelectedCert] = useState<IssuedCertificate | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleOpenDetail = (cert: IssuedCertificate) => {
    setSelectedCert(cert);
    setIsDrawerOpen(true);
  };

  const handleCloseDetail = () => {
    setIsDrawerOpen(false);
    setSelectedCert(null);
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case "overview":
        return (
          <CertificatesOverview
            issuedCertificates={issuedCertificates}
            onTabChange={setActiveTab}
          />
        );
      case "registry":
        return (
          <CertificateRegistryScreen
            issuedCertificates={issuedCertificates}
            templates={templates}
            users={users}
            sites={sites}
            onOpenDetail={handleOpenDetail}
            showToast={showToast}
          />
        );
      case "templates":
        return (
          <CertificateTemplatesScreen
            templates={templates}
            competencies={competencies}
          />
        );
      default:
        return null;
    }
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "registry", label: "Certificate Registry", icon: Award, count: issuedCertificates.length },
    { id: "templates", label: "Layout Templates", icon: BookOpen }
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
      <CertificateDetailDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDetail}
        certificate={selectedCert}
        onUpdateStatus={onUpdateStatus}
        showToast={showToast}
      />

    </div>
  );
}
