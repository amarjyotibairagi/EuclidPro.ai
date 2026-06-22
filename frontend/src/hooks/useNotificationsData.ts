import { useState, useCallback } from "react";
import {
  initialNotifications,
  initialNotificationRules,
  NotificationRecord,
  NotificationRule
} from "../data/notifications";

export function useNotificationsData() {
  const [notifications, setNotifications] = useState<NotificationRecord[]>(initialNotifications);
  const [notificationRules, setNotificationRules] = useState<NotificationRule[]>(initialNotificationRules);

  const handleUpdateNotificationStatus = useCallback((id: string, status: NotificationRecord["status"]) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, status } : n))
    );
  }, []);

  const handleToggleNotificationRule = useCallback((id: string) => {
    setNotificationRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  }, []);

  const handleMarkAllNotificationsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.map((n) => (n.status === "Unread" ? { ...n, status: "Read" as const } : n))
    );
  }, []);

  return {
    notifications,
    notificationRules,
    setNotifications,
    setNotificationRules,
    handleUpdateNotificationStatus,
    handleToggleNotificationRule,
    handleMarkAllNotificationsRead
  };
}
