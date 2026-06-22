"use client";
import React, { useState } from "react";
import { Search, Eye, FileSpreadsheet } from "lucide-react";
import { IssuedCertificate, CertificateTemplate } from "../../data/certificates";
import { UserRecord, Site } from "../../data/admin";
import AdminTable, { TableHeader } from "../admin/AdminTable";

interface CertificateRegistryScreenProps {
  issuedCertificates: IssuedCertificate[];
  templates: CertificateTemplate[];
  users: UserRecord[];
  sites: Site[];
  onOpenDetail: (cert: IssuedCertificate) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function CertificateRegistryScreen({
  issuedCertificates,
  templates,
  users,
  sites,
  onOpenDetail,
  showToast
}: CertificateRegistryScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSite, setSelectedSite] = useState("All");
  const [selectedTemplate, setSelectedTemplate] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  // Sorting
  const [sortKey, setSortKey] = useState("expiryDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const statuses = ["All", "Active", "Expiring", "Expired", "Revoked"];

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  // Helper to resolve site name for a learner
  const getLearnerSiteName = (learnerId: string) => {
    const user = users.find((u) => u.id === learnerId);
    if (!user) return "N/A";
    const site = sites.find((s) => s.id === user.siteId);
    return site ? site.name : "Unknown Site";
  };

  // Helper to resolve site ID for a learner
  const getLearnerSiteId = (learnerId: string) => {
    const user = users.find((u) => u.id === learnerId);
    return user ? user.siteId : "";
  };

  // Filter & Sort
  const filteredCertificates = issuedCertificates
    .filter((cert) => {
      const matchesSearch =
        cert.learnerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.verificationCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.competencyName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const learnerSiteId = getLearnerSiteId(cert.learnerId);
      const matchesSite = selectedSite === "All" || learnerSiteId === selectedSite;
      const matchesTemplate = selectedTemplate === "All" || cert.templateId === selectedTemplate;
      const matchesStatus = selectedStatus === "All" || cert.status === selectedStatus;

      return matchesSearch && matchesSite && matchesTemplate && matchesStatus;
    })
    .sort((a, b) => {
      const valA = a[sortKey as keyof IssuedCertificate] || "";
      const valB = b[sortKey as keyof IssuedCertificate] || "";

      if (typeof valA === "string") {
        return sortOrder === "asc"
          ? valA.localeCompare(valB as string)
          : (valB as string).localeCompare(valA);
      }
      return 0;
    });

  const headers: TableHeader[] = [
    { key: "learnerName", label: "Learner", sortable: true },
    { key: "competencyName", label: "Certification & Competency", sortable: true },
    { key: "site", label: "Site", sortable: false },
    { key: "issueDate", label: "Issued", sortable: true },
    { key: "expiryDate", label: "Expires", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "actions", label: "Actions", sortable: false }
  ];

  const getStatusBadge = (status: IssuedCertificate["status"]) => {
    switch (status) {
      case "Active":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-success-bg text-color-success border border-color-success/15">
            Active
          </span>
        );
      case "Expiring":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-warning-bg text-brand-gold border border-brand-gold/15">
            Expiring
          </span>
        );
      case "Expired":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-error-bg text-color-danger border border-color-danger/15">
            Expired
          </span>
        );
      case "Revoked":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-bg-subtle text-text-muted border border-color-border-default">
            Revoked
          </span>
        );
      default:
        return null;
    }
  };

  const handleExportCSV = () => {
    showToast("info", "Compiling certificates registry snapshot...");
    setTimeout(() => {
      showToast("success", `Exported ${filteredCertificates.length} certificate registry rows to CSV.`);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      
      {/* Search and Filters Dashboard */}
      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex flex-col xl:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full xl:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search by learner, code, title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto justify-end">
          
          {/* Site Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Site:</span>
            <select
              value={selectedSite}
              onChange={(e) => setSelectedSite(e.target.value)}
              className="h-10 px-2.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="All">All Sites</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Template Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Template:</span>
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="h-10 px-2.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="All">All Templates</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="h-10 px-2.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Export Button */}
          <button
            onClick={handleExportCSV}
            className="h-10 px-4 border border-color-border-default hover:bg-bg-subtle rounded-radius-md text-xs font-semibold text-text-secondary flex items-center gap-1.5 transition-default"
          >
            <FileSpreadsheet size={14} className="text-brand-teal" />
            <span>Export CSV</span>
          </button>

        </div>

      </div>

      {/* Registry Table */}
      <AdminTable
        headers={headers}
        data={filteredCertificates}
        emptyMessage="No certificates registered matching selected filter criteria."
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSort={handleSort}
        renderRow={(cert) => (
          <tr key={cert.id} className="hover:bg-bg-subtle/40 transition-default">
            <td className="p-4">
              <div>
                <span className="font-semibold text-brand-navy block text-xs md:text-sm">
                  {cert.learnerName}
                </span>
                <span className="text-[10px] text-text-muted font-mono block mt-0.5">
                  ID: {cert.learnerId}
                </span>
              </div>
            </td>
            <td className="p-4">
              <div>
                <span className="font-semibold text-brand-navy block text-xs">
                  {cert.competencyName}
                </span>
                <span className="text-[10px] text-text-muted font-mono block mt-0.5">
                  Code: {cert.verificationCode}
                </span>
              </div>
            </td>
            <td className="p-4 text-xs text-text-secondary">
              {getLearnerSiteName(cert.learnerId)}
            </td>
            <td className="p-4 text-xs text-text-secondary">
              {cert.issueDate}
            </td>
            <td className="p-4 text-xs text-text-secondary">
              {cert.expiryDate}
            </td>
            <td className="p-4">
              {getStatusBadge(cert.status)}
            </td>
            <td className="p-4">
              <button
                onClick={() => onOpenDetail(cert)}
                className="p-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-teal transition-default"
                title="View Certificate Details"
              >
                <Eye size={14} />
              </button>
            </td>
          </tr>
        )}
      />

    </div>
  );
}
