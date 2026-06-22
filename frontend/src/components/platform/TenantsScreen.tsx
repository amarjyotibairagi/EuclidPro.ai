"use client";
import React, { useState } from "react";
import { Search, Plus, Eye, UserMinus, UserCheck, Shield, Users, ArrowRight } from "lucide-react";
import { TenantRecord } from "../../data/platform";
import AdminTable, { TableHeader } from "../admin/AdminTable";
import TenantDetailDrawer from "./TenantDetailDrawer";
import { NavItem } from "../../types/navigation";
import { devAccounts, getCookie, setCookie } from "../../lib/devAuth";

interface TenantsScreenProps {
  isCreate: boolean;
  tenants: TenantRecord[];
  onCreateTenant: (t: Omit<TenantRecord, "id" | "createdAt" | "complianceBaselineStatus" | "status">) => void;
  onSuspendTenant: (id: string) => void;
  onReactivateTenant: (id: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onPageChange: (item: NavItem) => void;
  createPageItem?: NavItem;
  listPageItem?: NavItem;
}

export default function TenantsScreen({
  isCreate,
  tenants,
  onCreateTenant,
  onSuspendTenant,
  onReactivateTenant,
  showToast,
  onPageChange,
  createPageItem,
  listPageItem
}: TenantsScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTenant, setSelectedTenant] = useState<TenantRecord | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [primaryLocale, setPrimaryLocale] = useState("en-US");

  // Platform testing helpers
  const [isPlatformAdmin] = useState(() => getCookie("dev_user_role") === "PLATFORM_ADMIN");

  const priorityOrder = ["demo.admin", "demo.manager", "demo.trainee"];
  const demoEnterpriseAccounts = (devAccounts || [])
    .filter(acc => acc.tenantId === "ten-demo-ent")
    .sort((a, b) => priorityOrder.indexOf(a.loginId) - priorityOrder.indexOf(b.loginId));

  const otherTestingAccounts = (devAccounts || []).filter(
    acc => acc.loginId !== "platform.admin" && acc.tenantId !== "ten-demo-ent"
  );

  const handleSwitchSession = (account: typeof devAccounts[0]) => {
    setCookie("dev_login_id", account.loginId);
    setCookie("dev_user_role", account.role);
    setCookie("dev_display_name", account.displayName);
    setCookie("dev_tenant_id", account.tenantId || "");
    setCookie("dev_user_id", account.userId || "");
    setCookie("dev_workspaces", JSON.stringify(account.workspaces));
    setCookie("dev_default_workspace", account.defaultWorkspace);
    setCookie("dev_default_page", account.defaultPage);
    
    if (account.role === "AUTHOR") {
      window.location.assign("/studio?fresh=1");
      return;
    }
    const hash = `workspace=${account.defaultWorkspace}&page=${account.defaultPage}`;
    window.location.assign(`/workspace#${hash}`);
    window.location.reload();
  };

  const filteredTenants = tenants.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.industry.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !industry.trim() || !adminEmail.trim()) {
      showToast("error", "Please fill in all required fields.");
      return;
    }
    onCreateTenant({ name, industry, adminEmail, primaryLocale });
    setName("");
    setIndustry("");
    setAdminEmail("");
    setPrimaryLocale("en-US");
    if (listPageItem) {
      onPageChange(listPageItem);
    }
  };

  const getStatusBadge = (status: TenantRecord["status"]) => {
    switch (status) {
      case "Active":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-success-bg text-color-success border border-color-success/15">
            Active
          </span>
        );
      case "Onboarding":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-warning-bg text-brand-gold border border-brand-gold/15">
            Onboarding
          </span>
        );
      case "Suspended":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-error-bg text-color-danger border border-color-danger/15">
            Suspended
          </span>
        );
    }
  };

  const headers: TableHeader[] = [
    { key: "id", label: "Tenant ID" },
    { key: "name", label: "Tenant Name" },
    { key: "industry", label: "Industry" },
    { key: "status", label: "Status" },
    { key: "baseline", label: "Baseline Compliance" },
    { key: "actions", label: "Actions" }
  ];

  if (isCreate) {
    return (
      <div className="space-y-6 max-w-xl">
        <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
          <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
            Register New Tenant Workspace
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="tenant-name" className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                Tenant Organization Name *
              </label>
              <input
                id="tenant-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                placeholder="e.g. Apex Engineering Solutions"
              />
            </div>

            <div>
              <label htmlFor="tenant-industry" className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                Industry Classification *
              </label>
              <input
                id="tenant-industry"
                type="text"
                required
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                placeholder="e.g. Renewable Energy, Grid Services"
              />
            </div>

            <div>
              <label htmlFor="tenant-email" className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                Primary Admin Email *
              </label>
              <input
                id="tenant-email"
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                placeholder="e.g. superadmin@apex.local"
              />
            </div>

            <div>
              <label htmlFor="tenant-locale" className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                Default Language & Locale
              </label>
              <select
                id="tenant-locale"
                value={primaryLocale}
                onChange={(e) => setPrimaryLocale(e.target.value)}
                className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
              >
                <option value="en-US">English (United States)</option>
                <option value="en-GB">English (United Kingdom)</option>
                <option value="ar-AE">Arabic (United Arab Emirates)</option>
                <option value="fr-FR">French (France)</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-color-border-subtle">
              <button
                type="button"
                onClick={() => listPageItem && onPageChange(listPageItem)}
                className="px-4 py-2 text-xs font-semibold rounded-radius-md border border-color-border-default text-text-secondary hover:bg-bg-subtle transition-default"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-sm font-bold shadow-sm hover:shadow-gold-glow transition-default"
              >
                Create Workspace
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isPlatformAdmin && (
        <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
          <div className="border-b border-color-border-subtle pb-3">
            <h3 className="font-display font-semibold text-sm text-brand-navy flex items-center gap-2">
              <Shield className="text-brand-gold" size={18} /> Platform Testing Console
            </h3>
            <p className="text-xs text-text-muted mt-1">
              Impersonate or switch sessions to verify the tenant workspace experiences under controlled configurations.
            </p>
          </div>

          {/* Demo Enterprise Testing Cards */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-text-primary uppercase tracking-wide flex items-center gap-1.5">
              <Users size={14} className="text-brand-teal" /> Controlled Demo Enterprise (Platform Testing Tenant)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {demoEnterpriseAccounts.map((account) => (
                <div
                  key={account.loginId}
                  className="bg-bg-subtle/40 border border-brand-gold/15 p-4 rounded-radius-md flex flex-col justify-between hover:border-brand-gold/30 transition-default shadow-sm hover:shadow-md"
                >
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-start">
                      <strong className="text-xs md:text-sm font-semibold text-brand-navy block">
                        {account.displayName}
                      </strong>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[9px] font-bold bg-brand-gold/10 text-brand-gold border border-brand-gold/15">
                        Demo
                      </span>
                    </div>
                    <div className="text-[11px] space-y-0.5 text-text-secondary">
                      <p><span className="text-text-muted">Role:</span> <span className="font-medium">{account.role === "TENANT_ADMIN" ? "Tenant Admin" : account.role === "ASSESSOR_MANAGER" ? "Tenant Manager" : account.role === "LEARNER" ? "Trainee" : account.role}</span></p>
                      <p><span className="text-text-muted">Tenant:</span> <span className="font-medium text-brand-teal">Demo Enterprise</span></p>
                      <p><span className="text-text-muted">Login ID:</span> <span className="font-mono bg-bg-white px-1.5 py-0.5 rounded border border-color-border-subtle text-[10px]">{account.loginId}</span></p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSwitchSession(account)}
                    className="mt-4 w-full py-1.5 px-3 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Switch to Account <ArrowRight size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Other Testing Cards */}
          {otherTestingAccounts.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-color-border-subtle/60">
              <h4 className="text-xs font-bold text-text-muted uppercase tracking-wide">
                Other Live / Mock Tenant Testing Accounts
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {otherTestingAccounts.map((account) => (
                  <div
                    key={account.loginId}
                    className="bg-bg-white border border-color-border-subtle p-3 rounded-radius-md flex flex-col justify-between hover:border-color-border-default transition-default shadow-sm"
                  >
                    <div className="space-y-1">
                      <strong className="text-xs font-semibold text-brand-navy block truncate">
                        {account.displayName}
                      </strong>
                      <div className="text-[10px] space-y-0.5 text-text-muted">
                        <p>Role: <span className="font-semibold text-text-secondary">{account.role === "TENANT_ADMIN" ? "Tenant Admin" : account.role === "ASSESSOR_MANAGER" ? "Reviewer / Manager" : account.role === "LEARNER" ? "Learner" : account.role}</span></p>
                        <p>Tenant ID: <span className="font-mono text-text-secondary">{account.tenantId || "Platform"}</span></p>
                        <p>Login ID: <span className="font-mono text-text-secondary">{account.loginId}</span></p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSwitchSession(account)}
                      className="mt-3 w-full py-1 px-2.5 bg-bg-surface hover:bg-bg-subtle border border-color-border-default text-brand-teal rounded-radius-sm text-[11px] font-semibold transition-default flex items-center justify-center gap-1 cursor-pointer"
                    >
                      Login <ArrowRight size={10} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search tenant workspaces..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {createPageItem && (
          <button
            type="button"
            onClick={() => onPageChange(createPageItem)}
            className="px-3.5 py-2 text-xs font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default font-bold flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus size={14} /> Register Tenant
          </button>
        )}
      </div>

      <AdminTable
        headers={headers}
        data={filteredTenants}
        emptyMessage="No tenant organizations registered yet."
        renderRow={(tenant) => (
          <tr key={tenant.id} className="hover:bg-bg-subtle/40 transition-default">
            <td className="p-4 text-xs font-mono font-bold text-brand-navy">
              {tenant.id}
            </td>
            <td className="p-4">
              <div>
                <span className="font-semibold text-brand-navy block text-xs md:text-sm">
                  {tenant.name}
                </span>
                <span className="text-[10px] text-text-muted block mt-0.5">
                  Admin: {tenant.adminEmail}
                </span>
              </div>
            </td>
            <td className="p-4 text-xs text-text-secondary">
              {tenant.industry}
            </td>
            <td className="p-4">
              {getStatusBadge(tenant.status)}
            </td>
            <td className="p-4">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-semibold border ${
                tenant.complianceBaselineStatus === "Provisioned"
                  ? "bg-color-success-bg text-color-success border-color-success/15"
                  : tenant.complianceBaselineStatus === "Pending"
                  ? "bg-color-warning-bg text-brand-gold border-brand-gold/15 animate-pulse"
                  : "bg-bg-subtle text-text-muted border-color-border-default"
              }`}>
                {tenant.complianceBaselineStatus}
              </span>
            </td>
            <td className="p-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTenant(tenant);
                    setIsDrawerOpen(true);
                  }}
                  className="p-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-teal transition-default"
                  title="View Profile Details"
                >
                  <Eye size={14} />
                </button>
                {tenant.status === "Active" ? (
                  <button
                    type="button"
                    onClick={() => onSuspendTenant(tenant.id)}
                    className="p-1.5 rounded bg-bg-surface hover:bg-color-danger-bg border border-color-border-subtle text-color-danger transition-default"
                    title="Suspend Tenant Operations"
                  >
                    <UserMinus size={14} />
                  </button>
                ) : tenant.status === "Suspended" ? (
                  <button
                    type="button"
                    onClick={() => onReactivateTenant(tenant.id)}
                    className="p-1.5 rounded bg-bg-surface hover:bg-color-success-bg border border-color-border-subtle text-color-success transition-default"
                    title="Reactivate Tenant Operations"
                  >
                    <UserCheck size={14} />
                  </button>
                ) : null}
              </div>
            </td>
          </tr>
        )}
      />

      <TenantDetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedTenant(null);
        }}
        tenant={selectedTenant}
      />
    </div>
  );
}
