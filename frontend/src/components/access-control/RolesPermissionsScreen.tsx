"use client";
import React, { useState } from "react";
import { Shield, Eye, Lock, Save } from "lucide-react";
import {
  RoleDefinition,
  PermissionDefinition,
  RolePermissionMatrix,
  initialRoles,
  initialPermissions,
  initialMatrix
} from "../../data/accessControl";
import AdminTable, { TableHeader } from "../admin/AdminTable";
import RoleDetailDrawer from "./RoleDetailDrawer";

interface RolesPermissionsScreenProps {
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function RolesPermissionsScreen({ showToast }: RolesPermissionsScreenProps) {
  const [roles] = useState<RoleDefinition[]>(initialRoles);
  const [permissions] = useState<PermissionDefinition[]>(initialPermissions);
  const [matrix, setMatrix] = useState<RolePermissionMatrix[]>(initialMatrix);
  const [selectedRole, setSelectedRole] = useState<RoleDefinition | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [localMatrix, setLocalMatrix] = useState<RolePermissionMatrix[]>(initialMatrix);

  const handleTogglePermission = (roleId: string, permId: string) => {
    const role = roles.find((r) => r.id === roleId);
    if (role?.isReadOnly) {
      showToast("warning", `Permissions for ${role.name} are system-protected and cannot be modified.`);
      return;
    }

    setLocalMatrix((prev) =>
      prev.map((m) => {
        if (m.roleId === roleId) {
          const exists = m.permissionIds.includes(permId);
          return {
            ...m,
            permissionIds: exists
              ? m.permissionIds.filter((id) => id !== permId)
              : [...m.permissionIds, permId]
          };
        }
        return m;
      })
    );
  };

  const handleSaveMatrix = (e: React.FormEvent) => {
    e.preventDefault();
    setMatrix(localMatrix);
    showToast("success", "Role permission matrix updated successfully.");
  };

  const handleResetMatrix = () => {
    setLocalMatrix(matrix);
    showToast("info", "Changes discarded.");
  };

  const openRoleDetails = (role: RoleDefinition) => {
    setSelectedRole(role);
    setIsDrawerOpen(true);
  };

  const getRolePermissions = (roleId: string) => {
    return localMatrix.find((m) => m.roleId === roleId)?.permissionIds || [];
  };

  const rolesHeaders: TableHeader[] = [
    { key: "name", label: "Role Name" },
    { key: "scope", label: "Scope Boundary" },
    { key: "users", label: "Assigned Users" },
    { key: "status", label: "Permission Policy" },
    { key: "actions", label: "Actions" }
  ];

  return (
    <div className="space-y-6">
      
      {/* Introduction Card */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm">
        <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5 flex items-center gap-1.5">
          <Shield className="text-brand-teal" size={18} />
          Access Control & Role Policies
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed">
          Configure default access parameters and boundary controls for system roles. Changes applied to the permission matrix take effect for all users matching the role scope. Platform-level admin configurations remain locked to maintain system stability.
        </p>
      </div>

      {/* Roles List */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy">Registered Tenant & System Roles</h4>
        <AdminTable
          headers={rolesHeaders}
          data={roles}
          renderRow={(role) => (
            <tr key={role.id} className="hover:bg-bg-subtle/40 transition-default">
              <td className="p-4 font-semibold text-brand-navy text-xs md:text-sm">
                <div className="flex items-center gap-2">
                  <Shield size={14} className="text-brand-teal" />
                  <span>{role.name}</span>
                </div>
              </td>
              <td className="p-4 text-xs text-text-secondary">{role.scope}</td>
              <td className="p-4 text-xs font-mono font-bold text-brand-navy">
                {role.assignedUsersCount} users
              </td>
              <td className="p-4">
                {role.isReadOnly ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-warning-bg text-brand-gold border border-brand-gold/15">
                    <Lock size={10} /> Locked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-success-bg text-color-success border border-color-success/15">
                    Customizable
                  </span>
                )}
              </td>
              <td className="p-4">
                <button
                  type="button"
                  onClick={() => openRoleDetails(role)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-xs font-bold transition-default"
                >
                  <Eye size={12} /> View Details
                </button>
              </td>
            </tr>
          )}
        />
      </div>

      {/* Matrix Section */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy">Role Permission Matrix</h4>
        <form onSubmit={handleSaveMatrix} className="space-y-4">
          <div className="card-hover bg-bg-white border border-color-border-subtle rounded-radius-md shadow-md overflow-hidden">
            <div className="table-container overflow-x-auto w-full">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-bg-surface border-b border-color-border-default">
                    <th className="p-4 font-semibold text-text-secondary uppercase text-[10px] tracking-wider">
                      Permission Definition
                    </th>
                    <th className="p-4 font-semibold text-text-secondary uppercase text-[10px] tracking-wider w-24">
                      Category
                    </th>
                    {roles.map((r) => (
                      <th
                        key={r.id}
                        className="p-4 font-semibold text-text-secondary uppercase text-[10px] tracking-wider text-center w-28"
                      >
                        {r.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-color-border-subtle">
                  {permissions.map((perm) => (
                    <tr key={perm.id} className="hover:bg-bg-subtle/40 transition-default">
                      <td className="p-4">
                        <div>
                          <span className="font-semibold text-brand-navy block text-xs">
                            {perm.name}
                          </span>
                          <span className="text-[10px] text-text-muted block mt-0.5">
                            {perm.description}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-1.5 py-0.5 text-[9px] uppercase font-bold bg-bg-subtle text-text-muted border border-color-border-subtle rounded">
                          {perm.category}
                        </span>
                      </td>
                      {roles.map((role) => {
                        const isChecked = getRolePermissions(role.id).includes(perm.id);
                        const isDisabled = role.isReadOnly;
                        return (
                          <td key={role.id} className="p-4 text-center">
                            <label className="inline-flex items-center justify-center cursor-pointer p-1">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                disabled={isDisabled}
                                onChange={() => handleTogglePermission(role.id, perm.id)}
                                className="sr-only"
                              />
                              <div
                                className={`w-9 h-5 rounded-radius-full transition-colors relative ${
                                  isChecked
                                    ? isDisabled
                                      ? "bg-brand-teal/40 cursor-not-allowed"
                                      : "bg-brand-teal hover:bg-teal-600"
                                    : "bg-color-border-default hover:bg-text-muted/30"
                                }`}
                              >
                                <div
                                  className={`w-3.5 h-3.5 rounded-radius-full bg-bg-white absolute top-0.75 left-0.75 shadow-sm transition-transform ${
                                    isChecked ? "transform translate-x-4" : ""
                                  }`}
                                />
                              </div>
                            </label>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleResetMatrix}
              className="px-4 py-2 bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-xs font-bold rounded transition-default"
            >
              Reset Changes
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 bg-brand-gold text-brand-navy hover:shadow-gold-glow text-xs font-bold rounded shadow-sm transition-default"
            >
              <Save size={14} />
              Save Matrix Changes
            </button>
          </div>
        </form>
      </div>

      {/* Drawer */}
      <RoleDetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        role={selectedRole}
        rolePermissions={selectedRole ? getRolePermissions(selectedRole.id) : []}
        allPermissions={permissions}
      />

    </div>
  );
}
