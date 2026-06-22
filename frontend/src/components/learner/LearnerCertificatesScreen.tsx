"use client";
import React, { useState } from "react";
import { Search, Eye } from "lucide-react";
import { IssuedCertificate } from "../../data/certificates";
import CertificateDetailDrawer from "../certificates/CertificateDetailDrawer";
import AdminTable, { TableHeader } from "../admin/AdminTable";

interface LearnerCertificatesScreenProps {
  issuedCertificates: IssuedCertificate[];
  learnerId: string;
  onUpdateStatus: (
    id: string,
    status: IssuedCertificate["status"],
    issueDate?: string,
    expiryDate?: string
  ) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function LearnerCertificatesScreen({
  issuedCertificates,
  learnerId,
  onUpdateStatus,
  showToast
}: LearnerCertificatesScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const [selectedCert, setSelectedCert] = useState<IssuedCertificate | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const statuses = ["All", "Active", "Expiring", "Expired", "Revoked"];

  const handleOpenDetail = (cert: IssuedCertificate) => {
    setSelectedCert(cert);
    setIsDrawerOpen(true);
  };

  const handleCloseDetail = () => {
    setIsDrawerOpen(false);
    setSelectedCert(null);
  };

  const filteredCertificates = issuedCertificates
    .filter((cert) => cert.learnerId === learnerId)
    .filter((cert) => {
      const matchesSearch =
        cert.competencyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.verificationCode.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = selectedStatus === "All" || cert.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });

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
    }
  };

  const headers: TableHeader[] = [
    { key: "competencyName", label: "Certification & Competency" },
    { key: "issueDate", label: "Date Issued" },
    { key: "expiryDate", label: "Expiry Date" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  return (
    <div className="space-y-6">
      
      {/* Search and Filters Dashboard */}
      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search credentials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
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
        </div>

      </div>

      {/* Registry Table */}
      <AdminTable
        headers={headers}
        data={filteredCertificates}
        emptyMessage="No certificates registered for your account."
        renderRow={(cert) => (
          <tr key={cert.id} className="hover:bg-bg-subtle/40 transition-default">
            <td className="p-4">
              <div>
                <span className="font-semibold text-brand-navy block text-xs md:text-sm">
                  {cert.competencyName}
                </span>
                <span className="text-[10px] text-text-muted font-mono block mt-0.5">
                  Verification Code: {cert.verificationCode}
                </span>
              </div>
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
                onClick={() => handleOpenDetail(cert)}
                className="p-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-teal transition-default"
                title="View Credential Verification"
              >
                <Eye size={14} />
              </button>
            </td>
          </tr>
        )}
      />

      {/* Detailed Drawer */}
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
