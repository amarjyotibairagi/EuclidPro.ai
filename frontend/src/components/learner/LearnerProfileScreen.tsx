"use client";
import React from "react";
import ProfileRouter from "../profile/ProfileRouter";
import { UserProfile, UserActivity } from "../../data/profile";
import { UserRecord, Site, JobRole, Team } from "../../data/admin";

interface LearnerProfileScreenProps {
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
  activities: UserActivity[];
  userRecord: UserRecord | null;
  site: Site | null;
  jobRole: JobRole | null;
  team: Team | null;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function LearnerProfileScreen({
  profile,
  onSaveProfile,
  activities,
  userRecord,
  site,
  jobRole,
  team,
  showToast
}: LearnerProfileScreenProps) {
  return (
    <div className="space-y-6">
      <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-sm space-y-2">
        <h2 className="font-display font-bold text-lg text-brand-navy font-bold">Personal Profile & Settings</h2>
        <p className="text-xs text-text-muted">
          Manage your personal details, localization preferences, theme configurations, and review your activity timeline.
        </p>
      </div>
      <ProfileRouter
        profile={profile}
        onSaveProfile={onSaveProfile}
        activities={activities}
        userRecord={userRecord}
        site={site}
        jobRole={jobRole}
        team={team}
        showToast={showToast}
      />
    </div>
  );
}
