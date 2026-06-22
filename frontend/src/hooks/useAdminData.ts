import { useState, useCallback } from "react";
import {
  initialUsers,
  initialTeams,
  initialJobRoles,
  initialSites,
  initialWorkAreas,
  UserRecord,
  Team,
  JobRole,
  Site,
  WorkArea
} from "../data/admin";

export function useAdminData() {
  const [users, setUsers] = useState<UserRecord[]>(initialUsers);
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [jobRoles, setJobRoles] = useState<JobRole[]>(initialJobRoles);
  const [sites, setSites] = useState<Site[]>(initialSites);
  const [workAreas, setWorkAreas] = useState<WorkArea[]>(initialWorkAreas);

  const handleAddUser = useCallback((newUser: UserRecord) => {
    setUsers((prev) => [newUser, ...prev]);
  }, []);

  const handleEditUser = useCallback((updatedUser: UserRecord) => {
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
  }, []);

  const handleDeactivateUser = useCallback((id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: "Deactivated" as const } : u)));
  }, []);

  const handleActivateUser = useCallback((id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: "Active" as const } : u)));
  }, []);

  const handleImportUsers = useCallback((newUsers: UserRecord[]) => {
    setUsers((prev) => {
      const existingIds = new Set(prev.map((u) => u.id.toLowerCase()));
      const filteredNew = newUsers.filter((u) => !existingIds.has(u.id.toLowerCase()));
      return [...filteredNew, ...prev];
    });
  }, []);

  const handleAddTeam = useCallback((team: Team) => {
    setTeams((prev) => [...prev, team]);
  }, []);

  const handleEditTeam = useCallback((team: Team) => {
    setTeams((prev) => prev.map((t) => (t.id === team.id ? team : t)));
  }, []);

  const handleDeleteTeam = useCallback((id: string) => {
    setTeams((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleAddJobRole = useCallback((jobRole: JobRole) => {
    setJobRoles((prev) => [...prev, jobRole]);
  }, []);

  const handleEditJobRole = useCallback((jobRole: JobRole) => {
    setJobRoles((prev) => prev.map((role) => (role.id === jobRole.id ? jobRole : role)));
  }, []);

  const handleDeleteJobRole = useCallback((id: string) => {
    setJobRoles((prev) => prev.filter((role) => role.id !== id));
  }, []);

  const handleAddSite = useCallback((site: Site) => {
    setSites((prev) => [...prev, site]);
  }, []);

  const handleEditSite = useCallback((site: Site) => {
    setSites((prev) => prev.map((existingSite) => (existingSite.id === site.id ? site : existingSite)));
  }, []);

  const handleDeleteSite = useCallback((id: string) => {
    setSites((prev) => prev.filter((site) => site.id !== id));
  }, []);

  const handleAddWorkArea = useCallback((workArea: WorkArea) => {
    setWorkAreas((prev) => [...prev, workArea]);
  }, []);

  const handleEditWorkArea = useCallback((workArea: WorkArea) => {
    setWorkAreas((prev) => prev.map((area) => (area.id === workArea.id ? workArea : area)));
  }, []);

  const handleDeleteWorkArea = useCallback((id: string) => {
    setWorkAreas((prev) => prev.filter((area) => area.id !== id));
  }, []);

  return {
    users,
    teams,
    jobRoles,
    sites,
    workAreas,
    setUsers,
    setTeams,
    setJobRoles,
    setSites,
    setWorkAreas,
    handleAddUser,
    handleEditUser,
    handleDeactivateUser,
    handleActivateUser,
    handleImportUsers,
    handleAddTeam,
    handleEditTeam,
    handleDeleteTeam,
    handleAddJobRole,
    handleEditJobRole,
    handleDeleteJobRole,
    handleAddSite,
    handleEditSite,
    handleDeleteSite,
    handleAddWorkArea,
    handleEditWorkArea,
    handleDeleteWorkArea
  };
}
