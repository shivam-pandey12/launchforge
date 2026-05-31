"use client";

import { FeatureCard } from "@/components/shared/feature-card";
import { features } from "@/lib/mock-data";

export function FeatureGrid() {
  return (
    <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {features.map((feature, index) => (
        <FeatureCard key={feature.title} feature={feature} index={index} />
      ))}
    </div>
  );
}
