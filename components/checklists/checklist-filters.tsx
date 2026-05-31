"use client";

import { Search } from "lucide-react";
import { checklistCategories, checklistPhases, type ChecklistCategory, type ChecklistFilterStatus, type ChecklistPhase } from "@/lib/checklists/types";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export type ChecklistFilterState = {
  status: ChecklistFilterStatus;
  category: ChecklistCategory | "All";
  phase: ChecklistPhase | "All";
  search: string;
};

export function ChecklistFilters({
  filters,
  onChange
}: {
  filters: ChecklistFilterState;
  onChange: (filters: ChecklistFilterState) => void;
}) {
  return (
    <div className="grid gap-3 rounded-[1.35rem] border border-[var(--border)] bg-white/52 p-4 shadow-[0_14px_45px_rgba(42,33,22,0.05)] xl:grid-cols-[1fr_11rem_12rem_12rem]">
      <label className="relative block">
        <span className="sr-only">Search checklist</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
        <Input
          className="pl-11"
          placeholder="Search title or description"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
        />
      </label>
      <Select
        aria-label="Checklist status filter"
        value={filters.status}
        onChange={(event) =>
          onChange({ ...filters, status: event.target.value as ChecklistFilterStatus })
        }
      >
        {["All", "Incomplete", "Completed", "Required", "Critical"].map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </Select>
      <Select
        aria-label="Checklist category filter"
        value={filters.category}
        onChange={(event) =>
          onChange({ ...filters, category: event.target.value as ChecklistCategory | "All" })
        }
      >
        <option value="All">All categories</option>
        {checklistCategories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </Select>
      <Select
        aria-label="Checklist phase filter"
        value={filters.phase}
        onChange={(event) =>
          onChange({ ...filters, phase: event.target.value as ChecklistPhase | "All" })
        }
      >
        <option value="All">All phases</option>
        {checklistPhases.map((phase) => (
          <option key={phase} value={phase}>
            {phase}
          </option>
        ))}
      </Select>
    </div>
  );
}
