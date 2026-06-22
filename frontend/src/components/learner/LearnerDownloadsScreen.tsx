"use client";
import React, { useState } from "react";
import { Download, FileText, Award, CheckSquare } from "lucide-react";
import AdminTable, { TableHeader } from "../admin/AdminTable";

interface LearnerDownloadsScreenProps {
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

interface DownloadableItem {
  id: string;
  name: string;
  category: "Certificate" | "Training Record" | "Policy Acknowledgement";
  fileSize: string;
  dateAdded: string;
  format: "PDF" | "CSV";
}

export default function LearnerDownloadsScreen({ showToast }: LearnerDownloadsScreenProps) {
  const [downloads] = useState<DownloadableItem[]>([
    {
      id: "dl-1",
      name: "Workplace Safety Essentials Certification",
      category: "Certificate",
      fileSize: "1.2 MB",
      dateAdded: "2026-06-05",
      format: "PDF"
    },
    {
      id: "dl-2",
      name: "Regulatory Compliance Training Log",
      category: "Training Record",
      fileSize: "420 KB",
      dateAdded: "2026-06-03",
      format: "CSV"
    },
    {
      id: "dl-3",
      name: "Operational Risk Management Policy Statement",
      category: "Policy Acknowledgement",
      fileSize: "850 KB",
      dateAdded: "2026-05-20",
      format: "PDF"
    },
    {
      id: "dl-4",
      name: "Standard Lockout-Tagout (LOTO) Compliance Directive",
      category: "Policy Acknowledgement",
      fileSize: "1.1 MB",
      dateAdded: "2026-05-18",
      format: "PDF"
    }
  ]);

  const handleDownload = (item: DownloadableItem) => {
    showToast("info", `Initiating download: ${item.name}.${item.format.toLowerCase()}...`);
    
    setTimeout(() => {
      showToast("success", `Download completed: ${item.name}.${item.format.toLowerCase()} (${item.fileSize})`);
    }, 1200);
  };

  const getCategoryIcon = (category: DownloadableItem["category"]) => {
    switch (category) {
      case "Certificate":
        return <Award className="text-brand-gold" size={16} />;
      case "Training Record":
        return <FileText className="text-brand-teal" size={16} />;
      case "Policy Acknowledgement":
        return <CheckSquare className="text-color-secondary" size={16} />;
    }
  };

  const headers: TableHeader[] = [
    { key: "name", label: "Document Name" },
    { key: "category", label: "Classification Category" },
    { key: "date", label: "Release Date" },
    { key: "format", label: "File Format" },
    { key: "size", label: "File Size" },
    { key: "actions", label: "Download Link" }
  ];

  return (
    <div className="space-y-6">
      
      {/* Intro section */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm">
        <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5 flex items-center gap-1.5">
          <Download className="text-brand-teal" size={18} />
          Document Downloads Center
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed">
          Access your verified training summaries, active compliance certs, and current policy directives. All downloads are generated as secure, authenticated documents matching your employee record.
        </p>
      </div>

      {/* Downloads Table */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy">Available Files</h4>
        <AdminTable
          headers={headers}
          data={downloads}
          renderRow={(item) => (
            <tr key={item.id} className="hover:bg-bg-subtle/40 transition-default">
              <td className="p-4 font-semibold text-brand-navy text-xs md:text-sm">
                {item.name}
              </td>
              <td className="p-4">
                <div className="flex items-center gap-1.5 text-xs text-text-secondary font-semibold">
                  {getCategoryIcon(item.category)}
                  <span>{item.category}</span>
                </div>
              </td>
              <td className="p-4 text-xs text-text-secondary font-mono">
                {item.dateAdded}
              </td>
              <td className="p-4 text-xs font-bold text-brand-navy">
                {item.format}
              </td>
              <td className="p-4 text-xs text-text-secondary">
                {item.fileSize}
              </td>
              <td className="p-4">
                <button
                  type="button"
                  onClick={() => handleDownload(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-xs font-bold transition-default"
                >
                  <Download size={12} /> Download
                </button>
              </td>
            </tr>
          )}
        />
      </div>

    </div>
  );
}
