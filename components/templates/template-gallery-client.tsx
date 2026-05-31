"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LayoutTemplate, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { TemplateCard } from "@/components/templates/template-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useUserProjects } from "@/hooks/use-projects";
import { canUseTemplate } from "@/lib/templates/access";
import { templateRegistry } from "@/lib/templates/registry";
import { filterTemplates, uniqueTemplateListValues, uniqueTemplateValues } from "@/lib/templates/search";
import type { TemplateModule } from "@/lib/templates/types";

function hrefForTemplate(projectId: string, templateKey: string, module: TemplateModule) {
  if (module === "captions") return `/dashboard/projects/${projectId}/captions?template=${encodeURIComponent(templateKey)}`;
  if (module === "launch-studio") return `/dashboard/projects/${projectId}/launch-studio?template=${encodeURIComponent(templateKey)}`;
  if (module === "dispatch-page") return `/dashboard/projects/${projectId}/dispatch?style=${encodeURIComponent(templateKey)}`;
  return `/dashboard/projects/${projectId}/dispatch?postTemplate=${encodeURIComponent(templateKey)}`;
}

export function TemplateGalleryClient() {
  const { profile } = useAuth();
  const router = useRouter();
  const { projects, loading, error } = useUserProjects();
  const [query, setQuery] = useState("");
  const [module, setModule] = useState<TemplateModule | "all">("all");
  const [plan, setPlan] = useState<"all" | "free" | "pro" | "studio">("all");
  const [category, setCategory] = useState("all");
  const [tone, setTone] = useState("all");
  const [platform, setPlatform] = useState("all");
  const [format, setFormat] = useState("all");
  const [visualStyle, setVisualStyle] = useState("all");
  const [tag, setTag] = useState("all");
  const [state, setState] = useState<"all" | "featured" | "new">("all");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const activeProjects = projects.filter((project) => project.status !== "Archived");
  const projectId = selectedProjectId || activeProjects[0]?.id || "";
  const categories = useMemo(() => uniqueTemplateValues(templateRegistry, (template) => template.category), []);
  const tones = useMemo(() => uniqueTemplateValues(templateRegistry, (template) => template.tone), []);
  const platforms = useMemo(() => uniqueTemplateListValues(templateRegistry, (template) => template.supportedPlatforms), []);
  const formats = useMemo(() => uniqueTemplateListValues(templateRegistry, (template) => template.supportedFormats), []);
  const visualStyles = useMemo(() => uniqueTemplateValues(templateRegistry, (template) => template.visualStyle), []);
  const tags = useMemo(() => uniqueTemplateListValues(templateRegistry, (template) => template.tags), []);
  const visibleTemplates = useMemo(
    () => filterTemplates(templateRegistry, {
      query,
      module,
      planRequired: plan,
      category,
      tone,
      platform,
      format,
      visualStyle,
      tag,
      featuredOnly: state === "featured",
      newOnly: state === "new"
    }),
    [category, format, module, plan, platform, query, state, tag, tone, visualStyle]
  );
  const grouped = useMemo(() => {
    return visibleTemplates.reduce<Record<TemplateModule, typeof visibleTemplates>>(
      (acc, template) => {
        acc[template.module].push(template);
        return acc;
      },
      { captions: [], "launch-studio": [], "dispatch-page": [], "dispatch-post": [] }
    );
  }, [visibleTemplates]);

  if (loading) {
    return <LoadingState title="Opening Template Library" description="Loading projects and template packs." />;
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Template Library"
        title="Reusable launch templates for every module."
        description="Browse caption templates, Launch Studio packs, Dispatch page styles, and Dispatch post frames. Locked templates are previewable before upgrade."
      />

      {error ? (
        <Card className="p-5 text-sm text-[var(--danger)]">{error}</Card>
      ) : null}

      <Card className="p-5">
        <div className="grid gap-3 lg:grid-cols-[1fr_0.55fr_0.45fr_0.55fr]">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search templates, tags, tones, formats" className="pl-10" />
          </label>
          <Select value={module} onChange={(event) => setModule(event.target.value as TemplateModule | "all")} aria-label="Template module">
            <option value="all">All modules</option>
            <option value="captions">Captions</option>
            <option value="launch-studio">Launch Studio</option>
            <option value="dispatch-page">Dispatch pages</option>
            <option value="dispatch-post">Dispatch posts</option>
          </Select>
          <Select value={plan} onChange={(event) => setPlan(event.target.value as typeof plan)} aria-label="Template plan">
            <option value="all">All plans</option>
            <option value="free">Free</option>
            <option value="pro">Pro</option>
            <option value="studio">Studio</option>
          </Select>
          <Select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Template category">
            <option value="all">All categories</option>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </Select>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <Select value={tone} onChange={(event) => setTone(event.target.value)} aria-label="Template tone">
            <option value="all">All tones</option>
            {tones.map((item) => <option key={item} value={item}>{item}</option>)}
          </Select>
          <Select value={platform} onChange={(event) => setPlatform(event.target.value)} aria-label="Template platform">
            <option value="all">All platforms</option>
            {platforms.map((item) => <option key={item} value={item}>{item}</option>)}
          </Select>
          <Select value={format} onChange={(event) => setFormat(event.target.value)} aria-label="Template format">
            <option value="all">All formats</option>
            {formats.map((item) => <option key={item} value={item}>{item}</option>)}
          </Select>
          <Select value={visualStyle} onChange={(event) => setVisualStyle(event.target.value)} aria-label="Template visual style">
            <option value="all">All visual styles</option>
            {visualStyles.map((item) => <option key={item} value={item}>{item}</option>)}
          </Select>
          <Select value={tag} onChange={(event) => setTag(event.target.value)} aria-label="Template tag">
            <option value="all">All tags</option>
            {tags.map((item) => <option key={item} value={item}>{item}</option>)}
          </Select>
          <Select value={state} onChange={(event) => setState(event.target.value as typeof state)} aria-label="Template state">
            <option value="all">All states</option>
            <option value="featured">Featured</option>
            <option value="new">New</option>
          </Select>
        </div>
        <div className="mt-4 rounded-2xl border border-[rgba(185,155,85,0.22)] bg-[rgba(236,215,163,0.16)] p-3 text-sm leading-6 text-[var(--muted)]">
          Showing <span className="font-semibold text-[var(--foreground)]">{visibleTemplates.length}</span> templates. Locked templates can be previewed and routed into the matching workspace, but generate, save, export, and publish actions stay blocked until your plan allows that template.
        </div>
      </Card>

      {activeProjects.length ? (
        <Card className="p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">Use templates with a project</p>
              <p className="mt-1 text-sm text-[var(--muted)]">Choose a project, then open the matching workspace with the selected template preloaded.</p>
            </div>
            <Select value={projectId} onChange={(event) => setSelectedProjectId(event.target.value)} aria-label="Project for template actions" className="lg:max-w-xs">
              {activeProjects.map((project) => <option key={project.id} value={project.id}>{project.projectName}</option>)}
            </Select>
          </div>
        </Card>
      ) : (
        <EmptyState
          icon={LayoutTemplate}
          title="Create a project before using templates"
          description="The library is ready, but templates open inside a project workspace."
          ctaLabel="Create project"
          ctaHref="/dashboard/projects/new"
        />
      )}

      <div className="grid gap-8">
        {(Object.keys(grouped) as TemplateModule[]).map((group) => {
          const items = grouped[group];
          if (!items.length) return null;
          return (
            <section key={group} className="grid gap-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <Badge variant="gold">{group.replace("-", " ")}</Badge>
                  <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">{items.length} templates</h2>
                </div>
                <p className="text-sm text-[var(--muted)]">Free, Pro, and Studio states are enforced when you generate, save, export, or publish.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {items.map((template) => {
                  const locked = !canUseTemplate(template, profile);
                  return (
                    <TemplateCard
                      key={`${template.module}-${template.templateKey}`}
                      template={template}
                      locked={locked}
                      actionLabel={projectId ? (locked ? "Preview in module" : "Use template") : undefined}
                      onAction={projectId ? () => router.push(hrefForTemplate(projectId, template.templateKey, template.module)) : undefined}
                    />
                  );
                })}
              </div>
              {projectId ? (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {items.slice(0, 3).map((template) => (
                    <Link
                      key={`use-${template.module}-${template.templateKey}`}
                      href={hrefForTemplate(projectId, template.templateKey, template.module)}
                      className="premium-focus inline-flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white/52 px-4 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82"
                    >
                      Open {template.title}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
