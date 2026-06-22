"use client";

import React from "react";
import { Activity, Award, BookOpen, User } from "lucide-react";
import { NavItem, Workspace } from "../../types/navigation";

interface BottomNavProps {
  activeWorkspace: Workspace;
  activeItem: NavItem;
  onPageChange: (item: NavItem) => void;
}

export default function BottomNav({
  activeWorkspace,
  activeItem,
  onPageChange
}: BottomNavProps) {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-bg-white border-t border-color-border-subtle shadow-lg flex items-center justify-around z-40 px-6 pb-safe">
      {[
        { id: "ln_dashboard", label: "Dashboard", icon: <Activity size={20} /> },
        { id: "courses", label: "Courses", icon: <BookOpen size={20} /> },
        { id: "ln_certificates", label: "Certificates", icon: <Award size={20} /> },
        { id: "ln_profile", label: "Profile", icon: <User size={20} /> }
      ].map((tab) => {
        const isActive =
          activeItem.id === tab.id ||
          (tab.id === "ln_dashboard" &&
            (activeItem.id === "ln_pending" || activeItem.id === "ln_completed"));

        return (
          <button
            key={tab.id}
            onClick={() => {
              const targetItem = activeWorkspace.items.find((it) => it.id === tab.id);
              if (targetItem) {
                onPageChange(targetItem);
              }
            }}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-default ${
              isActive ? "text-brand-navy font-bold" : "text-text-secondary"
            }`}
          >
            <span className={isActive ? "text-brand-gold" : "text-brand-teal"}>
              {tab.icon}
            </span>
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
