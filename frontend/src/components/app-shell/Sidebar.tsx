"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { NavItem, Workspace, getNavIcon } from "../../types/navigation";

interface SidebarProps {
  activeWorkspace: Workspace;
  activeItem: NavItem;
  onPageChange: (item: NavItem) => void;
  isSidebarOpen: boolean;
  onCloseSidebar: () => void;
  isLearnerWorkspace: boolean;
  isCollapsed: boolean;
}

export default function Sidebar({
  activeWorkspace,
  activeItem,
  onPageChange,
  isSidebarOpen,
  onCloseSidebar,
  isLearnerWorkspace,
  isCollapsed
}: SidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [collapsedTooltip, setCollapsedTooltip] = useState<{ label: string; top: number } | null>(null);

  const showCollapsedTooltip = (label: string, target: HTMLElement) => {
    if (!isCollapsed) return;

    const sidebar = target.closest("aside");
    const sidebarRect = sidebar?.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    if (!sidebarRect) return;

    setCollapsedTooltip({
      label,
      top: targetRect.top - sidebarRect.top + targetRect.height / 2
    });
  };

  const hideCollapsedTooltip = () => {
    setCollapsedTooltip(null);
  };

  return (
    <>
      {/* Sidebar Overlay (Mobile/Tablet) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-brand-navy/30 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseSidebar}
          aria-hidden="true"
        />
      )}

      {/* Sidebar navigation */}
      <aside
        className={`euclid-sidebar fixed inset-y-0 left-0 top-16 z-40 w-[var(--sidebar-width)] bg-color-bg-sidebar border-r border-color-border-subtle lg:relative lg:top-0 lg:block transform transition-[width,transform,background-color,border-color] duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${isLearnerWorkspace ? "hidden lg:block" : "block"} ${
          isCollapsed ? "lg:w-[var(--sidebar-collapsed)]" : "lg:w-[var(--sidebar-width)]"
        }`}
      >
        {isCollapsed && collapsedTooltip && (
          <div
            className="pointer-events-none absolute z-50 hidden -translate-y-1/2 items-center lg:flex"
            style={{
              left: "calc((var(--sidebar-collapsed) + 20px) / 2 + 8px)",
              top: `${collapsedTooltip.top}px`
            }}
          >
            <span className="relative whitespace-nowrap rounded-radius-md bg-brand-navy px-3 py-1.5 text-xs font-semibold text-text-inverse shadow-lg ring-1 ring-white/20">
              <span className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 bg-brand-navy" />
              {collapsedTooltip.label}
            </span>
          </div>
        )}

        <div className="h-full flex flex-col justify-between py-4 overflow-y-auto overflow-x-hidden">
          <div className="px-0 space-y-1">
            {activeWorkspace.items.map((item) => {
              const hasChildren = item.children && item.children.length > 0;
              const isActive =
                activeItem.id === item.id ||
                item.children?.some((c) => c.id === activeItem.id);
              const isExpanded = !!expandedSections[item.id];

              return (
                <div key={item.id} className="space-y-0.5">
                  {/* Parent item */}
                  <button
                    type="button"
                    onClick={() => {
                      if (hasChildren) {
                        setExpandedSections((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id]
                        }));
                      } else {
                        onPageChange(item);
                      }
                    }}
                    onMouseEnter={(event) => showCollapsedTooltip(item.label, event.currentTarget)}
                    onMouseLeave={hideCollapsedTooltip}
                    onFocus={(event) => showCollapsedTooltip(item.label, event.currentTarget)}
                    onBlur={hideCollapsedTooltip}
                    className={`relative w-full h-10 group overflow-hidden rounded-radius-md text-sm font-medium transition-[background-color,color,box-shadow] duration-300 ease-in-out ${
                      activeItem.id === item.id
                        ? "bg-bg-white text-text-primary font-bold shadow-sm"
                        : isActive
                        ? "text-text-primary font-bold"
                        : "text-text-secondary hover:bg-bg-subtle hover:text-color-secondary-hover"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-color-primary transition-opacity duration-300 ease-in-out ${
                        activeItem.id === item.id ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <span
                      className={`absolute left-0 top-0 flex h-full w-[var(--sidebar-collapsed)] items-center justify-center transition-colors duration-300 ease-in-out ${
                        isCollapsed
                          ? "lg:text-brand-navy"
                          : activeItem.id === item.id
                          ? "text-brand-gold"
                          : "text-brand-teal"
                      }`}
                    >
                      {getNavIcon(item.id)}
                    </span>
                    <span
                      className={`absolute left-[var(--sidebar-collapsed)] right-7 top-1/2 -translate-y-1/2 pl-2 text-left overflow-hidden whitespace-nowrap transition-[opacity,clip-path] duration-300 ease-in-out ${
                        isCollapsed ? "lg:opacity-0" : "opacity-100"
                      }`}
                      style={{ clipPath: isCollapsed ? "inset(0 100% 0 0)" : "inset(0 0 0 0)" }}
                    >
                      {item.label}
                    </span>
                    {hasChildren && (
                      <span
                        aria-hidden="true"
                        className={`absolute right-2 top-1/2 -translate-y-1/2 p-0.5 hover:bg-bg-subtle rounded-radius-full transition-opacity duration-300 ${
                          isCollapsed ? "lg:pointer-events-none lg:opacity-0" : "opacity-100"
                        }`}
                      >
                        {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </span>
                    )}
                  </button>

                  {/* Child items */}
                  {hasChildren && isExpanded && (
                    <div className={`pl-8 space-y-0.5 ${isCollapsed ? "lg:hidden" : ""}`}>
                      {item.children?.map((child) => (
                        <button
                          type="button"
                          key={child.id}
                          onClick={() => onPageChange(child)}
                          className={`w-full text-left px-3 py-1.5 rounded-radius-md text-xs transition-default block ${
                            activeItem.id === child.id
                              ? "bg-bg-white text-text-primary font-bold shadow-sm border-l-3 border-color-primary"
                              : "text-text-muted hover:bg-bg-subtle hover:text-text-primary"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{child.label}</span>
                            {child.status === "later" && (
                              <span className="text-[9px] bg-bg-subtle text-text-muted px-1.5 py-0.5 rounded-radius-sm">
                                Later
                              </span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Panel */}
          <div className={`px-4 mt-8 pt-4 border-t border-color-border-subtle transition-opacity duration-300 ${isCollapsed ? "lg:hidden" : ""}`}>
            <div className="bg-bg-white p-3 rounded-radius-md shadow-sm border border-color-border-subtle">
              <p className="text-xs font-semibold text-brand-navy">Environment</p>
              <div className="mt-1.5 flex items-center justify-between text-[10px] text-text-muted">
                <span>Version 1.0.0</span>
                <span className="px-1.5 py-0.5 rounded bg-color-success-bg text-color-success font-semibold">
                  Local Dev
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
