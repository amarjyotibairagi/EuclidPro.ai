"use client";
import React from "react";
import { Mail, Phone, Calendar, MapPin, Briefcase, Users } from "lucide-react";
import { UserProfile } from "../../data/profile";
import { UserRecord, Site, JobRole, Team } from "../../data/admin";

interface ProfileOverviewScreenProps {
  profile: UserProfile;
  userRecord: UserRecord | null;
  site: Site | null;
  jobRole: JobRole | null;
  team: Team | null;
}

export default function ProfileOverviewScreen({
  profile,
  userRecord,
  site,
  jobRole,
  team
}: ProfileOverviewScreenProps) {
  return (
    <div className="space-y-6 max-w-xl">
      
      {/* Profile Card Summary */}
      <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md flex flex-col sm:flex-row items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-gold/10 rounded-full blur-2xl" />
        
        {/* Avatar badge */}
        <div className="w-16 h-16 rounded-full bg-brand-navy text-bg-base flex items-center justify-center font-display font-extrabold text-xl relative z-10 shrink-0">
          {profile.name.split(" ").map((n) => n[0]).join("")}
        </div>

        <div className="space-y-1 relative z-10 text-center sm:text-left">
          <span className="text-[10px] font-bold text-brand-teal uppercase tracking-widest block">
            {userRecord?.role.replace("_", " ") || "LEARNER"}
          </span>
          <h3 className="font-display font-extrabold text-lg text-brand-navy">
            {profile.name}
          </h3>
          <p className="text-xs text-text-muted">
            Employee ID: <span className="font-mono font-semibold text-brand-navy">{profile.id}</span>
          </p>
        </div>
      </div>

      {/* Details Sheets Grid */}
      <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
        
        {/* Contact Info */}
        <div className="space-y-3.5">
          <h4 className="text-[11px] font-bold text-brand-navy uppercase tracking-wider border-b border-color-border-subtle pb-1">
            Contact Information
          </h4>
          <div className="space-y-2.5 text-xs text-text-secondary">
            <div className="flex items-center gap-2">
              <Mail size={14} className="text-brand-teal" />
              <span>Email: <strong className="text-brand-navy">{profile.email}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={14} className="text-brand-teal" />
              <span>Phone: <strong className="text-brand-navy">{profile.phone}</strong></span>
            </div>
          </div>
        </div>

        {/* Mappings Info */}
        <div className="space-y-3.5">
          <h4 className="text-[11px] font-bold text-brand-navy uppercase tracking-wider border-b border-color-border-subtle pb-1">
            Organizational Placement
          </h4>
          <div className="grid grid-cols-2 gap-4 text-xs text-text-secondary">
            
            {/* Site */}
            <div className="space-y-1">
              <span className="text-text-muted block">Assigned Site</span>
              <span className="font-semibold text-brand-navy flex items-center gap-1">
                <MapPin size={12} className="text-brand-teal" />
                {site?.name || "N/A"}
              </span>
            </div>

            {/* Job Role */}
            <div className="space-y-1">
              <span className="text-text-muted block">Job Role / Grade</span>
              <span className="font-semibold text-brand-navy flex items-center gap-1">
                <Briefcase size={12} className="text-brand-teal" />
                {jobRole?.title || "N/A"}
              </span>
            </div>

            {/* Team */}
            <div className="space-y-1">
              <span className="text-text-muted block">Assigned Team</span>
              <span className="font-semibold text-brand-navy flex items-center gap-1">
                <Users size={12} className="text-brand-teal" />
                {team?.name || "N/A"}
              </span>
            </div>

            {/* Date Joined */}
            <div className="space-y-1">
              <span className="text-text-muted block">Account Created</span>
              <span className="font-semibold text-brand-navy flex items-center gap-1">
                <Calendar size={12} className="text-brand-teal" />
                {userRecord?.dateCreated || "N/A"}
              </span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
