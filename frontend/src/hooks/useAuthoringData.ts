import { useState, useCallback } from "react";
import { initialModules, TrainingModule } from "../data/modules";

export function useAuthoringData() {
  const [modules, setModules] = useState<TrainingModule[]>(initialModules);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(initialModules[0]?.id || null);

  const handleAddModule = useCallback((newMod: TrainingModule) => {
    setModules((prev) => [...prev, newMod]);
  }, []);

  const handleUpdateModule = useCallback((updated: TrainingModule) => {
    setModules((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  }, []);

  const handlePublishModule = useCallback((id: string) => {
    setModules((prev) => prev.map((m) => (m.id === id ? { ...m, status: "PUBLISHED" as const } : m)));
  }, []);

  const handleSelectModule = useCallback((id: string | null) => {
    setActiveModuleId(id);
  }, []);

  return {
    modules,
    activeModuleId,
    setModules,
    setActiveModuleId,
    handleAddModule,
    handleUpdateModule,
    handlePublishModule,
    handleSelectModule
  };
}
