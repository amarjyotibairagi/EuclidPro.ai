"use client";
import React from "react";
import AdminDrawer from "../admin/AdminDrawer";
import { RoleDefinition, PermissionDefinition } from "../../data/accessControl";
import { Shield, Users, Globe, Key } from "lucide-react";

interface RoleDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  role: RoleDefinition | null;
  rolePermissions: string[];
  allPermissions: PermissionDefinition[];
}

export default function RoleDetailDrawer({
  isOpen,
  onClose,
  role,
  rolePermissions,
  allPermissions
}: RoleDetailDrawerProps) {
  if (!role) return null;

  const permissionsForRole = allPermissions.filter((p) =>
    rolePermissions.includes(p.id)
  );

  return (
    <AdminDrawer isOpen={isOpen} onClose={onClose} title="Access Role Profile">
      <div className="space-y-6">
        {/* Header Summary */}
        <div className="bg-bg-surface border border-color-border-subtle p-5 rounded-radius-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-text-muted font-bold font-mono">
              ROLE ID: {role.id}
            </span>
            {role.isReadOnly ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-warning-bg text-brand-gold border border-brand-gold/15">
                System Read-Only
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-success-bg text-color-success border border-color-success/15">
                Customizable
              </span>
            )}
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-brand-navy flex items-center gap-1.5">
              <Shield size={18} className="text-brand-teal" />
              {role.name}
            </h3>
            <p className="text-xs text-text-muted mt-1.5 leading-relaxed">
              {role.description}
            </p>
          </div>
        </div>

        {/* Detailed Fields */}
        <div className="space-y-4">
          <h4 className="text-[11px] font-bold text-brand-navy uppercase tracking-wider border-b border-color-border-subtle pb-1">
            Access Controls
          </h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-bg-surface border border-color-border-subtle p-3 rounded-radius-sm flex items-center gap-2">
              <Globe size={16} className="text-brand-teal" />
              <div>
                <span className="text-[10px] text-text-muted block">Boundary Scope</span>
                <span className="text-xs font-bold text-brand-navy">{role.scope}</span>
              </div>
            </div>
            <div className="bg-bg-surface border border-color-border-subtle p-3 rounded-radius-sm flex items-center gap-2">
              <Users size={16} className="text-brand-teal" />
              <div>
                <span className="text-[10px] text-text-muted block">Assigned Users</span>
                <span className="text-xs font-bold text-brand-navy">{role.assignedUsersCount} users</span>
              </div>
            </div>
          </div>
        </div>

        {/* Permissions Summary */}
        <div className="space-y-3">
          <h4 className="text-[11px] font-bold text-brand-navy uppercase tracking-wider border-b border-color-border-subtle pb-1 flex items-center gap-1.5">
            <Key size={12} className="text-brand-teal" />
            Granted Permissions ({permissionsForRole.length})
          </h4>
          {permissionsForRole.length === 0 ? (
            <p className="text-xs text-text-muted italic">No permissions granted to this role.</p>
          ) : (
            <div className="space-y-2">
              {permissionsForRole.map((perm) => (
                <div
                  key={perm.id}
                  className="p-3 bg-bg-surface border border-color-border-subtle rounded-radius-sm space-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-brand-navy">
                      {perm.name}
                    </span>
                    <span className="text-[9px] uppercase px-1.5 py-0.25 bg-bg-subtle text-text-muted rounded-radius-sm border border-color-border-subtle">
                      {perm.category}
                    </span>
                  </div>
                  <p className="text-[10px] text-text-muted leading-normal">
                    {perm.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminDrawer>
  );
}
