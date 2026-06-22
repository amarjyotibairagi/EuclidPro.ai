"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface AdminDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function AdminDrawer({
  isOpen,
  onClose,
  title,
  children
}: AdminDrawerProps) {
  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
    return () => document.body.classList.remove("overflow-hidden");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-brand-navy/30 backdrop-blur-[1px] transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="absolute inset-y-0 end-0 max-w-full flex pl-10 sm:pl-16">
        <div className="w-screen max-w-md bg-bg-white shadow-2xl flex flex-col h-full transform transition-all duration-300 ease-in-out border-l border-color-border-subtle">
          
          {/* Drawer Header */}
          <div className="px-6 py-5 bg-bg-surface border-b border-color-border-subtle flex items-center justify-between">
            <h2 id="admin-drawer-title" className="font-display font-bold text-lg text-brand-navy leading-6">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-radius-full p-1.5 text-text-secondary hover:bg-bg-subtle hover:text-text-primary transition-default"
              aria-label="Close panel"
            >
              <X size={20} />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {children}
          </div>

        </div>
      </div>
    </div>
  );
}
