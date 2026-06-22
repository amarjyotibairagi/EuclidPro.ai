"use client";
import React, { useState } from "react";
import { LayoutDashboard, Bell, ToggleRight } from "lucide-react";
import { NotificationRecord, NotificationRule } from "../../data/notifications";

import NotificationsOverview from "./NotificationsOverview";
import NotificationInboxScreen from "./NotificationInboxScreen";
import NotificationRulesScreen from "./NotificationRulesScreen";
import NotificationDetailDrawer from "./NotificationDetailDrawer";

interface NotificationsRouterProps {
  notifications: NotificationRecord[];
  rules: NotificationRule[];
  onUpdateStatus: (id: string, status: NotificationRecord["status"]) => void;
  onToggleRule: (id: string) => void;
  onMarkAllRead: () => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function NotificationsRouter({
  notifications,
  rules,
  onUpdateStatus,
  onToggleRule,
  onMarkAllRead,
  showToast
}: NotificationsRouterProps) {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [selectedNotif, setSelectedNotif] = useState<NotificationRecord | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleOpenDetail = (notif: NotificationRecord) => {
    setSelectedNotif(notif);
    setIsDrawerOpen(true);
  };

  const handleCloseDetail = () => {
    setIsDrawerOpen(false);
    setSelectedNotif(null);
  };

  const unreadCount = notifications.filter((n) => n.status === "Unread").length;

  const renderActiveTab = () => {
    switch (activeTab) {
      case "overview":
        return (
          <NotificationsOverview
            notifications={notifications}
            onTabChange={setActiveTab}
            onMarkAllRead={onMarkAllRead}
            showToast={showToast}
          />
        );
      case "inbox":
        return (
          <NotificationInboxScreen
            notifications={notifications}
            onUpdateStatus={onUpdateStatus}
            onOpenDetail={handleOpenDetail}
            showToast={showToast}
          />
        );
      case "rules":
        return (
          <NotificationRulesScreen
            rules={rules}
            onToggleRule={onToggleRule}
            showToast={showToast}
          />
        );
      default:
        return null;
    }
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "inbox", label: "Alerts Inbox", icon: Bell, count: unreadCount },
    { id: "rules", label: "Delivery Rules", icon: ToggleRight }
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
      <NotificationDetailDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDetail}
        notification={selectedNotif}
        onUpdateStatus={onUpdateStatus}
        showToast={showToast}
      />

    </div>
  );
}
