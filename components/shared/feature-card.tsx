"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import type { Feature } from "@/lib/mock-data";

export function FeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const Icon = feature.icon;
  const statusVariant = feature.status === "Available" || feature.status === "New" ? "gold" : "soft";

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      whileHover={{ y: -6 }}
      className="group rounded-[1.4rem] border border-[var(--border)] bg-white/58 p-5 shadow-[0_18px_60px_rgba(42,33,22,0.07)] transition hover:bg-white/78"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(199,156,69,0.25)] bg-[rgba(236,215,163,0.35)] text-[var(--gold-deep)] transition group-hover:scale-105">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col items-end gap-2">
          <Badge variant={statusVariant}>{feature.status}</Badge>
          <span className="rounded-full border border-[var(--border)] bg-white/45 px-3 py-1 text-xs font-semibold text-[var(--muted)]">
            {feature.eyebrow}
          </span>
        </div>
      </div>
      <h3 className="mt-6 font-display text-3xl font-semibold text-[var(--foreground)]">
        {feature.title}
      </h3>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{feature.description}</p>
      <div className="mt-6 flex gap-2">
        <span className="h-1.5 w-10 rounded-full bg-[var(--gold)]" />
        <span className="h-1.5 w-5 rounded-full bg-[rgba(199,156,69,0.28)]" />
        <span className="h-1.5 w-3 rounded-full bg-[rgba(199,156,69,0.18)]" />
      </div>
    </motion.article>
  );
}
