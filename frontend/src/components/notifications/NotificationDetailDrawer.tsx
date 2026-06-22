"use client";
import React from "react";
import { Calendar, Tag, CheckSquare, Archive, Inbox, ArrowRight } from "lucide-react";
import { NotificationRecord } from "../../data/notifications";
import AdminDrawer from "../admin/AdminDrawer";

interface NotificationDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notification: NotificationRecord | null;
  onUpdateStatus: (id: string, status: NotificationRecord["status"]) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function NotificationDetailDrawer({
  isOpen,
  onClose,
  notification,
  onUpdateStatus,
  showToast
}: NotificationDetailDrawerProps) {
  if (!notification) return null;

  const handleToggleRead = () => {
    const nextStatus = notification.status === "Read" ? "Unread" : "Read";
    onUpdateStatus(notification.id, nextStatus);
    showToast("success", `Notification marked as ${nextStatus.toLowerCase()}.`);
    onClose();
  };

  const handleToggleArchive = () => {
    const nextStatus = notification.status === "Archived" ? "Unread" : "Archived";
    onUpdateStatus(notification.id, nextStatus);
    showToast("success", nextStatus === "Archived" ? "Notification archived." : "Notification restored to inbox.");
    onClose();
  };

  const handleAction = () => {
    if (notification.actionUrl) {
      const targetHash = notification.actionUrl.trim().replace(/^#/, "");
      const targetParams = new URLSearchParams(targetHash);
      const hasValidInternalTarget =
        targetHash.startsWith("workspace=") &&
        !!targetParams.get("workspace") &&
        !!targetParams.get("page") &&
        /^[a-z0-9_=&-]+$/i.test(targetHash);

      if (!hasValidInternalTarget) {
        showToast("warning", "Notification action target is not a valid internal route.");
        return;
      }

      window.location.hash = targetHash;
      showToast("info", `Redirecting to action item: ${notification.actionLabel}`);
      onClose();
    }
  };

  const getPriorityColor = (priority: NotificationRecord["priority"]) => {
    switch (priority) {
      case "Critical":
        return "bg-color-danger/10 text-color-danger border-color-danger/20";
      case "High":
        return "bg-color-warning-bg text-brand-gold border-brand-gold/20";
      case "Normal":
        return "bg-brand-teal/10 text-brand-teal border-brand-teal/20";
      case "Low":
        return "bg-bg-subtle text-text-muted border-color-border-default";
    }
  };

  return (
    <AdminDrawer isOpen={isOpen} onClose={onClose} title="Notification Alert">
      <div className="space-y-6">
        
        {/* Banner Area */}
        <div className="bg-bg-surface p-5 rounded-radius-md border border-color-border-subtle space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className={`px-2 py-0.5 rounded-radius-full text-[9px] font-bold border uppercase tracking-wider ${getPriorityColor(notification.priority)}`}>
              {notification.priority} Priority
            </span>
            <span className="text-[10px] text-text-muted font-mono flex items-center gap-1">
              <Calendar size={10} />
              {notification.timestamp}
            </span>
          </div>

          <h3 className="font-display font-extrabold text-base text-brand-navy leading-snug">
            {notification.title}
          </h3>
          
          <div className="flex items-center gap-1.5 text-xs text-text-secondary">
            <Tag size={12} className="text-brand-teal shrink-0" />
            <span>Category: <strong className="text-brand-navy">{notification.category}</strong></span>
          </div>
        </div>

        {/* Message body */}
        <div className="space-y-2">
          <h4 className="text-[10px] font-bold text-brand-navy uppercase tracking-widest border-b border-color-border-subtle pb-1">
            Message Body
          </h4>
          <p className="text-xs text-text-secondary leading-relaxed bg-bg-surface p-4 rounded border border-color-border-subtle">
            {notification.body}
          </p>
        </div>

        {/* Action Controls Form Panel */}
        <div className="border-t border-color-border-subtle pt-6 space-y-3">
          <div className="flex flex-col gap-2">
            
            {notification.actionUrl && (
              <button
                type="button"
                onClick={handleAction}
                className="w-full py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default flex items-center justify-center gap-1.5"
              >
                <span>{notification.actionLabel || "Resolve Item"}</span>
                <ArrowRight size={14} />
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleRead}
              className="w-full py-2 bg-bg-surface hover:bg-bg-subtle text-text-primary border border-color-border-default rounded-radius-md text-xs font-semibold transition-default flex items-center justify-center gap-1.5"
            >
              <CheckSquare size={14} className="text-brand-teal" />
              {notification.status === "Read" ? "Mark as Unread" : "Mark as Read"}
            </button>

            <button
              type="button"
              onClick={handleToggleArchive}
              className="w-full py-2 bg-bg-surface hover:bg-bg-subtle text-text-secondary border border-color-border-default rounded-radius-md text-xs font-semibold transition-default flex items-center justify-center gap-1.5"
            >
              {notification.status === "Archived" ? (
                <>
                  <Inbox size={14} className="text-brand-teal" />
                  Restore to Inbox
                </>
              ) : (
                <>
                  <Archive size={14} className="text-brand-gold" />
                  Archive Message
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 border border-color-border-default rounded-radius-md text-xs font-semibold text-text-secondary hover:bg-bg-subtle transition-default text-center"
            >
              Close Alert
            </button>
          </div>
        </div>

      </div>
    </AdminDrawer>
  );
}
