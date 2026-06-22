"use client";

import React from "react";
import { X } from "lucide-react";
import { Toast } from "../../types/navigation";

interface ToastContainerProps {
  toasts: Toast[];
  onClose: (id: string) => void;
}

export default function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  return (
    <div
      className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.type === "error" ? "alert" : "status"}
          aria-live={t.type === "error" ? "assertive" : "polite"}
          className={`pointer-events-auto p-4 bg-bg-white shadow-lg rounded-radius-md flex items-center gap-3 border-l-4 transition-all duration-300 transform translate-x-0 ${
            t.type === "success"
              ? "border-l-success"
              : t.type === "warning"
              ? "border-l-warning"
              : t.type === "error"
              ? "border-l-danger"
              : "border-l-brand-navy"
          }`}
        >
          <div className="flex-1 text-sm font-medium text-text-primary">
            {t.message}
          </div>
          <button
            type="button"
            onClick={() => onClose(t.id)}
            className="text-text-muted hover:text-text-primary p-0.5"
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
