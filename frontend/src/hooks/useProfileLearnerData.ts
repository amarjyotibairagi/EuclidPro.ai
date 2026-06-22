import { useState, useCallback } from "react";
import { initialUserProfile, initialUserActivities, UserProfile, UserActivity } from "../data/profile";
import { initialAssignedTraining, AssignedTraining } from "../data/learner";
import { createMockId } from "../utils/id";
import { formatDateTimeForActivity } from "../utils/date";

export function useProfileLearnerData() {
  const [profile, setProfile] = useState<UserProfile>(initialUserProfile);
  const [profileActivities, setProfileActivities] = useState<UserActivity[]>(initialUserActivities);
  const [assignedTraining, setAssignedTraining] = useState<AssignedTraining[]>(initialAssignedTraining);

  const handleSaveProfile = useCallback((newProfile: UserProfile) => {
    setProfile(newProfile);
    const newActivity: UserActivity = {
      id: createMockId("act"),
      description: "Updated contact/preference details in personal settings.",
      timestamp: formatDateTimeForActivity(),
      category: "Security"
    };
    setProfileActivities((prev) => [newActivity, ...prev]);
  }, []);

  const handleUpdateTrainingProgress = useCallback((id: string, progressPercentage: number, status: AssignedTraining["status"]) => {
    setAssignedTraining((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const updated = { ...t, progressPercentage, status };
          if (status === "Completed" && t.status !== "Completed") {
            const newActivity: UserActivity = {
              id: createMockId("act"),
              description: `Completed training module: ${t.moduleTitle}.`,
              timestamp: formatDateTimeForActivity(),
              category: "Training"
            };
            setProfileActivities((prevAct) => [newActivity, ...prevAct]);
          }
          return updated;
        }
        return t;
      })
    );
  }, []);

  const handleAssignTraining = useCallback((
    moduleId: string,
    moduleTitle: string,
    learnerIds: string[],
    dueDate: string,
    assignedBy?: string | null
  ) => {
    const existingAssignments = new Set(
      assignedTraining.map((assignment) => `${assignment.learnerId}:${assignment.moduleId}`)
    );
    const assignmentsToCreate = learnerIds
      .filter((learnerId) => !existingAssignments.has(`${learnerId}:${moduleId}`))
      .map((learnerId) => ({
        id: createMockId("trn"),
        learnerId,
        moduleId,
        moduleTitle,
        dueDate,
        progressPercentage: 0,
        status: "Not Started" as const,
        assignedBy: assignedBy || undefined,
        assignedAt: new Date().toISOString().split("T")[0]
      }));

    if (assignmentsToCreate.length > 0) {
      setAssignedTraining((prev) => [...assignmentsToCreate, ...prev]);
      const newActivity: UserActivity = {
        id: createMockId("act"),
        description: `Assigned course "${moduleTitle}" to ${assignmentsToCreate.length} user${assignmentsToCreate.length === 1 ? "" : "s"}.`,
        timestamp: formatDateTimeForActivity(),
        category: "Training"
      };
      setProfileActivities((prevAct) => [newActivity, ...prevAct]);
    }

    return assignmentsToCreate.length;
  }, [assignedTraining]);

  return {
    profile,
    profileActivities,
    assignedTraining,
    setProfile,
    setProfileActivities,
    setAssignedTraining,
    handleSaveProfile,
    handleUpdateTrainingProgress,
    handleAssignTraining
  };
}
