import { useState, useCallback } from "react";
import {
  initialCompetencies,
  initialCertRules,
  initialMappings,
  initialUserComplianceRecords,
  Competency,
  CertificationRule,
  CompetencyMapping,
  UserComplianceRecord
} from "../data/compliance";

export function useComplianceData() {
  const [competencies, setCompetencies] = useState<Competency[]>(initialCompetencies);
  const [certRules, setCertRules] = useState<CertificationRule[]>(initialCertRules);
  const [mappings, setMappings] = useState<CompetencyMapping[]>(initialMappings);
  const [complianceRecords, setComplianceRecords] = useState<UserComplianceRecord[]>(initialUserComplianceRecords);

  const handleAddCompetency = useCallback((comp: Competency) => {
    setCompetencies((prev) => [...prev, comp]);
  }, []);

  const handleEditCompetency = useCallback((comp: Competency) => {
    setCompetencies((prev) => prev.map((c) => (c.id === comp.id ? comp : c)));
  }, []);

  const handleDeleteCompetency = useCallback((id: string) => {
    setCompetencies((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const handleAddRule = useCallback((rule: CertificationRule) => {
    setCertRules((prev) => [...prev, rule]);
  }, []);

  const handleEditRule = useCallback((rule: CertificationRule) => {
    setCertRules((prev) => prev.map((r) => (r.id === rule.id ? rule : r)));
  }, []);

  const handleDeleteRule = useCallback((id: string) => {
    setCertRules((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleAddMapping = useCallback((mapping: CompetencyMapping) => {
    setMappings((prev) => [...prev, mapping]);
  }, []);

  const handleEditMapping = useCallback((mapping: CompetencyMapping) => {
    setMappings((prev) => prev.map((m) => (m.id === mapping.id ? mapping : m)));
  }, []);

  const handleDeleteMapping = useCallback((id: string) => {
    setMappings((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const handleUpdateComplianceRecord = useCallback((record: UserComplianceRecord) => {
    setComplianceRecords((prev) => {
      const exists = prev.some((r) => r.userId === record.userId && r.competencyId === record.competencyId);
      if (exists) {
        return prev.map((r) => (r.userId === record.userId && r.competencyId === record.competencyId ? record : r));
      } else {
        return [...prev, record];
      }
    });
  }, []);

  return {
    competencies,
    certRules,
    mappings,
    complianceRecords,
    setCompetencies,
    setCertRules,
    setMappings,
    setComplianceRecords,
    handleAddCompetency,
    handleEditCompetency,
    handleDeleteCompetency,
    handleAddRule,
    handleEditRule,
    handleDeleteRule,
    handleAddMapping,
    handleEditMapping,
    handleDeleteMapping,
    handleUpdateComplianceRecord
  };
}
