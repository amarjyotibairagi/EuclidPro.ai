import React from "react";
import {
  Activity,
  Users,
  Layers,
  BookOpen,
  Calendar,
  Shield,
  Award,
  FileText,
  Bell,
  Settings,
  Folder,
  Cpu,
  Eye,
  Globe,
  User,
  Download,
  HelpCircle,
  Compass
} from "lucide-react";

export interface NavItem {
  id: string;
  label: string;
  module?: string;
  screens?: string[];
  roles?: string[];
  scope?: string;
  status?: string;
  children?: NavItem[];
}

export interface Workspace {
  id: string;
  label: string;
  platform: string;
  roles: string[];
  scope: string;
  items: NavItem[];
}

export interface Toast {
  id: string;
  type: "success" | "warning" | "error" | "info";
  message: string;
}

const ClockIcon = ({ size, className }: { size: number; className?: string }) => {
  return React.createElement(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: className
    },
    React.createElement("circle", { cx: 12, cy: 12, r: 10 }),
    React.createElement("polyline", { points: "12 6 12 12 16 14" })
  );
};

export const getNavIcon = (id: string, size = 20): React.ReactNode => {
  const cn = "transition-default group-hover:text-color-secondary-hover";
  if (id.includes("dashboard")) return React.createElement(Activity, { size, className: cn });
  if (id.includes("courses")) return React.createElement(BookOpen, { size, className: cn });
  if (id.includes("users")) return React.createElement(Users, { size, className: cn });
  if (id.includes("master_data")) return React.createElement(Layers, { size, className: cn });
  if (id.includes("module")) return React.createElement(BookOpen, { size, className: cn });
  if (id.includes("assignments")) return React.createElement(Calendar, { size, className: cn });
  if (id.includes("compliance")) return React.createElement(Shield, { size, className: cn });
  if (id.includes("certificates")) return React.createElement(Award, { size, className: cn });
  if (id.includes("reports")) return React.createElement(FileText, { size, className: cn });
  if (id.includes("audit")) return React.createElement(ClockIcon, { size, className: cn });
  if (id.includes("notifications")) return React.createElement(Bell, { size, className: cn });
  if (id.includes("settings")) return React.createElement(Settings, { size, className: cn });
  if (id.includes("tenants")) return React.createElement(Layers, { size, className: cn });
  if (id.includes("onboarding")) return React.createElement(Compass, { size, className: cn });
  if (id.includes("support")) return React.createElement(HelpCircle, { size, className: cn });
  if (id.includes("repository")) return React.createElement(Folder, { size, className: cn });
  if (id.includes("editor")) return React.createElement(Cpu, { size, className: cn });
  if (id.includes("preview")) return React.createElement(Eye, { size, className: cn });
  if (id.includes("publish")) return React.createElement(Award, { size, className: cn });
  if (id.includes("gateway")) return React.createElement(Globe, { size, className: cn });
  if (id.includes("auth")) return React.createElement(User, { size, className: cn });
  if (id.includes("profile")) return React.createElement(User, { size, className: cn });
  if (id.includes("downloads")) return React.createElement(Download, { size, className: cn });
  if (id.includes("team")) return React.createElement(Users, { size, className: cn });
  if (id.includes("matrix")) return React.createElement(Layers, { size, className: cn });
  if (id.includes("analytics")) return React.createElement(Activity, { size, className: cn });
  if (id.includes("verify")) return React.createElement(Eye, { size, className: cn });
  return React.createElement(FileText, { size, className: cn });
};
