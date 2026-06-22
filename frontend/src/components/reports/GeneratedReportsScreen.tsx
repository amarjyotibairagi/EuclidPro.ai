"use client";
import React, { useState } from "react";
import { Search, Download, Trash2, AlertTriangle, FileText, CheckCircle2, Clock } from "lucide-react";
import { GeneratedReport } from "../../data/reports";
import AdminTable, { TableHeader } from "../admin/AdminTable";

interface GeneratedReportsScreenProps {
  reports: GeneratedReport[];
  onDeleteReport: (id: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function GeneratedReportsScreen({
  reports,
  onDeleteReport,
  showToast
}: GeneratedReportsScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedFormat, setSelectedFormat] = useState("All");
  
  // For inline delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const deleteTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (deleteTimeoutRef.current) {
        clearTimeout(deleteTimeoutRef.current);
      }
    };
  }, []);

  // Sorting state
  const [sortKey, setSortKey] = useState<string>("generatedDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const categories = ["All", "Compliance", "Assessment", "Audit", "Training"];
  const formats = ["All", "PDF", "CSV", "Excel"];

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("desc");
    }
  };

  const handleDownload = (report: GeneratedReport) => {
    if (report.status === "Pending") {
      showToast("warning", `Report "${report.title}" is still compiling. Please wait.`);
      return;
    }
    if (report.status === "Failed") {
      showToast("error", `Cannot download failed report "${report.title}".`);
      return;
    }
    showToast("info", `Downloading ${report.title}.${report.format.toLowerCase()} (${report.fileSize})...`);
    setTimeout(() => {
      showToast("success", `Downloaded ${report.title}.${report.format.toLowerCase()} successfully.`);
    }, 1200);
  };

  const initiateDelete = (id: string) => {
    setDeleteConfirmId(id);
    if (deleteTimeoutRef.current) {
      clearTimeout(deleteTimeoutRef.current);
    }
    deleteTimeoutRef.current = setTimeout(() => {
      // Clear confirmation after 4 seconds if not clicked
      setDeleteConfirmId((prev) => (prev === id ? null : prev));
    }, 4000);
  };


  const confirmDelete = (id: string) => {
    onDeleteReport(id);
    showToast("success", "Generated report deleted from archive.");
    setDeleteConfirmId(null);
  };

  // Filtered and Sorted Data
  const filteredData = reports
    .filter((rep) => {
      const matchesSearch = rep.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rep.ownerName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "All" || rep.category === selectedCategory;
      const matchesFormat = selectedFormat === "All" || rep.format === selectedFormat;
      return matchesSearch && matchesCategory && matchesFormat;
    })
    .sort((a, b) => {
      const valA = a[sortKey as keyof GeneratedReport] || "";
      const valB = b[sortKey as keyof GeneratedReport] || "";

      if (typeof valA === "string") {
        return sortOrder === "asc"
          ? valA.localeCompare(valB as string)
          : (valB as string).localeCompare(valA);
      }
      return 0;
    });

  const headers: TableHeader[] = [
    { key: "title", label: "Report Title", sortable: true },
    { key: "category", label: "Category", sortable: true },
    { key: "generatedDate", label: "Compiled Date", sortable: true },
    { key: "format", label: "Format", sortable: true },
    { key: "fileSize", label: "Size", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "actions", label: "Actions", sortable: false }
  ];

  const getStatusBadge = (status: GeneratedReport["status"]) => {
    switch (status) {
      case "Completed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-radius-full text-[10px] font-bold bg-color-success-bg text-color-success">
            <CheckCircle2 size={10} /> Ready
          </span>
        );
      case "Pending":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-radius-full text-[10px] font-bold bg-color-warning-bg text-brand-gold animate-pulse">
            <Clock size={10} className="animate-spin" style={{ animationDuration: "2s" }} /> Compiling
          </span>
        );
      case "Failed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-radius-full text-[10px] font-bold bg-color-error-bg text-color-danger">
            <AlertTriangle size={10} /> Failed
          </span>
        );
      default:
        return null;
    }
  };

  const getFormatBadge = (format: GeneratedReport["format"]) => {
    switch (format) {
      case "PDF":
        return <span className="text-xs font-mono font-semibold text-color-danger">PDF</span>;
      case "CSV":
        return <span className="text-xs font-mono font-semibold text-brand-teal">CSV</span>;
      case "Excel":
        return <span className="text-xs font-mono font-semibold text-color-success">XLSX</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Filters Dashboard */}
      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search generated files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-end">
          
          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-text-secondary">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Format Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-text-secondary">Format:</span>
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
              className="h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              {formats.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

        </div>

      </div>

      {/* Reports Table */}
      <AdminTable
        headers={headers}
        data={filteredData}
        emptyMessage="No generated reports found matching selected filter criteria."
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSort={handleSort}
        renderRow={(report) => {
          const isPending = report.status === "Pending";
          const isConfirmingDelete = deleteConfirmId === report.id;

          return (
            <tr key={report.id} className="hover:bg-bg-subtle/40 transition-default">
              <td className="p-4">
                <div className="flex items-center gap-2.5">
                  <FileText className="text-text-muted shrink-0" size={16} />
                  <div>
                    <span className="font-semibold text-brand-navy block text-xs md:text-sm">
                      {report.title}
                    </span>
                    <span className="text-[10px] text-text-muted block mt-0.5">
                      Compiled by {report.ownerName}
                    </span>
                  </div>
                </div>
              </td>
              <td className="p-4 text-xs font-medium text-text-secondary">
                {report.category}
              </td>
              <td className="p-4 text-xs text-text-secondary">
                {report.generatedDate}
              </td>
              <td className="p-4">
                {getFormatBadge(report.format)}
              </td>
              <td className="p-4 text-xs font-mono text-text-secondary">
                {report.fileSize}
              </td>
              <td className="p-4">
                {getStatusBadge(report.status)}
              </td>
              <td className="p-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDownload(report)}
                    disabled={isPending || report.status === "Failed"}
                    className={`p-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-teal transition-default ${
                      isPending || report.status === "Failed" ? "opacity-45 cursor-not-allowed" : ""
                    }`}
                    title="Download Report File"
                  >
                    <Download size={14} />
                  </button>

                  {isConfirmingDelete ? (
                    <button
                      onClick={() => confirmDelete(report.id)}
                      className="px-2.5 py-1 text-[10px] font-bold rounded bg-color-danger text-bg-white hover:bg-color-danger-hover shadow-sm transition-default"
                    >
                      Confirm?
                    </button>
                  ) : (
                    <button
                      onClick={() => initiateDelete(report.id)}
                      className="p-1.5 rounded bg-bg-surface hover:bg-color-error-bg hover:text-color-danger border border-color-border-subtle text-text-muted transition-default"
                      title="Delete Report"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          );
        }}
      />
    </div>
  );
}
