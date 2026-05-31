import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ConfidenceLabel, RiskLevel } from "@/lib/reports/types";

const riskClasses: Record<RiskLevel, string> = {
  "Critical Risk": "border-[rgba(185,130,48,0.34)] bg-[rgba(236,187,102,0.18)] text-[#7a4b12]",
  "High Risk": "border-[rgba(185,155,85,0.36)] bg-[rgba(236,215,163,0.36)] text-[#8b5f18]",
  "Medium Risk": "border-[rgba(199,156,69,0.28)] bg-[rgba(236,215,163,0.22)] text-[var(--gold-deep)]",
  "Low Risk": "border-[rgba(95,127,70,0.24)] bg-[rgba(95,127,70,0.1)] text-[var(--success)]",
  "Launch Safe": "border-[rgba(95,127,70,0.32)] bg-[rgba(95,127,70,0.16)] text-[var(--success)]"
};

const confidenceClasses: Record<ConfidenceLabel, string> = {
  "Weak launch confidence": "border-[rgba(185,130,48,0.3)] bg-[rgba(236,187,102,0.14)] text-[#7a4b12]",
  "Improving launch confidence": "border-[rgba(185,155,85,0.3)] bg-[rgba(236,215,163,0.22)] text-[#8b5f18]",
  "Good launch confidence": "border-[rgba(199,156,69,0.28)] bg-[rgba(236,215,163,0.26)] text-[var(--gold-deep)]",
  "Strong launch confidence": "border-[rgba(95,127,70,0.24)] bg-[rgba(95,127,70,0.1)] text-[var(--success)]",
  "Premium launch confidence": "border-[rgba(95,127,70,0.32)] bg-[rgba(95,127,70,0.16)] text-[var(--success)]"
};

export function RiskBadge({ risk, className }: { risk: RiskLevel; className?: string }) {
  return (
    <Badge variant="outline" className={cn(riskClasses[risk], className)}>
      {risk}
    </Badge>
  );
}

export function ConfidenceBadge({
  confidence,
  className
}: {
  confidence: ConfidenceLabel;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn(confidenceClasses[confidence], className)}>
      {confidence}
    </Badge>
  );
}
