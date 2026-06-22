"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Menu, ChevronDown, Bell, Languages, Check, ChevronLeft, ChevronRight, Sun, Moon, LogOut } from "lucide-react";
import { Workspace } from "../../types/navigation";

interface HeaderProps {
  activeWorkspace: Workspace;
  availableWorkspaces: Workspace[];
  onWorkspaceChange: (ws: Workspace) => void;
  isRtl: boolean;
  onToggleRtl: () => void;
  onOpenSidebar: () => void;
  isSidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  isLearnerWorkspace: boolean;
  isDark?: boolean;
  onToggleDark?: () => void;
}

export default function Header({
  activeWorkspace,
  availableWorkspaces,
  onWorkspaceChange,
  isRtl,
  onToggleRtl,
  onOpenSidebar,
  isSidebarCollapsed,
  onToggleSidebarCollapse,
  showToast,
  isLearnerWorkspace,
  isDark = false,
  onToggleDark
}: HeaderProps) {
  const [isWorkspaceDropdownOpen, setIsWorkspaceDropdownOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const [profileName, setProfileName] = useState("Admin User");
  const [profileEmail, setProfileEmail] = useState("tenant_admin@euclidpro.local");
  const [initials, setInitials] = useState("TA");
  const [hasDevSession, setHasDevSession] = useState(false);

  React.useEffect(() => {
    import("../../lib/devAuth").then(({ getCookie }) => {
      const devLoginId = getCookie("dev_login_id");
      const devRole = getCookie("dev_user_role");
      const devDisplayName = getCookie("dev_display_name");
      if (devLoginId && devRole && devDisplayName) {
        setProfileName(devDisplayName);
        setProfileEmail(`${devLoginId} (${devRole})`);
        setHasDevSession(true);
        const parts = devDisplayName.split(" ");
        const init = parts.map(p => p[0]).join("").substring(0, 2).toUpperCase();
        setInitials(init || "TA");
      }
    });
  }, []);

  const handleLogout = () => {
    import("../../lib/devAuth").then(({ eraseCookie }) => {
      eraseCookie("dev_login_id");
      eraseCookie("dev_user_role");
      eraseCookie("dev_display_name");
      eraseCookie("dev_tenant_id");
      eraseCookie("dev_user_id");
      eraseCookie("dev_workspaces");
      eraseCookie("dev_default_workspace");
      eraseCookie("dev_default_page");
      window.location.href = "/";
    });
  };

  return (
    <header className="sticky top-0 z-40 w-full h-[64px] min-h-[64px] max-h-[64px] bg-bg-white border-b border-color-border-subtle shadow-sm flex items-center justify-between overflow-visible">
      <div className="flex items-center h-[64px] min-h-[64px] max-h-[64px] min-w-0">
        <div
          className="relative h-[64px] min-h-[64px] max-h-[64px] pl-9 pr-4 lg:w-[var(--sidebar-width)] lg:border-r lg:border-color-border-subtle flex items-center gap-1.5 shrink-0 overflow-hidden"
        >
          {/* Hamburger Menu (Mobile/Tablet) */}
          {(!isLearnerWorkspace || isRtl) && (
            <button
              type="button"
              onClick={onOpenSidebar}
              className="lg:hidden p-2 -ml-2 rounded-radius-full text-text-secondary hover:bg-bg-subtle transition-default"
              aria-label="Open Sidebar"
            >
              <Menu size={24} />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSidebarCollapse}
            className="hidden lg:flex absolute left-1.5 top-1/2 -translate-y-1/2 h-7 w-6 items-center justify-center rounded-radius-sm text-text-muted hover:bg-bg-subtle hover:text-brand-navy transition-default"
            aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isSidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>

          {/* Logo area */}
          <div className="flex items-center gap-1.5">
            <div className="relative h-11 w-9 shrink-0 py-1">
              <div className="relative h-full w-full">
                <Image
                  src="/branding/euclid-logo.svg"
                  alt="EuclidPro logo"
                  fill
                  priority
                  className="object-contain"
                />
              </div>
            </div>
            <span className="font-display font-bold text-[30px] leading-none text-brand-navy tracking-normal hidden sm:inline-block whitespace-nowrap">
              Euclid<span className="text-brand-teal font-normal">Pro</span>
            </span>
          </div>
        </div>

        {/* Workspace Switcher */}
        <div className="relative ms-4">
          <button
            type="button"
            onClick={() => setIsWorkspaceDropdownOpen(!isWorkspaceDropdownOpen)}
            aria-haspopup="menu"
            aria-expanded={isWorkspaceDropdownOpen}
            className="flex items-center gap-2 px-3 py-1.5 rounded-radius-md hover:bg-bg-surface border border-color-border-default transition-default text-sm text-text-primary font-medium focus:outline-none focus:ring-2 focus:ring-color-border-focus"
          >
            <span className="w-2 h-2 rounded-full bg-brand-gold shadow-gold-glow animate-pulse" />
            <span>{activeWorkspace.label}</span>
            <ChevronDown size={14} className="text-text-muted" />
          </button>

          {isWorkspaceDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40 bg-transparent"
                onClick={() => setIsWorkspaceDropdownOpen(false)}
              />
              <div
                className="absolute top-full left-0 mt-1.5 w-64 bg-bg-white border border-color-border-default shadow-lg rounded-radius-md py-1.5 z-50 animate-default"
                role="menu"
              >
                <div className="px-3 py-1 text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Select Workspace
                </div>
                {availableWorkspaces.map((ws) => (
                  <button
                    type="button"
                    role="menuitem"
                    key={ws.id}
                    onClick={() => {
                      onWorkspaceChange(ws);
                      setIsWorkspaceDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-2 text-sm text-left hover:bg-bg-subtle transition-default ${
                      activeWorkspace.id === ws.id
                        ? "text-brand-navy font-semibold bg-bg-surface"
                        : "text-text-secondary"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span>{ws.label}</span>
                      <span className="text-xs text-text-muted capitalize">
                        {ws.platform.replace("_", " ")} ({ws.scope.replace("_", " ")})
                      </span>
                    </div>
                    {activeWorkspace.id === ws.id && (
                      <Check size={16} className="text-brand-teal" />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Header Right Menu */}
      <div className="flex items-center gap-2 md:gap-4 px-4 md:px-6">
        {/* RTL Toggle */}
        <button
          type="button"
          onClick={onToggleRtl}
          className="p-2 rounded-radius-full text-text-secondary hover:bg-bg-surface hover:text-text-primary transition-default flex items-center gap-1.5 text-xs font-medium border border-transparent hover:border-color-border-default"
          title="Toggle RTL Mode"
        >
          <Languages size={18} />
          <span className="hidden md:inline">{isRtl ? "English" : "العربية (RTL)"}</span>
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleDark}
          className="p-2 rounded-radius-full text-text-secondary hover:bg-bg-surface hover:text-text-primary transition-default flex items-center gap-1.5 text-xs font-medium border border-transparent hover:border-color-border-default cursor-pointer"
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
          <span className="hidden md:inline">{isDark ? "Light" : "Dark"}</span>
        </button>

        <button
          type="button"
          onClick={() => showToast("info", "No new notifications")}
          className="p-2 rounded-radius-full text-text-secondary hover:bg-bg-surface hover:text-text-primary transition-default relative"
          aria-label="Show notifications"
        >
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-gold" />
        </button>

        <div className="h-6 w-px bg-color-border-default" />

        {/* Profile Avatar */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsProfileOpen((open) => !open)}
            className="w-8 h-8 rounded-full bg-brand-navy text-bg-base flex items-center justify-center font-display font-bold text-sm shrink-0 shadow-sm hover:ring-2 hover:ring-brand-teal/30 focus:outline-none focus:ring-2 focus:ring-color-border-focus transition-default"
            aria-label="Show user details"
            aria-haspopup="dialog"
            aria-expanded={isProfileOpen}
          >
            {initials}
          </button>

          {isProfileOpen && (
            <>
              <div
                className="fixed inset-0 z-40 bg-transparent"
                onClick={() => setIsProfileOpen(false)}
              />
              <div
                className="absolute top-full end-0 z-50 mt-3 w-72 rounded-radius-md border border-color-border-subtle bg-bg-white p-4 shadow-lg animate-default"
                role="dialog"
                aria-label="User details"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-navy text-bg-base flex items-center justify-center font-display font-bold text-sm shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-text-primary truncate">{profileName}</p>
                    <p className="text-xs text-text-muted break-words">{profileEmail}</p>
                    <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-brand-teal">
                      {activeWorkspace.label}
                    </p>
                  </div>
                </div>

                {hasDevSession && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-radius-md border border-color-border-subtle bg-bg-surface px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-bg-subtle hover:text-brand-navy transition-default"
                  >
                    <LogOut size={14} />
                    Exit Session
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
