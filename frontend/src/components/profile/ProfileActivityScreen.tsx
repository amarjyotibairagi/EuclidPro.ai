"use client";
import React from "react";
import { Activity, ShieldAlert, Award, Clock } from "lucide-react";
import { UserActivity } from "../../data/profile";

interface ProfileActivityScreenProps {
  activities: UserActivity[];
}

export default function ProfileActivityScreen({
  activities
}: ProfileActivityScreenProps) {
  
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Security":
        return <ShieldAlert size={14} className="text-color-danger" />;
      case "Training":
        return <Clock size={14} className="text-brand-teal" />;
      case "Compliance":
        return <Award size={14} className="text-brand-gold" />;
      default:
        return <Activity size={14} className="text-text-secondary" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Security":
        return "bg-color-danger/10 text-color-danger";
      case "Training":
        return "bg-brand-teal/10 text-brand-teal";
      case "Compliance":
        return "bg-brand-gold/15 text-brand-gold";
      default:
        return "bg-bg-subtle text-text-secondary";
    }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
        
        <div>
          <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
            Recent Activities Log
          </h3>
          <p className="text-xs text-text-muted mt-2">
            A secure record of your training progress, safety assessment completions, and profile updates.
          </p>
        </div>

        <div className="relative border-l border-color-border-default ml-3.5 space-y-6 pt-2">
          {activities.length > 0 ? (
            activities.map((act) => (
              <div key={act.id} className="relative pl-6">
                
                {/* Timeline node */}
                <span className={`absolute -left-[15px] top-0.5 w-7.5 h-7.5 rounded-full border border-color-border-subtle flex items-center justify-center p-1.5 ${getCategoryColor(act.category)}`} style={{ width: "30px", height: "30px" }}>
                  {getCategoryIcon(act.category)}
                </span>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-text-muted font-mono">
                      {act.timestamp}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-radius-full text-[9px] font-bold uppercase tracking-wider bg-bg-surface text-brand-navy border border-color-border-subtle">
                      {act.category}
                    </span>
                  </div>
                  <p className="text-xs text-brand-navy leading-normal pr-4">
                    {act.description}
                  </p>
                </div>

              </div>
            ))
          ) : (
            <div className="text-center py-6 text-xs text-text-muted">
              No recent activity logs recorded.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
