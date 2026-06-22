"use client";
import React from "react";
import { NavItem, Workspace } from "../../types/navigation";
import { AssignedTraining } from "../../data/learner";
import { IssuedCertificate } from "../../data/certificates";
import { ScheduledAssessment } from "../../data/assessments";
import { UserProfile, UserActivity } from "../../data/profile";
import { UserRecord, Site, JobRole, Team } from "../../data/admin";

import LearnerDashboardScreen from "./LearnerDashboardScreen";
import LearnerCertificatesScreen from "./LearnerCertificatesScreen";
import LearnerProfileScreen from "./LearnerProfileScreen";
import LearnerGatewayScreen from "./LearnerGatewayScreen";
import LearnerAuthScreen from "./LearnerAuthScreen";
import LearnerDownloadsScreen from "./LearnerDownloadsScreen";
import PlaceholderView from "../app-shell/PlaceholderView";

interface LearnerRouterProps {
  activeItem: NavItem;
  activeWorkspace: Workspace;
  
  // Data States
  learnerName: string;
  learnerId: string;
  assignedTraining: AssignedTraining[];
  issuedCertificates: IssuedCertificate[];
  scheduledAssessments: ScheduledAssessment[];
  profile: UserProfile;
  activities: UserActivity[];
  
  // Admin contextual lookup states
  userRecord: UserRecord | null;
  site: Site | null;
  jobRole: JobRole | null;
  team: Team | null;

  // Callbacks
  onSaveProfile: (profile: UserProfile) => void;
  onUpdateCertificateStatus: (
    id: string,
    status: IssuedCertificate["status"],
    issueDate?: string,
    expiryDate?: string
  ) => void;
  
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onPageChange: (item: NavItem) => void;
}

export default function LearnerRouter({
  activeItem,
  activeWorkspace,
  learnerName,
  learnerId,
  assignedTraining,
  issuedCertificates,
  scheduledAssessments,
  profile,
  activities,
  userRecord,
  site,
  jobRole,
  team,
  onSaveProfile,
  onUpdateCertificateStatus,
  showToast,
  onPageChange
}: LearnerRouterProps) {
  
  const handleRedirectToTab = (tabKey: string) => {
    // Maps "training", "certificates", "profile" to their respective route IDs
    const routeIdMap: Record<string, string> = {
      training: "courses",
      certificates: "ln_certificates",
      profile: "ln_profile"
    };

    const targetId = routeIdMap[tabKey];
    if (targetId) {
      const targetItem = activeWorkspace.items.find((item) => item.id === targetId);
      if (targetItem) {
        onPageChange(targetItem);
      }
    }
  };

  const handleStartTraining = (id: string) => {
    handleRedirectToTab("training");
    void id;
  };

  switch (activeItem.id) {
    case "ln_dashboard":
    case "ln_pending":
    case "ln_completed":
      return (
        <LearnerDashboardScreen
          learnerName={learnerName}
          learnerId={learnerId}
          assignedTraining={assignedTraining}
          issuedCertificates={issuedCertificates}
          scheduledAssessments={scheduledAssessments}
          onStartTraining={handleStartTraining}
          onRedirectToTab={handleRedirectToTab}
        />
      );

    case "ln_certificates":
      return (
        <LearnerCertificatesScreen
          issuedCertificates={issuedCertificates}
          learnerId={learnerId}
          onUpdateStatus={onUpdateCertificateStatus}
          showToast={showToast}
        />
      );

    case "ln_profile":
      return (
        <LearnerProfileScreen
          profile={profile}
          onSaveProfile={onSaveProfile}
          activities={activities}
          userRecord={userRecord}
          site={site}
          jobRole={jobRole}
          team={team}
          showToast={showToast}
        />
      );

    case "ln_gateway":
      return (
        <LearnerGatewayScreen
          showToast={showToast}
          onPageChange={onPageChange}
          authPageItem={activeWorkspace.items.find((it) => it.id === "ln_auth")}
        />
      );

    case "ln_auth":
      return (
        <LearnerAuthScreen
          showToast={showToast}
          onPageChange={onPageChange}
          dashboardPageItem={activeWorkspace.items.find((it) => it.id === "ln_dashboard")}
        />
      );

    case "ln_downloads":
      return (
        <LearnerDownloadsScreen
          showToast={showToast}
        />
      );

    default:
      return (
        <PlaceholderView
          activeItem={activeItem}
          activeWorkspace={activeWorkspace}
          showToast={showToast}
        />
      );
  }
}
