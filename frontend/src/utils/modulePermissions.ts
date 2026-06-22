export function normalizeModuleRole(role?: string | null): string | null {
  if (!role) return null;
  const uppercaseRole = role.toUpperCase();
  if (uppercaseRole === "TENANT_MANAGER") return "ASSESSOR_MANAGER";
  return uppercaseRole;
}

export function canCreateModules(role?: string | null): boolean {
  const norm = normalizeModuleRole(role);
  return norm === "PLATFORM_ADMIN" || norm === "TENANT_ADMIN" || norm === "ASSESSOR_MANAGER" || norm === "AUTHOR";
}

export function canEditModules(role?: string | null): boolean {
  const norm = normalizeModuleRole(role);
  return norm === "PLATFORM_ADMIN" || norm === "TENANT_ADMIN" || norm === "ASSESSOR_MANAGER" || norm === "AUTHOR";
}

export function canPlayModules(role?: string | null): boolean {
  const norm = normalizeModuleRole(role);
  return (
    norm === "PLATFORM_ADMIN" ||
    norm === "TENANT_ADMIN" ||
    norm === "ASSESSOR_MANAGER" ||
    norm === "AUTHOR" ||
    norm === "LEARNER"
  );
}

export function getModulePageAccess(role?: string | null): {
  canCreate: boolean;
  canEdit: boolean;
  canPlay: boolean;
  isTrainee: boolean;
} {
  const norm = normalizeModuleRole(role);
  const isTrainee = norm === "LEARNER";
  return {
    canCreate: canCreateModules(role),
    canEdit: canEditModules(role),
    canPlay: canPlayModules(role),
    isTrainee,
  };
}
