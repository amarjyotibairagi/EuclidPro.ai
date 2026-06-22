"use client";
import React from "react";
import { Bell, ShieldAlert, Archive, ArrowUpRight, CheckSquare } from "lucide-react";
import { NotificationRecord } from "../../data/notifications";

interface NotificationsOverviewProps {
  notifications: NotificationRecord[];
  onTabChange: (tab: string) => void;
  onMarkAllRead: () => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function NotificationsOverview({
  notifications,
  onTabChange,
  onMarkAllRead,
  showToast
}: NotificationsOverviewProps) {
  const totalCount = notifications.length;
  const unreadCount = notifications.filter((n) => n.status === "Unread").length;
  const archivedCount = notifications.filter((n) => n.status === "Archived").length;
  const highPriorityCount = notifications.filter(
    (n) => (n.priority === "High" || n.priority === "Critical") && n.status !== "Archived"
  ).length;

  const handleMarkAllReadClick = () => {
    if (unreadCount === 0) {
      showToast("info", "All notifications are already marked as read.");
      return;
    }
    onMarkAllRead();
    showToast("success", "All active notifications marked as read.");
  };

  return (
    <div className="space-y-6">
      
      {/* Banner Card */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/10 rounded-full blur-2xl" />
        <div className="space-y-2 relative z-10">
          <span className="text-xs font-semibold text-brand-teal uppercase tracking-widest">
            Inbox Overview
          </span>
          <h2 className="font-display font-bold text-xl text-brand-navy">
            Notifications Center
          </h2>
          <p className="text-sm text-text-muted max-w-xl">
            Keep track of practical checks, safety warnings, credential renewals, and system audit actions.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle w-full md:w-auto relative z-10">
          <Bell className="text-brand-gold" size={32} />
          <div>
            <div className="text-lg font-display font-bold text-brand-navy">{unreadCount}</div>
            <div className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Unread Alerts
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total In-App */}
        <button
          onClick={() => onTabChange("inbox")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">All Active</span>
            <Bell className="text-brand-teal" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy flex items-center gap-1.5">
              {notifications.filter((n) => n.status !== "Archived").length}
              <ArrowUpRight size={16} className="text-brand-teal" />
            </div>
            <p className="text-[10px] text-text-muted">
              Total active inbox notifications
            </p>
          </div>
        </button>

        {/* Unread */}
        <button
          onClick={() => onTabChange("inbox")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Unread</span>
            <span className={`w-2 h-2 rounded-full ${unreadCount > 0 ? "bg-brand-teal animate-pulse" : "bg-text-muted"}`} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {unreadCount}
            </div>
            <p className="text-[10px] text-text-muted">
              Awaiting review
            </p>
          </div>
        </button>

        {/* High / Critical */}
        <button
          onClick={() => onTabChange("inbox")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Priority Alerts</span>
            <ShieldAlert className="text-color-danger" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy flex items-center gap-1.5">
              {highPriorityCount}
              {highPriorityCount > 0 && <span className="w-2 h-2 bg-color-danger rounded-full animate-ping shrink-0" />}
            </div>
            <p className="text-[10px] text-text-muted">
              High / Critical priority in inbox
            </p>
          </div>
        </button>

        {/* Archived */}
        <button
          onClick={() => onTabChange("inbox")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Archived</span>
            <Archive className="text-brand-navy" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {archivedCount}
            </div>
            <p className="text-[10px] text-text-muted">
              Archive storage files
            </p>
          </div>
        </button>

      </div>

      {/* Categories Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Distribution Card */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md md:col-span-2 space-y-4">
          <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
            Notification Categories breakdown
          </h3>

          <div className="space-y-4">
            {[
              { label: "Compliance Alerts", count: notifications.filter((n) => n.category === "Compliance").length, total: totalCount, color: "bg-brand-teal" },
              { label: "Assessment Alerts", count: notifications.filter((n) => n.category === "Assessment").length, total: totalCount, color: "bg-brand-gold" },
              { label: "Certificate Issuances", count: notifications.filter((n) => n.category === "Certificate").length, total: totalCount, color: "bg-brand-navy" },
              { label: "System Actions", count: notifications.filter((n) => n.category === "System" || n.category === "Report").length, total: totalCount, color: "bg-text-muted" }
            ].map((cat, idx) => {
              const percentage = cat.total > 0 ? Math.round((cat.count / cat.total) * 100) : 0;
              return (
                <div key={idx} className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-brand-navy">{cat.label}</span>
                    <span className="text-text-muted">{cat.count} alerts ({percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-bg-subtle rounded-radius-full overflow-hidden">
                    <div
                      style={{ width: `${percentage}%` }}
                      className={`h-full ${cat.color} transition-all duration-500`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Action Card */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md md:col-span-1 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5">
              Quick Actions
            </h3>
            <p className="text-xs text-text-muted mb-4 leading-normal">
              Acknowledge and mark all pending in-app alerts as read to clear your operational inbox.
            </p>
          </div>
          <button
            onClick={handleMarkAllReadClick}
            className="w-full py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default flex items-center justify-center gap-1.5"
          >
            <CheckSquare size={14} /> Mark All as Read
          </button>
        </div>

      </div>

    </div>
  );
}
