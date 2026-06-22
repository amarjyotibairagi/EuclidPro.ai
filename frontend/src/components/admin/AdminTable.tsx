"use client";

import React from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

export interface TableHeader {
  key: string;
  label: string;
  sortable?: boolean;
}

interface AdminTableProps<T> {
  headers: TableHeader[];
  data: T[];
  emptyMessage?: string;
  sortKey?: string;
  sortOrder?: "asc" | "desc";
  onSort?: (key: string) => void;
  renderRow: (item: T, idx: number) => React.ReactNode;
}

export default function AdminTable<T>({
  headers,
  data,
  emptyMessage = "No records found.",
  sortKey,
  sortOrder,
  onSort,
  renderRow
}: AdminTableProps<T>) {
  return (
    <div className="card-hover w-full bg-bg-white border border-color-border-subtle rounded-radius-md shadow-md overflow-hidden flex flex-col">
      <div className="table-container overflow-x-auto w-full">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-bg-surface border-b border-color-border-default">
              {headers.map((h) => (
                <th
                  key={h.key}
                  onClick={() => h.sortable && onSort && onSort(h.key)}
                  className={`p-4 font-semibold text-text-secondary uppercase text-[11px] tracking-wider select-none ${
                    h.sortable ? "cursor-pointer hover:text-brand-navy transition-default" : ""
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span>{h.label}</span>
                    {h.sortable && sortKey === h.key && (
                      <span className="text-brand-gold shrink-0">
                        {sortOrder === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-color-border-subtle">
            {data.length > 0 ? (
              data.map((item, idx) => renderRow(item, idx))
            ) : (
              <tr>
                <td colSpan={headers.length} className="p-8 text-center text-text-muted text-sm">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
