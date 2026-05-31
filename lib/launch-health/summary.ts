import type { LaunchHealthLevel, LaunchHealthReport } from "./types";

export function generateLaunchHealthSummary(level: LaunchHealthLevel) {
  switch (level) {
    case "Fragile Launch":
      return "Your project has major launch gaps. Start with Launch Radar blockers, run an auto audit, and complete the brand basics before public promotion.";
    case "Foundation Needed":
      return "Your launch foundation exists, but key readiness areas are incomplete. Focus on website audit issues, brand setup, and launch assets.";
    case "Launch Building":
      return "Your launch is coming together. Finish missing content, visual assets, and public update setup before the main launch push.";
    case "Launch Ready":
      return "Your launch is in good shape. Clear final blockers, publish your Dispatch page, and prepare promotion assets.";
    case "Launch System Strong":
      return "Your project has strong launch health across checklist, website, brand, content, visuals, and public updates.";
  }
}

export function buildLaunchHealthCopy(report: LaunchHealthReport) {
  const topAction = report.nextBestActions[0]?.title || "Keep polishing launch readiness.";
  return `LaunchForge health summary for ${report.projectName}: ${report.score}/100, ${report.level}, ${report.risk}. Top action: ${topAction}`;
}
