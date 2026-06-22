"use client";
import React, { useState } from "react";
import { Search, Eye, CheckCircle2, Circle, Archive, Inbox } from "lucide-react";
import { NotificationRecord } from "../../data/notifications";
import AdminTable, { TableHeader } from "../admin/AdminTable";

interface NotificationInboxScreenProps {
  notifications: NotificationRecord[];
  onUpdateStatus: (id: string, status: NotificationRecord["status"]) => void;
  onOpenDetail: (notif: NotificationRecord) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function NotificationInboxScreen({
  notifications,
  onUpdateStatus,
  onOpenDetail,
  showToast
}: NotificationInboxScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("Inbox"); // Default to showing unread/read, not archived

  // Sorting
  const [sortKey, setSortKey] = useState("timestamp");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const categories = ["All", "Compliance", "Assessment", "Certificate", "Report", "System"];
  const priorities = ["All", "Low", "Normal", "High", "Critical"];
  const statuses = ["Inbox", "Unread", "Read", "Archived", "All"];

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("desc");
    }
  };

  const handleToggleRead = (notif: NotificationRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextStatus = notif.status === "Read" ? "Unread" : "Read";
    onUpdateStatus(notif.id, nextStatus);
    showToast("success", `Marked as ${nextStatus.toLowerCase()}.`);
  };

  const handleToggleArchive = (notif: NotificationRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextStatus = notif.status === "Archived" ? "Unread" : "Archived";
    onUpdateStatus(notif.id, nextStatus);
    showToast("success", nextStatus === "Archived" ? "Notification archived." : "Notification restored to inbox.");
  };

  // Filter & Sort
  const filteredNotifications = notifications
    .filter((n) => {
      const matchesSearch =
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.body.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === "All" || n.category === selectedCategory;
      const matchesPriority = selectedPriority === "All" || n.priority === selectedPriority;
      
      let matchesStatus = true;
      if (selectedStatus === "Inbox") {
        matchesStatus = n.status !== "Archived";
      } else if (selectedStatus === "Unread") {
        matchesStatus = n.status === "Unread";
      } else if (selectedStatus === "Read") {
        matchesStatus = n.status === "Read";
      } else if (selectedStatus === "Archived") {
        matchesStatus = n.status === "Archived";
      }

      return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
    })
    .sort((a, b) => {
      const valA = a[sortKey as keyof NotificationRecord] || "";
      const valB = b[sortKey as keyof NotificationRecord] || "";

      if (typeof valA === "string") {
        return sortOrder === "asc"
          ? valA.localeCompare(valB as string)
          : (valB as string).localeCompare(valA);
      }
      return 0;
    });

  const headers: TableHeader[] = [
    { key: "priority", label: "Priority", sortable: true },
    { key: "category", label: "Category", sortable: true },
    { key: "title", label: "Notification Alert", sortable: true },
    { key: "timestamp", label: "Time Received", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "actions", label: "Actions", sortable: false }
  ];

  const getPriorityBadge = (priority: NotificationRecord["priority"]) => {
    switch (priority) {
      case "Critical":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-error-bg text-color-danger border border-color-danger/15">Critical</span>;
      case "High":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-warning-bg text-brand-gold border border-brand-gold/15">High</span>;
      case "Normal":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-brand-teal/10 text-brand-teal border border-brand-teal/15">Normal</span>;
      case "Low":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-bg-surface text-text-muted border border-color-border-subtle">Low</span>;
    }
  };

  const getStatusIcon = (status: NotificationRecord["status"]) => {
    switch (status) {
      case "Unread":
        return <Circle size={14} className="text-brand-teal fill-brand-teal shrink-0" />;
      case "Read":
        return <CheckCircle2 size={14} className="text-text-muted shrink-0" />;
      case "Archived":
        return <Archive size={14} className="text-brand-gold shrink-0" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search and Filters */}
      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex flex-col xl:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full xl:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search inbox logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto justify-end">
          
          {/* Status filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-text-secondary">View:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="h-10 px-2.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s === "Inbox" ? "Inbox (Active)" : s}</option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-10 px-2.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Priority:</span>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="h-10 px-2.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              {priorities.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

        </div>

      </div>

      {/* Inbox Table */}
      <AdminTable
        headers={headers}
        data={filteredNotifications}
        emptyMessage="No notifications found matching selected filter criteria."
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSort={handleSort}
        renderRow={(notif) => {
          const isUnread = notif.status === "Unread";
          return (
            <tr
              key={notif.id}
              onClick={() => onOpenDetail(notif)}
              className={`cursor-pointer hover:bg-bg-subtle/40 transition-default ${
                isUnread ? "bg-brand-teal/[0.02] font-semibold" : ""
              }`}
            >
              <td className="p-4">
                {getPriorityBadge(notif.priority)}
              </td>
              <td className="p-4 text-xs font-semibold text-text-secondary">
                {notif.category}
              </td>
              <td className="p-4 max-w-sm md:max-w-md">
                <div>
                  <span className={`block text-xs md:text-sm text-brand-navy ${isUnread ? "font-bold" : ""}`}>
                    {notif.title}
                  </span>
                  <span className="text-[11px] text-text-muted block mt-0.5 line-clamp-1">
                    {notif.body}
                  </span>
                </div>
              </td>
              <td className="p-4 text-xs text-text-secondary">
                {notif.timestamp}
              </td>
              <td className="p-4">
                <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                  {getStatusIcon(notif.status)}
                  <span>{notif.status}</span>
                </div>
              </td>
              <td className="p-4">
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  
                  {notif.status !== "Archived" ? (
                    <button
                      onClick={(e) => handleToggleRead(notif, e)}
                      className="p-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-teal transition-default"
                      title={notif.status === "Read" ? "Mark Unread" : "Mark Read"}
                    >
                      {notif.status === "Read" ? <Circle size={12} className="fill-brand-teal text-brand-teal" /> : <CheckCircle2 size={12} />}
                    </button>
                  ) : null}

                  <button
                    onClick={(e) => handleToggleArchive(notif, e)}
                    className="p-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-text-secondary transition-default"
                    title={notif.status === "Archived" ? "Restore to Inbox" : "Archive"}
                  >
                    {notif.status === "Archived" ? <Inbox size={12} /> : <Archive size={12} />}
                  </button>

                  <button
                    onClick={() => onOpenDetail(notif)}
                    className="p-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy transition-default"
                    title="View Details"
                  >
                    <Eye size={12} />
                  </button>
                </div>
              </td>
            </tr>
          );
        }}
      />

    </div>
  );
}
