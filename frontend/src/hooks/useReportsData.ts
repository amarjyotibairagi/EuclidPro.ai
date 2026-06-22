import { useState, useCallback } from "react";
import { initialGeneratedReports, GeneratedReport } from "../data/reports";

export function useReportsData() {
  const [reports, setReports] = useState<GeneratedReport[]>(initialGeneratedReports);

  const handleGenerateReport = useCallback((newReport: GeneratedReport) => {
    setReports((prev) => [newReport, ...prev]);
  }, []);

  const handleDeleteReport = useCallback((id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return {
    reports,
    setReports,
    handleGenerateReport,
    handleDeleteReport
  };
}
