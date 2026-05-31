import { PLAN_CONFIG, formatLimit } from "@/lib/billing/plans";

const rows = [
  ["Projects", "maxProjects"],
  ["Public Dispatch pages", "maxPublicPages"],
  ["Saved captions", "maxCaptions"],
  ["Launch Studio designs", "maxLaunchDesigns"],
  ["PNG exports/month", "monthlyPngExports"],
  ["Website audits/month", "monthlyAudits"],
  ["Workspace members", "maxWorkspaceMembers"],
  ["Client review links", "maxClientReviewLinks"]
] as const;

export function PlanComparisonTable() {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-[760px] w-full border-separate border-spacing-0 text-left text-sm">
        <thead>
          <tr>
            {["Feature", "Free", "Pro", "Studio"].map((heading) => (
              <th key={heading} className="border-b border-[var(--border)] px-4 py-3 font-semibold text-[var(--foreground)]">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, key]) => (
            <tr key={label}>
              <td className="border-b border-[var(--border)] px-4 py-4 font-semibold text-[var(--foreground)]">{label}</td>
              {(["free", "pro", "studio"] as const).map((plan) => (
                <td key={plan} className="border-b border-[var(--border)] px-4 py-4 text-[var(--muted)]">
                  {formatLimit(PLAN_CONFIG[plan].entitlements[key])}
                </td>
              ))}
            </tr>
          ))}
          {[
            ["Premium templates", "premiumTemplates"],
            ["Remove LaunchForge branding", "removeBranding"],
            ["Team mode", "teamModeEnabled"],
            ["Client approvals", "clientApprovalsEnabled"],
            ["Advanced reports", "advancedReports"],
            ["Advanced Launch Health", "advancedLaunchHealth"]
          ].map(([label, key]) => (
            <tr key={label}>
              <td className="border-b border-[var(--border)] px-4 py-4 font-semibold text-[var(--foreground)]">{label}</td>
              {(["free", "pro", "studio"] as const).map((plan) => (
                <td key={plan} className="border-b border-[var(--border)] px-4 py-4 text-[var(--muted)]">
                  {PLAN_CONFIG[plan].entitlements[key as keyof typeof PLAN_CONFIG.free.entitlements] ? "Included" : "Locked"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
