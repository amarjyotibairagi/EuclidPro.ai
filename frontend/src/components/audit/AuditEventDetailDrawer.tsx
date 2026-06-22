"use client";
import React from "react";
import { Terminal, Calendar, User, Monitor, ArrowRight } from "lucide-react";
import { AuditEvent } from "../../data/audit";
import AdminDrawer from "../admin/AdminDrawer";

interface AuditEventDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  event: AuditEvent | null;
}

export default function AuditEventDetailDrawer({
  isOpen,
  onClose,
  event
}: AuditEventDetailDrawerProps) {
  if (!event) return null;

  const getSeverityBadgeClass = (severity: AuditEvent["severity"]) => {
    switch (severity) {
      case "Critical":
        return "bg-color-danger/10 text-color-danger border-color-danger/20";
      case "Warning":
        return "bg-color-warning-bg text-brand-gold border-brand-gold/20";
      case "Info":
        return "bg-brand-teal/10 text-brand-teal border-brand-teal/20";
    }
  };

  return (
    <AdminDrawer isOpen={isOpen} onClose={onClose} title="Security Event Log Detail">
      <div className="space-y-6">
        
        {/* Banner Area */}
        <div className="bg-bg-surface p-5 rounded-radius-md border border-color-border-subtle space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className={`px-2 py-0.5 rounded-radius-full text-[9px] font-bold border uppercase tracking-wider ${getSeverityBadgeClass(event.severity)}`}>
              {event.severity} Severity
            </span>
            <span className="text-[10px] text-text-muted font-mono flex items-center gap-1">
              <Calendar size={10} />
              {event.timestamp}
            </span>
          </div>

          <h3 className="font-display font-extrabold text-base text-brand-navy leading-snug">
            {event.action}
          </h3>
          
          <div className="flex items-center gap-1.5 text-xs text-text-secondary">
            <Terminal size={12} className="text-brand-teal shrink-0" />
            <span>Target/Entity: <strong className="text-brand-navy">{event.entityName}</strong></span>
          </div>
        </div>

        {/* Metadata Sheet */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-bold text-brand-navy uppercase tracking-widest border-b border-color-border-subtle pb-1">
            Actor & System Session
          </h4>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-text-muted block">Actor Identity</span>
              <span className="font-semibold text-brand-navy flex items-center gap-1">
                <User size={12} className="text-text-secondary" />
                {event.actorName}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-text-muted block">Actor ID</span>
              <span className="font-mono font-semibold text-brand-navy">
                {event.actorId}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-text-muted block">Module Logged</span>
              <span className="font-semibold text-brand-navy">
                {event.module}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-text-muted block">Event UID</span>
              <span className="font-mono font-semibold text-brand-navy">
                {event.id}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-text-muted block">IP Address</span>
              <span className="font-mono font-semibold text-brand-navy">
                {event.ipAddress}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-text-muted block">Device / Browser</span>
              <span className="font-semibold text-brand-navy flex items-center gap-1 truncate" title={event.device}>
                <Monitor size={12} className="text-text-secondary shrink-0" />
                {event.device}
              </span>
            </div>
          </div>
        </div>

        {/* Before / After comparison */}
        {(event.beforeValue || event.afterValue) && (
          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-brand-navy uppercase tracking-widest border-b border-color-border-subtle pb-1">
              State Comparison Log
            </h4>
            
            <div className="grid grid-cols-1 gap-3 text-xs">
              
              {/* Before */}
              <div className="space-y-1">
                <span className="text-text-muted block font-semibold">Previous Value / Config State</span>
                <div className="p-3 bg-bg-surface border border-color-border-subtle rounded font-mono text-[11px] text-text-secondary whitespace-pre-wrap leading-normal min-h-[44px]">
                  {event.beforeValue || <span className="italic opacity-60">(None / Initial Creation)</span>}
                </div>
              </div>

              {/* Arrow Indicator */}
              <div className="flex justify-center text-text-muted">
                <ArrowRight className="rotate-90 md:rotate-0" size={16} />
              </div>

              {/* After */}
              <div className="space-y-1">
                <span className="text-brand-navy block font-bold">New Value / Updated State</span>
                <div className="p-3 bg-brand-teal/[0.02] border border-brand-teal/20 rounded font-mono text-[11px] text-brand-navy whitespace-pre-wrap leading-normal min-h-[44px]">
                  {event.afterValue || <span className="italic opacity-60">(None / Deleted State)</span>}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Close button */}
        <div className="border-t border-color-border-subtle pt-6">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 border border-color-border-default rounded-radius-md text-xs font-semibold text-text-secondary hover:bg-bg-subtle transition-default text-center"
          >
            Close Detail Log
          </button>
        </div>

      </div>
    </AdminDrawer>
  );
}
