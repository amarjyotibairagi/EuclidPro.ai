"use client";
import React, { useState } from "react";
import { User, SunMoon, Activity } from "lucide-react";
import { UserProfile, UserActivity } from "../../data/profile";
import { UserRecord, Site, JobRole, Team } from "../../data/admin";

import ProfileOverviewScreen from "./ProfileOverviewScreen";
import ProfilePreferencesScreen from "./ProfilePreferencesScreen";
import ProfileActivityScreen from "./ProfileActivityScreen";

interface ProfileRouterProps {
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
  activities: UserActivity[];
  userRecord: UserRecord | null;
  site: Site | null;
  jobRole: JobRole | null;
  team: Team | null;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function ProfileRouter({
  profile,
  onSaveProfile,
  activities,
  userRecord,
  site,
  jobRole,
  team,
  showToast
}: ProfileRouterProps) {
  const [activeTab, setActiveTab] = useState<string>("overview");

  const renderActiveTab = () => {
    switch (activeTab) {
      case "overview":
        return (
          <ProfileOverviewScreen
            profile={profile}
            userRecord={userRecord}
            site={site}
            jobRole={jobRole}
            team={team}
          />
        );
      case "preferences":
        return (
          <ProfilePreferencesScreen
            profile={profile}
            onSave={onSaveProfile}
            showToast={showToast}
          />
        );
      case "activity":
        return (
          <ProfileActivityScreen
            activities={activities}
          />
        );
      default:
        return null;
    }
  };

  const tabs = [
    { id: "overview", label: "Profile Details", icon: User },
    { id: "preferences", label: "Preferences & Theme", icon: SunMoon },
    { id: "activity", label: "Activity Logs", icon: Activity }
  ];

  return (
    <div className="space-y-6">
      
      {/* Tabs navigation bar */}
      <div className="card-hover flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-sm">
        <div className="flex flex-wrap gap-2 w-full">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-radius-md text-xs font-semibold transition-default ${
                  isActive
                    ? "bg-brand-navy text-bg-white shadow-sm font-bold"
                    : "text-text-secondary hover:bg-bg-subtle hover:text-brand-navy"
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content pane */}
      <div className="space-y-6">
        {renderActiveTab()}
      </div>

    </div>
  );
}
