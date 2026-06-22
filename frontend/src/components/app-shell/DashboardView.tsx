"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { EChartsOption } from "echarts";
import {
  Activity,
  TrendingUp,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import {
  kpiCards,
  complianceSegments,
  jobRoleBars,
  heatmapMatrix,
  recentActivityLogs
} from "../../data/dashboard";
import type { ActivityLog, ComplianceSegment, HeatmapRow, JobRoleBar, KpiCardData } from "../../data/dashboard";
import type { UserRecord, Team, JobRole } from "../../data/admin";
import type { Competency, CompetencyMapping, UserComplianceRecord } from "../../data/compliance";
import type { TrainingModule } from "../../data/modules";
import type { AssignedTraining } from "../../data/learner";
import type { ScheduledAssessment } from "../../data/assessments";

interface DashboardViewProps {
  users: UserRecord[];
  teams: Team[];
  jobRoles: JobRole[];
  competencies: Competency[];
  mappings: CompetencyMapping[];
  complianceRecords: UserComplianceRecord[];
  modules: TrainingModule[];
  assignedTraining: AssignedTraining[];
  scheduledAssessments: ScheduledAssessment[];
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

type LiveKpiCardData = KpiCardData & {
  badge: string;
};

interface ComplianceRequirement {
  userId: string;
  teamId: string;
  jobRoleId: string;
  competencyId: string;
  competencyType: Competency["type"];
  status: UserComplianceRecord["status"];
}

interface EChartsReactProps {
  option: EChartsOption;
  style?: React.CSSProperties;
  opts?: {
    renderer?: "canvas" | "svg";
    devicePixelRatio?: number;
  };
  notMerge?: boolean;
  lazyUpdate?: boolean;
}

const ReactECharts = dynamic<EChartsReactProps>(
  () => import("echarts-for-react").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="h-full min-h-[260px] w-full rounded-radius-md bg-bg-surface/70 animate-pulse" />
    )
  }
);

const TARGET_BASELINE = 95;
const heatmapColumns = ["Core", "Safety", "Operational", "Technical", "Training"];

const chartColors = {
  navy: "#0F3057",
  teal: "#458296",
  cyan: "#2A6F80",
  gold: "#E5A93C",
  success: "#2E7D5B",
  danger: "#C0392B",
  muted: "#586D7B",
  subtle: "#ECEFE9",
  border: "#E8ECE6",
  white: "#FFFFFF"
};

const chartColorMap: Record<string, string> = {
  "var(--color-success)": chartColors.success,
  "var(--brand-gold)": chartColors.gold,
  "var(--color-danger)": chartColors.danger,
  "var(--brand-navy)": chartColors.navy,
  "var(--brand-teal)": chartColors.teal
};

const heatmapStatusMap: Record<string, { label: string; detail: string; value: string; score: number; color: string; short: string }> = {
  "bg-color-success": {
    label: "Compliant",
    detail: "Current requirement is verified.",
    value: "100%",
    score: 3,
    color: chartColors.success,
    short: "OK"
  },
  "bg-brand-gold": {
    label: "Lapsing",
    detail: "Renewal window is active.",
    value: "Due soon",
    score: 2,
    color: chartColors.gold,
    short: "Due"
  },
  "bg-color-danger": {
    label: "Lapsed",
    detail: "Action is required before assignment.",
    value: "Expired",
    score: 1,
    color: chartColors.danger,
    short: "Fix"
  },
  "bg-bg-subtle": {
    label: "Unknown",
    detail: "No current evidence has been recorded.",
    value: "No data",
    score: 0,
    color: "#DCE2DC",
    short: "-"
  }
};

const baseTooltip = {
  backgroundColor: "rgba(255,255,255,0.96)",
  borderColor: "rgba(69,130,150,0.18)",
  borderWidth: 1,
  padding: [10, 12],
  textStyle: {
    color: chartColors.navy,
    fontSize: 12,
    fontFamily: "IBM Plex Sans, Arial, sans-serif"
  },
  extraCssText: "box-shadow: 0 12px 28px rgba(15,48,87,0.12); border-radius: 10px;"
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function firstTooltipParam(params: unknown): Record<string, unknown> {
  const candidate = Array.isArray(params) ? params[0] : params;
  return isRecord(candidate) ? candidate : {};
}

function numericValue(value: unknown): number {
  return typeof value === "number" ? value : 0;
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[char];
  });
}

function resolveChartColor(color: string): string {
  return chartColorMap[color] ?? color;
}

function formatNumber(value: number): string {
  return value.toLocaleString("en-US");
}

function formatPercent(value: number): string {
  if (!Number.isFinite(value)) {
    return "0%";
  }
  const rounded = Math.round(value * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}%`;
}

function getPercent(numerator: number, denominator: number): number {
  return denominator > 0 ? (numerator / denominator) * 100 : 0;
}

function buildComplianceRequirements(
  activeUsers: UserRecord[],
  mappings: CompetencyMapping[],
  competencies: Competency[],
  complianceRecords: UserComplianceRecord[]
): ComplianceRequirement[] {
  const competencyById = new Map(competencies.map((competency) => [competency.id, competency]));
  const recordByUserCompetency = new Map(
    complianceRecords.map((record) => [`${record.userId}:${record.competencyId}`, record])
  );

  return activeUsers.flatMap((user) => {
    const requiredCompetencyIds = new Set<string>();

    mappings.forEach((mapping) => {
      const matchesUser =
        (mapping.targetType === "jobRole" && mapping.targetId === user.jobRoleId) ||
        (mapping.targetType === "team" && mapping.targetId === user.teamId) ||
        (mapping.targetType === "site" && mapping.targetId === user.siteId);

      if (matchesUser) {
        mapping.competencyIds.forEach((id) => requiredCompetencyIds.add(id));
      }
    });

    if (requiredCompetencyIds.size === 0) {
      complianceRecords
        .filter((record) => record.userId === user.id)
        .forEach((record) => requiredCompetencyIds.add(record.competencyId));
    }

    return Array.from(requiredCompetencyIds).flatMap((competencyId) => {
      const competency = competencyById.get(competencyId);
      if (!competency) {
        return [];
      }
      const record = recordByUserCompetency.get(`${user.id}:${competencyId}`);
      return {
        userId: user.id,
        teamId: user.teamId,
        jobRoleId: user.jobRoleId,
        competencyId,
        competencyType: competency.type,
        status: record?.status ?? "UNKNOWN"
      };
    });
  });
}

function getCoverageStatusClass(requirements: ComplianceRequirement[]): string {
  if (requirements.length === 0) {
    return "bg-bg-subtle";
  }

  const compliant = requirements.filter((record) => record.status === "COMPLIANT").length;
  const lapsing = requirements.filter((record) => record.status === "LAPSING").length;
  const currentOrManaged = compliant + lapsing;
  const coverage = getPercent(compliant, requirements.length);
  const managedCoverage = getPercent(currentOrManaged, requirements.length);

  if (coverage >= 90) {
    return "bg-color-success";
  }
  if (managedCoverage >= 75) {
    return "bg-brand-gold";
  }
  return "bg-color-danger";
}

function getAssignmentStatusClass(assignments: AssignedTraining[]): string {
  if (assignments.length === 0) {
    return "bg-bg-subtle";
  }

  const completed = assignments.filter((assignment) => assignment.status === "Completed").length;
  const active = assignments.filter((assignment) => assignment.status !== "Not Started").length;
  const completion = getPercent(completed, assignments.length);
  const engagement = getPercent(active, assignments.length);

  if (completion >= 90) {
    return "bg-color-success";
  }
  if (engagement >= 75) {
    return "bg-brand-gold";
  }
  return "bg-color-danger";
}

function formatRelativeDate(dateValue?: string): string {
  if (!dateValue) {
    return "Recently";
  }

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffDays <= 0) {
    return "Today";
  }
  if (diffDays === 1) {
    return "Yesterday";
  }
  if (diffDays < 14) {
    return `${diffDays} days ago`;
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function sortDateDesc(left?: string, right?: string): number {
  return new Date(right ?? 0).getTime() - new Date(left ?? 0).getTime();
}

const complianceChartOption: EChartsOption = {
    backgroundColor: "transparent",
    color: complianceSegments.map((segment) => resolveChartColor(segment.color)),
    tooltip: {
      ...baseTooltip,
      trigger: "item",
      formatter: (params: unknown) => {
        const item = firstTooltipParam(params);
        const name = stringValue(item.name);
        const value = numericValue(item.value);
        const percent = numericValue(item.percent);

        return `
          <strong>${escapeHtml(name)}</strong><br/>
          ${formatNumber(value)} records<br/>
          ${percent.toFixed(1)}% of total
        `;
      }
    },
    legend: {
      bottom: 0,
      left: "center",
      icon: "circle",
      itemWidth: 9,
      itemHeight: 9,
      itemGap: 14,
      textStyle: {
        color: chartColors.muted,
        fontSize: 11
      }
    },
    graphic: [
      {
        type: "text",
        left: "center",
        top: "38%",
        style: {
          text: "94.2%",
          fill: chartColors.navy,
          fontSize: 30,
          fontWeight: 800,
          fontFamily: "Sora, IBM Plex Sans, Arial, sans-serif",
          align: "center"
        }
      },
      {
        type: "text",
        left: "center",
        top: "52%",
        style: {
          text: "Coverage",
          fill: chartColors.muted,
          fontSize: 11,
          fontWeight: 600,
          align: "center"
        }
      }
    ],
    series: [
      {
        name: "Compliance",
        type: "pie",
        radius: ["56%", "78%"],
        center: ["50%", "43%"],
        minAngle: 6,
        padAngle: 3,
        avoidLabelOverlap: true,
        itemStyle: {
          borderColor: chartColors.white,
          borderWidth: 4,
          borderRadius: 8
        },
        emphasis: {
          scale: true,
          scaleSize: 6,
          itemStyle: {
            shadowBlur: 18,
            shadowColor: "rgba(69,130,150,0.28)"
          }
        },
        label: {
          show: true,
          formatter: "{d}%",
          color: chartColors.navy,
          fontSize: 11,
          fontWeight: 700
        },
        labelLine: {
          smooth: true,
          length: 10,
          length2: 8,
          lineStyle: {
            color: "rgba(88,109,123,0.45)"
          }
        },
        data: complianceSegments.map((segment) => ({
          name: segment.name,
          value: segment.count,
          itemStyle: {
            color: resolveChartColor(segment.color)
          }
        }))
      }
    ]
};

const roleChartOption: EChartsOption = {
    backgroundColor: "transparent",
    tooltip: {
      ...baseTooltip,
      trigger: "item",
      formatter: (params: unknown) => {
        const item = firstTooltipParam(params);
        const role = stringValue(item.name);
        const value = numericValue(item.value);
        const delta = value - TARGET_BASELINE;

        return `
          <strong>${escapeHtml(role)}</strong><br/>
          Compliance: ${value}%<br/>
          Target: ${TARGET_BASELINE}%<br/>
          Delta: ${delta >= 0 ? "+" : ""}${delta}%
        `;
      }
    },
    grid: {
      left: 130,
      right: 28,
      top: 18,
      bottom: 32
    },
    xAxis: {
      type: "value",
      max: 100,
      axisLabel: {
        color: chartColors.muted,
        formatter: "{value}%"
      },
      axisLine: {
        lineStyle: {
          color: chartColors.border
        }
      },
      splitLine: {
        lineStyle: {
          color: "rgba(220,226,220,0.65)"
        }
      }
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: jobRoleBars.map((item) => item.role),
      axisTick: {
        show: false
      },
      axisLine: {
        show: false
      },
      axisLabel: {
        color: chartColors.navy,
        fontWeight: 700
      }
    },
    series: [
      {
        name: "Compliance",
        type: "bar",
        barWidth: 18,
        showBackground: true,
        backgroundStyle: {
          color: "rgba(236,239,233,0.78)",
          borderRadius: [0, 9, 9, 0]
        },
        itemStyle: {
          borderRadius: [0, 9, 9, 0]
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 16,
            shadowColor: "rgba(69,130,150,0.28)"
          }
        },
        label: {
          show: true,
          position: "right",
          formatter: "{c}%",
          color: chartColors.teal,
          fontWeight: 700
        },
        markLine: {
          silent: true,
          symbol: "none",
          lineStyle: {
            color: "rgba(15,48,87,0.34)",
            type: "dashed",
            width: 1.4
          },
          label: {
            color: chartColors.navy,
            fontSize: 10,
            formatter: "Target"
          },
          data: [{ xAxis: TARGET_BASELINE }]
        },
        data: jobRoleBars.map((item) => ({
          name: item.role,
          value: item.val,
          itemStyle: {
            color: resolveChartColor(item.color)
          }
        }))
      }
    ]
};

const heatmapChartData = heatmapMatrix.flatMap((row, rowIndex) =>
  row.cells.map((cell, columnIndex) => {
    const status = heatmapStatusMap[cell] ?? heatmapStatusMap["bg-bg-subtle"];
    return [
      columnIndex,
      rowIndex,
      status.score,
      status.label,
      status.value,
      status.detail,
      status.short
    ];
  })
);

const heatmapChartOption: EChartsOption = {
      backgroundColor: "transparent",
      tooltip: {
        ...baseTooltip,
        trigger: "item",
        formatter: (params: unknown) => {
          const item = firstTooltipParam(params);
          const value = Array.isArray(item.value) ? item.value : [];
          const columnIndex = numericValue(value[0]);
          const rowIndex = numericValue(value[1]);
          const status = stringValue(value[3]);
          const statusValue = stringValue(value[4]);
          const detail = stringValue(value[5]);
          const team = heatmapMatrix[rowIndex]?.team ?? "Team";
          const capability = heatmapColumns[columnIndex] ?? "Capability";

          return `
            <strong>${escapeHtml(team)}</strong><br/>
            ${escapeHtml(capability)}: ${escapeHtml(status)}<br/>
            ${escapeHtml(statusValue)}<br/>
            <span style="color:${chartColors.muted}">${escapeHtml(detail)}</span>
          `;
        }
      },
      grid: {
        left: 126,
        right: 18,
        top: 34,
        bottom: 18
      },
      xAxis: {
        type: "category",
        position: "top",
        data: heatmapColumns,
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: {
          color: chartColors.teal,
          fontWeight: 700,
          fontSize: 11
        }
      },
      yAxis: {
        type: "category",
        inverse: true,
        data: heatmapMatrix.map((row) => row.team),
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: {
          color: chartColors.navy,
          fontWeight: 700,
          fontSize: 11
        }
      },
      visualMap: {
        show: false,
        min: 0,
        max: 3,
        pieces: [
          { value: 3, color: chartColors.success },
          { value: 2, color: chartColors.gold },
          { value: 1, color: chartColors.danger },
          { value: 0, color: "#DCE2DC" }
        ]
      },
      series: [
        {
          name: "Matrix",
          type: "heatmap",
          data: heatmapChartData,
          label: {
            show: true,
            color: chartColors.white,
            fontSize: 10,
            fontWeight: 800,
            formatter: (params: unknown) => {
              const item = firstTooltipParam(params);
              const value = Array.isArray(item.value) ? item.value : [];
              return stringValue(value[6]);
            }
          },
          itemStyle: {
            borderColor: chartColors.white,
            borderWidth: 4,
            borderRadius: 7
          },
          emphasis: {
            itemStyle: {
              borderColor: chartColors.teal,
              borderWidth: 2,
              shadowBlur: 14,
              shadowColor: "rgba(69,130,150,0.32)"
            }
          }
        }
      ]
};

export default function DashboardView({
  users,
  teams,
  jobRoles,
  competencies,
  mappings,
  complianceRecords,
  modules,
  assignedTraining,
  scheduledAssessments,
  showToast
}: DashboardViewProps) {
  const [theme, setTheme] = React.useState("light");

  React.useEffect(() => {
    const checkTheme = () => {
      const isDark = document.querySelector(".workspace-dark") !== null;
      setTheme(isDark ? "dark" : "light");
    };
    checkTheme();

    const observer = new MutationObserver(checkTheme);
    observer.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class"] });

    window.addEventListener("click", checkTheme);
    window.addEventListener("focus", checkTheme);

    return () => {
      observer.disconnect();
      window.removeEventListener("click", checkTheme);
      window.removeEventListener("focus", checkTheme);
    };
  }, []);

  const isDark = theme === "dark";

  const activeColors = React.useMemo(() => {
    if (isDark) {
      return {
        navy: "#f5fbff",
        teal: "#9beaf8",
        cyan: "#9beaf8",
        gold: "#f9e49b",
        success: "#2E7D5B",
        danger: "#C0392B",
        muted: "#a9d7df",
        subtle: "#07111d",
        border: "rgba(155, 234, 248, 0.18)",
        white: "#0c1d30"
      };
    }
    return chartColors;
  }, [isDark]);

  const activeTooltip = React.useMemo(() => {
    return {
      backgroundColor: isDark ? "rgba(7, 17, 29, 0.96)" : "rgba(255,255,255,0.96)",
      borderColor: isDark ? "rgba(155, 234, 248, 0.32)" : "rgba(69,130,150,0.18)",
      borderWidth: 1,
      padding: [10, 12],
      textStyle: {
        color: isDark ? "#f5fbff" : chartColors.navy,
        fontSize: 12,
        fontFamily: "IBM Plex Sans, Arial, sans-serif"
      },
      extraCssText: isDark
        ? "box-shadow: 0 12px 30px rgba(0,0,0,0.5); border-radius: 10px;"
        : "box-shadow: 0 12px 28px rgba(15,48,87,0.12); border-radius: 10px;"
    };
  }, [isDark]);

  const activeUsers = React.useMemo(
    () => users.filter((user) => user.status === "Active"),
    [users]
  );

  const activeUserIds = React.useMemo(
    () => new Set(activeUsers.map((user) => user.id)),
    [activeUsers]
  );

  const complianceRequirements = React.useMemo(
    () => buildComplianceRequirements(activeUsers, mappings, competencies, complianceRecords),
    [activeUsers, mappings, competencies, complianceRecords]
  );

  const complianceTotals = React.useMemo(() => {
    const totals = {
      compliant: 0,
      lapsing: 0,
      lapsed: 0,
      unknown: 0,
      total: complianceRequirements.length
    };

    complianceRequirements.forEach((requirement) => {
      if (requirement.status === "COMPLIANT") totals.compliant += 1;
      if (requirement.status === "LAPSING") totals.lapsing += 1;
      if (requirement.status === "LAPSED") totals.lapsed += 1;
      if (requirement.status === "UNKNOWN") totals.unknown += 1;
    });

    return totals;
  }, [complianceRequirements]);

  const complianceCoverage = React.useMemo(
    () => getPercent(complianceTotals.compliant, complianceTotals.total),
    [complianceTotals]
  );

  const liveComplianceSegments = React.useMemo<ComplianceSegment[]>(() => {
    const segments: ComplianceSegment[] = [
      {
        name: "Compliant",
        value: getPercent(complianceTotals.compliant, complianceTotals.total),
        count: complianceTotals.compliant,
        color: "var(--color-success)"
      },
      {
        name: "Lapsing",
        value: getPercent(complianceTotals.lapsing, complianceTotals.total),
        count: complianceTotals.lapsing,
        color: "var(--brand-gold)"
      },
      {
        name: "Lapsed",
        value: getPercent(complianceTotals.lapsed, complianceTotals.total),
        count: complianceTotals.lapsed,
        color: "var(--color-danger)"
      }
    ];

    if (complianceTotals.unknown > 0) {
      segments.push({
        name: "Unknown",
        value: getPercent(complianceTotals.unknown, complianceTotals.total),
        count: complianceTotals.unknown,
        color: isDark ? "rgba(255,255,255,0.12)" : "#DCE2DC"
      });
    }

    return complianceTotals.total > 0 ? segments : complianceSegments;
  }, [complianceTotals, isDark]);

  const liveJobRoleBars = React.useMemo<JobRoleBar[]>(() => {
    const roleBars = jobRoles.map((role, index) => {
      const roleRequirements = complianceRequirements.filter((requirement) => requirement.jobRoleId === role.id);
      const compliant = roleRequirements.filter((requirement) => requirement.status === "COMPLIANT").length;
      const coverage = Math.round(getPercent(compliant, roleRequirements.length));
      const fallbackColors = ["var(--brand-navy)", "var(--brand-teal)", "var(--color-success)", "var(--brand-gold)"];

      return {
        role: role.title,
        val: coverage,
        color:
          coverage >= TARGET_BASELINE
            ? "var(--color-success)"
            : coverage >= 80
            ? fallbackColors[index % fallbackColors.length]
            : coverage >= 60
            ? "var(--brand-gold)"
            : "var(--color-danger)"
      };
    });

    return roleBars.length > 0 ? roleBars : jobRoleBars;
  }, [jobRoles, complianceRequirements]);

  const liveHeatmapMatrix = React.useMemo<HeatmapRow[]>(() => {
    if (teams.length === 0) {
      return heatmapMatrix;
    }

    return teams.slice(0, 4).map((team) => {
      const teamUsers = activeUsers.filter((user) => user.teamId === team.id);
      const teamUserIds = new Set(teamUsers.map((user) => user.id));

      const cells = heatmapColumns.map((column) => {
        if (column === "Training") {
          return getAssignmentStatusClass(
            assignedTraining.filter((assignment) => teamUserIds.has(assignment.learnerId))
          );
        }

        return getCoverageStatusClass(
          complianceRequirements.filter(
            (requirement) =>
              teamUserIds.has(requirement.userId) && requirement.competencyType === column
          )
        );
      });

      return {
        team: team.name,
        cells
      };
    });
  }, [activeUsers, assignedTraining, complianceRequirements, teams]);

  const liveHeatmapChartData = React.useMemo(
    () =>
      liveHeatmapMatrix.flatMap((row, rowIndex) =>
        row.cells.map((cell, columnIndex) => {
          const status = heatmapStatusMap[cell] ?? heatmapStatusMap["bg-bg-subtle"];
          return [
            columnIndex,
            rowIndex,
            status.score,
            status.label,
            status.value,
            status.detail,
            status.short
          ];
        })
      ),
    [liveHeatmapMatrix]
  );

  const liveKpiCards = React.useMemo<LiveKpiCardData[]>(() => {
    const activeLearners = activeUsers.filter((user) => user.role === "LEARNER").length;
    const pendingUsers = users.filter((user) => user.status === "Pending").length;
    const scopedAssessments = scheduledAssessments.filter((assessment) => activeUserIds.has(assessment.learnerId));
    const pendingAssessments = scopedAssessments.filter((assessment) => assessment.status !== "Completed").length;
    const overdueAssessments = scopedAssessments.filter((assessment) => assessment.status === "Overdue").length;
    const publishedModules = modules.filter((module) => module.status === "PUBLISHED").length;
    const draftModules = modules.filter((module) => module.status === "DRAFT").length;
    const completedAssignments = assignedTraining.filter((assignment) => assignment.status === "Completed").length;

    const cards: LiveKpiCardData[] = [
      {
        label: "Compliance Coverage",
        value: formatPercent(complianceCoverage),
        desc:
          complianceTotals.total > 0
            ? `${formatNumber(complianceTotals.compliant)} of ${formatNumber(complianceTotals.total)} requirements current`
            : "No mapped requirements yet",
        status: complianceCoverage >= TARGET_BASELINE ? "success" : complianceCoverage >= 80 ? "info" : "warning",
        trend: complianceCoverage >= TARGET_BASELINE ? "up" : "down",
        badge: complianceCoverage >= TARGET_BASELINE ? "On Target" : "Review"
      },
      {
        label: "Active Learners",
        value: formatNumber(activeLearners),
        desc: `${formatNumber(activeUsers.length)} active users, ${formatNumber(pendingUsers)} pending profiles`,
        status: "info",
        trend: "up",
        badge: "Live"
      },
      {
        label: "Pending Assessments",
        value: formatNumber(pendingAssessments),
        desc: `${formatNumber(overdueAssessments)} overdue, ${formatNumber(scopedAssessments.length)} scheduled total`,
        status: pendingAssessments > 0 ? "warning" : "success",
        trend: pendingAssessments > 0 ? "down" : "up",
        badge: pendingAssessments > 0 ? "Attention" : "Clear"
      },
      {
        label: "Modules Published",
        value: formatNumber(publishedModules),
        desc: `${formatNumber(draftModules)} draft, ${formatNumber(completedAssignments)} completed assignments`,
        status: "info",
        trend: "up",
        badge: "Courses"
      }
    ];

    return cards.length > 0 ? cards : kpiCards.map((card) => ({ ...card, badge: "Static" }));
  }, [
    activeUserIds,
    activeUsers,
    assignedTraining,
    complianceCoverage,
    complianceTotals,
    modules,
    scheduledAssessments,
    users
  ]);

  const liveActivityLogs = React.useMemo<ActivityLog[]>(() => {
    const trainingLogs: ActivityLog[] = assignedTraining
      .slice()
      .sort((left, right) => sortDateDesc(left.assignedAt ?? left.dueDate, right.assignedAt ?? right.dueDate))
      .slice(0, 3)
      .map((assignment) => ({
        time: formatRelativeDate(assignment.assignedAt ?? assignment.dueDate),
        event:
          assignment.status === "Completed"
            ? `${assignment.moduleTitle} completed`
            : `${assignment.moduleTitle} assigned to learner ${assignment.learnerId}`,
        badge: assignment.status === "Completed" ? "Done" : "Training",
        type: assignment.status === "Completed" ? "success" : "info"
      }));

    const assessmentLogs: ActivityLog[] = scheduledAssessments
      .slice()
      .sort((left, right) => sortDateDesc(left.completedDate ?? left.scheduledDate, right.completedDate ?? right.scheduledDate))
      .slice(0, 3)
      .map((assessment) => ({
        time: formatRelativeDate(assessment.completedDate ?? assessment.scheduledDate),
        event: `Assessment ${assessment.id} is ${assessment.status.toLowerCase()} for learner ${assessment.learnerId}`,
        badge: assessment.status === "Overdue" ? "Overdue" : "Review",
        type: assessment.status === "Completed" ? "success" : assessment.status === "Overdue" ? "warning" : "info"
      }));

    const moduleLogs: ActivityLog[] = modules
      .slice()
      .sort((left, right) => sortDateDesc(left.lastUpdated, right.lastUpdated))
      .slice(0, 2)
      .map((module) => ({
        time: formatRelativeDate(module.lastUpdated),
        event: `${module.title} updated as ${module.status.toLowerCase()}`,
        badge: module.status === "PUBLISHED" ? "Published" : "Draft",
        type: module.status === "PUBLISHED" ? "success" : "info"
      }));

    const logs = [...trainingLogs, ...assessmentLogs, ...moduleLogs].slice(0, 4);
    return logs.length > 0 ? logs : recentActivityLogs;
  }, [assignedTraining, modules, scheduledAssessments]);

  const totalComplianceRecords = liveComplianceSegments.reduce((sum, segment) => sum + segment.count, 0);

  const activeComplianceChartOption = React.useMemo<EChartsOption>(() => {
    const origSeries = (complianceChartOption.series as unknown as Record<string, unknown>[])?.[0] || {};
    return {
      ...complianceChartOption,
      color: liveComplianceSegments.map((segment) => {
        if (segment.color === "var(--color-success)") return activeColors.success;
        if (segment.color === "var(--brand-gold)") return activeColors.gold;
        if (segment.color === "var(--color-danger)") return activeColors.danger;
        return segment.color;
      }),
      tooltip: {
        ...complianceChartOption.tooltip,
        ...activeTooltip,
      },
      legend: {
        ...complianceChartOption.legend,
        textStyle: {
          color: activeColors.muted,
          fontSize: 11
        }
      },
      graphic: [
        {
          type: "text",
            left: "center",
            top: "38%",
            style: {
            text: formatPercent(complianceCoverage),
            fill: activeColors.navy,
            fontSize: 30,
            fontWeight: 800,
            fontFamily: "Sora, IBM Plex Sans, Arial, sans-serif",
            align: "center"
          }
        },
        {
          type: "text",
          left: "center",
          top: "52%",
          style: {
            text: "Coverage",
            fill: activeColors.muted,
            fontSize: 11,
            fontWeight: 600,
            align: "center"
          }
        }
      ],
      series: [
        {
          ...origSeries,
          itemStyle: {
            borderColor: activeColors.white,
            borderWidth: 4,
            borderRadius: 8
          },
          label: {
            ...(origSeries.label as Record<string, unknown> || {}),
            color: activeColors.navy,
          },
          data: liveComplianceSegments.map((segment) => ({
            name: segment.name,
            value: segment.count,
            itemStyle: {
              color: segment.color === "var(--color-success)" ? activeColors.success :
                     segment.color === "var(--brand-gold)" ? activeColors.gold :
                     segment.color === "var(--color-danger)" ? activeColors.danger : segment.color
            }
          }))
        }
      ]
    };
  }, [activeColors, activeTooltip, complianceCoverage, liveComplianceSegments]);

  const activeRoleChartOption = React.useMemo<EChartsOption>(() => {
    const origSeries = (roleChartOption.series as unknown as Record<string, unknown>[])?.[0] || {};
    const origXAxis = (roleChartOption.xAxis as unknown as Record<string, unknown>) || {};
    const origYAxis = (roleChartOption.yAxis as unknown as Record<string, unknown>) || {};
    return {
      ...roleChartOption,
      tooltip: {
        ...roleChartOption.tooltip,
        ...activeTooltip,
      },
      xAxis: {
        ...origXAxis,
        axisLabel: {
          ...(origXAxis.axisLabel as Record<string, unknown> || {}),
          color: activeColors.muted,
          formatter: "{value}%"
        },
        axisLine: {
          ...(origXAxis.axisLine as Record<string, unknown> || {}),
          lineStyle: {
            color: activeColors.border
          }
        },
        splitLine: {
          ...(origXAxis.splitLine as Record<string, unknown> || {}),
          lineStyle: {
            color: isDark ? "rgba(155, 234, 248, 0.08)" : "rgba(220,226,220,0.65)"
          }
        }
      },
      yAxis: {
        ...origYAxis,
        data: liveJobRoleBars.map((item) => item.role),
        axisLabel: {
          ...(origYAxis.axisLabel as Record<string, unknown> || {}),
          color: activeColors.navy,
          fontWeight: 700
        }
      },
      series: [
        {
          ...origSeries,
          backgroundStyle: {
            color: isDark ? "rgba(255, 255, 255, 0.04)" : "rgba(236,239,233,0.78)",
            borderRadius: [0, 9, 9, 0]
          },
          label: {
            ...(origSeries.label as Record<string, unknown> || {}),
            color: activeColors.teal,
          },
          markLine: {
            ...(origSeries.markLine as Record<string, unknown> || {}),
            lineStyle: {
              color: isDark ? "rgba(155, 234, 248, 0.35)" : "rgba(15,48,87,0.34)",
              type: "dashed",
              width: 1.4
            },
            label: {
              ...((origSeries.markLine as Record<string, unknown> || {}).label as Record<string, unknown> || {}),
              color: activeColors.navy,
              fontSize: 10,
              formatter: "Target"
            }
          },
          data: liveJobRoleBars.map((item) => ({
            name: item.role,
            value: item.val,
            itemStyle: {
              color: item.color === "var(--color-success)" ? activeColors.success :
                     item.color === "var(--brand-gold)" ? activeColors.gold :
                     item.color === "var(--color-danger)" ? activeColors.danger :
                     item.color === "var(--brand-navy)" ? activeColors.navy :
                     item.color === "var(--brand-teal)" ? activeColors.teal : item.color
            }
          }))
        }
      ]
    };
  }, [isDark, activeColors, activeTooltip, liveJobRoleBars]);

  const activeHeatmapChartOption = React.useMemo<EChartsOption>(() => {
    const origSeries = (heatmapChartOption.series as unknown as Record<string, unknown>[])?.[0] || {};
    const origXAxis = (heatmapChartOption.xAxis as unknown as Record<string, unknown>) || {};
    const origYAxis = (heatmapChartOption.yAxis as unknown as Record<string, unknown>) || {};
    const origVisualMap = (heatmapChartOption.visualMap as unknown as Record<string, unknown>) || {};
    return {
      ...heatmapChartOption,
      tooltip: {
        ...heatmapChartOption.tooltip,
        ...activeTooltip,
        formatter: (params: unknown) => {
          const item = firstTooltipParam(params);
          const value = Array.isArray(item.value) ? item.value : [];
          const columnIndex = numericValue(value[0]);
          const rowIndex = numericValue(value[1]);
          const status = stringValue(value[3]);
          const statusValue = stringValue(value[4]);
          const detail = stringValue(value[5]);
          const team = liveHeatmapMatrix[rowIndex]?.team ?? "Team";
          const capability = heatmapColumns[columnIndex] ?? "Capability";

          return `
            <strong>${escapeHtml(team)}</strong><br/>
            ${escapeHtml(capability)}: ${escapeHtml(status)}<br/>
            ${escapeHtml(statusValue)}<br/>
            <span style="color:${activeColors.muted}">${escapeHtml(detail)}</span>
          `;
        }
      },
      xAxis: {
        ...origXAxis,
        data: heatmapColumns,
        axisLabel: {
          ...(origXAxis.axisLabel as Record<string, unknown> || {}),
          color: activeColors.teal,
          fontWeight: 700,
          fontSize: 11
        }
      },
      yAxis: {
        ...origYAxis,
        data: liveHeatmapMatrix.map((row) => row.team),
        axisLabel: {
          ...(origYAxis.axisLabel as Record<string, unknown> || {}),
          color: activeColors.navy,
          fontWeight: 700,
          fontSize: 11
        }
      },
      visualMap: {
        ...origVisualMap,
        pieces: [
          { value: 3, color: activeColors.success },
          { value: 2, color: activeColors.gold },
          { value: 1, color: activeColors.danger },
          { value: 0, color: isDark ? "rgba(255,255,255,0.06)" : "#DCE2DC" }
        ]
      },
      series: [
        {
          ...origSeries,
          label: {
            ...(origSeries.label as Record<string, unknown> || {}),
            color: activeColors.white
          },
          itemStyle: {
            borderColor: isDark ? "#07111d" : chartColors.white,
            borderWidth: 4,
            borderRadius: 7
          },
          data: liveHeatmapChartData.map((item) => {
            return [
              item[0],
              item[1],
              item[2],
              item[3],
              item[4],
              item[5],
              item[6]
            ];
          })
        }
      ]
    };
  }, [isDark, activeColors, activeTooltip, liveHeatmapChartData, liveHeatmapMatrix]);

  return (
    <div className="grid gap-6">
      {/* Welcome Card */}
      <div className="card-hover bg-bg-white rounded-radius-md border border-color-border-subtle p-6 shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/10 rounded-full blur-2xl" />
        <div className="space-y-2 relative z-10">
          <span className="text-xs font-semibold text-brand-teal uppercase tracking-widest">
            Admin Hub
          </span>
          <h2 className="font-display font-bold text-xl md:text-2xl text-brand-navy">
            Welcome to EuclidPro Workspace
          </h2>
          <p className="text-sm text-text-muted max-w-xl">
            Monitor training compliance, manage workforce competency baselines, and verify qualifications across your organization.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle w-full md:w-auto">
          <Activity className="text-brand-gold shrink-0" size={32} />
          <div>
            <p className="text-xs text-text-muted uppercase font-semibold">Active Cohort</p>
            <p className="text-sm font-bold text-brand-navy">Q2 Compliance Drive</p>
          </div>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {liveKpiCards.map((kpi, idx) => (
          <div
            key={idx}
            className="card-hover bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-secondary uppercase">
                {kpi.label}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-radius-full ${
                  kpi.status === "success"
                    ? "bg-color-success-bg text-color-success"
                    : kpi.status === "warning"
                    ? "bg-color-warning-bg text-brand-gold font-bold"
                    : "bg-color-info-bg text-brand-navy"
                }`}
              >
                {kpi.badge}
              </span>
            </div>
            <div className="mt-2">
              <span className="font-display font-bold text-3xl text-brand-navy">
                {kpi.value}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-text-muted mt-1">
              <TrendingUp size={14} className={kpi.trend === "up" ? "text-color-success" : "text-brand-teal"} />
              <span>{kpi.desc}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md lg:col-span-1">
          <div>
            <h3 className="font-display font-semibold text-base text-brand-navy mb-1">
              Workforce Compliance Breakdown
            </h3>
            <p className="text-xs text-text-muted">{totalComplianceRecords.toLocaleString()} active learner records</p>
          </div>
          <div className="mt-4 h-[320px]">
            <ReactECharts
              option={activeComplianceChartOption}
              style={{ height: "100%", width: "100%" }}
              opts={{ renderer: "canvas" }}
              notMerge
              lazyUpdate
            />
          </div>
        </div>

        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md lg:col-span-2">
          <div>
            <h3 className="font-display font-semibold text-base text-brand-navy mb-1">
              Compliance Index by Job Role
            </h3>
            <p className="text-xs text-text-muted">Percentage of certified personnel by role</p>
          </div>
          <div className="mt-4 h-[320px]">
            <ReactECharts
              option={activeRoleChartOption}
              style={{ height: "100%", width: "100%" }}
              opts={{ renderer: "canvas" }}
              notMerge
              lazyUpdate
            />
          </div>
          <div className="border-t border-color-border-subtle pt-4 mt-2 flex justify-between text-[11px] text-text-muted">
            <span>Refreshed: Live tenant state</span>
            <span className="font-semibold text-brand-teal">Target Baseline: {TARGET_BASELINE}%</span>
          </div>
        </div>
      </div>

      {/* Heatmap Preview & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md">
          <div>
            <h3 className="font-display font-semibold text-base text-brand-navy mb-1">
              Competency Matrix Heatmap
            </h3>
            <p className="text-xs text-text-muted">Live team coverage across competency groups and assigned training</p>
          </div>
          <div className="mt-4 h-[300px]">
            <ReactECharts
              option={activeHeatmapChartOption}
              style={{ height: "100%", width: "100%" }}
              opts={{ renderer: "canvas" }}
              notMerge
              lazyUpdate
            />
          </div>

          <div className="flex items-center gap-4 text-[10px] text-text-muted mt-3 flex-wrap border-t border-color-border-subtle pt-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-color-success" />
              <span>Compliant</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-brand-gold" />
              <span>Lapsing</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-color-danger" />
              <span>Lapsed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-bg-subtle" />
              <span>Unknown</span>
            </div>
          </div>
        </div>

        {/* Recent Activity Log */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-base text-brand-navy mb-1">
              Recent Activity Log
            </h3>
            <p className="text-xs text-text-muted mb-4">Latest events in the tenant workspace</p>
          </div>

          <div className="space-y-3.5 flex-1">
            {liveActivityLogs.map((log, idx) => (
              <div key={idx} className="flex gap-3 text-xs leading-relaxed">
                <div className="mt-1 shrink-0">
                  {log.type === "success" ? (
                    <CheckCircle2 size={16} className="text-color-success" />
                  ) : log.type === "warning" ? (
                    <AlertTriangle size={16} className="text-brand-gold" />
                  ) : (
                    <Activity size={16} className="text-brand-teal" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-brand-navy">{log.event}</p>
                  <span className="text-[10px] text-text-muted">{log.time}</span>
                </div>
                <div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-radius-sm ${
                    log.type === "success"
                      ? "bg-color-success-bg text-color-success"
                      : log.type === "warning"
                      ? "bg-color-warning-bg text-brand-gold"
                      : "bg-color-info-bg text-brand-navy"
                  }`}>
                    {log.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => showToast("info", "Opening global audit trail...")}
            className="w-full text-center py-2 bg-bg-surface hover:bg-bg-subtle text-text-secondary text-xs font-semibold rounded-radius-md mt-4 transition-default border border-color-border-subtle"
          >
            View Full Audit Trail
          </button>
        </div>
      </div>
    </div>
  );
}
