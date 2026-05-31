import Link from "next/link";
import { ArrowLeft, Pencil, Radar } from "lucide-react";
import { CopyReportSummary } from "@/components/reports/copy-report-summary";
import { PrintReportButton } from "@/components/reports/print-report-button";
import { buttonVariants } from "@/components/ui/button";
import type { LaunchReadinessReport } from "@/lib/reports/types";

export function ReportActions({ report }: { report: LaunchReadinessReport }) {
  return (
    <div className="print-hidden flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Link
          href={`/dashboard/projects/${report.projectId}/launch-radar`}
          className={buttonVariants({ variant: "dark" })}
        >
          <Radar className="h-4 w-4" aria-hidden="true" />
          Open Launch Radar
        </Link>
        <Link
          href={`/dashboard/projects/${report.projectId}/settings`}
          className={buttonVariants({ variant: "secondary" })}
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Edit Project
        </Link>
        <Link
          href={`/dashboard/projects/${report.projectId}/overview`}
          className={buttonVariants({ variant: "ghost" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Overview
        </Link>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <PrintReportButton />
        <CopyReportSummary summary={report.summary} />
      </div>
    </div>
  );
}
