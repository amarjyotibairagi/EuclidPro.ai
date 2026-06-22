import { useState, useCallback } from "react";
import {
  initialAssessmentTemplates,
  initialScheduledAssessments,
  initialReviewers,
  ScheduledAssessment,
  AssessmentTemplate,
  Reviewer
} from "../data/assessments";

export function useAssessmentsData() {
  const [scheduledAssessments, setScheduledAssessments] = useState<ScheduledAssessment[]>(initialScheduledAssessments);
  const [assessmentTemplates] = useState<AssessmentTemplate[]>(initialAssessmentTemplates);
  const [reviewers, setReviewers] = useState<Reviewer[]>(initialReviewers);

  const handleScheduleAssessment = useCallback((newAsm: ScheduledAssessment) => {
    setScheduledAssessments((prev) => [newAsm, ...prev]);
    if (newAsm.reviewerId) {
      setReviewers((prev) =>
        prev.map((r) =>
          r.id === newAsm.reviewerId
            ? { ...r, activeAssignmentsCount: r.activeAssignmentsCount + 1 }
            : r
        )
      );
    }
  }, []);

  const handleUpdateAssessment = useCallback((updated: ScheduledAssessment) => {
    setScheduledAssessments((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
  }, []);

  return {
    scheduledAssessments,
    assessmentTemplates,
    reviewers,
    setScheduledAssessments,
    setReviewers,
    handleScheduleAssessment,
    handleUpdateAssessment
  };
}
