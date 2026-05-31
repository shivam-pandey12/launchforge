import type { ChecklistCategory, ChecklistItem, ChecklistStats } from "@/lib/checklists/types";
import type { CategoryScore, LaunchRecommendation, RecommendationSeverity, RecommendationType } from "@/lib/reports/types";
import { getCategoryScore } from "@/lib/reports/scoring";
import type { LaunchProject, ProjectType } from "@/types/project";

const severityRank: Record<RecommendationSeverity, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3
};

const typeRank: Record<RecommendationType, number> = {
  Blocker: 0,
  Required: 1,
  Improvement: 2,
  Polish: 3,
  "Post Launch": 4
};

function categoryItems(items: ChecklistItem[], category: ChecklistCategory) {
  return items.filter((item) => item.category === category);
}

function incompleteCategoryItems(items: ChecklistItem[], category: ChecklistCategory) {
  return categoryItems(items, category).filter((item) => !item.completed);
}

function hasCategory(categoryScores: CategoryScore[], category: ChecklistCategory) {
  return Boolean(getCategoryScore(categoryScores, category));
}

function categoryScore(categoryScores: CategoryScore[], category: ChecklistCategory) {
  return getCategoryScore(categoryScores, category)?.score ?? 0;
}

function addRecommendation(
  recommendations: LaunchRecommendation[],
  recommendation: Omit<LaunchRecommendation, "relatedPoints">
) {
  recommendations.push({
    ...recommendation,
    relatedPoints: relatedPointsFromIds(recommendation.relatedChecklistItemIds)
  });
}

let currentItemsForPointLookup: ChecklistItem[] = [];

function relatedPointsFromIds(ids: string[]) {
  return currentItemsForPointLookup
    .filter((item) => ids.includes(item.id))
    .reduce((total, item) => total + item.points, 0);
}

function itemIds(items: ChecklistItem[]) {
  return items.map((item) => item.id);
}

function projectTypeIs(project: LaunchProject, type: ProjectType) {
  return project.projectType === type;
}

function addCategoryRule({
  recommendations,
  items,
  categoryScores,
  category,
  threshold,
  id,
  title,
  description,
  reason,
  actionLabel,
  severity,
  priority,
  type = "Improvement"
}: {
  recommendations: LaunchRecommendation[];
  items: ChecklistItem[];
  categoryScores: CategoryScore[];
  category: ChecklistCategory;
  threshold: number;
  id: string;
  title: string;
  description: string;
  reason: string;
  actionLabel: string;
  severity: RecommendationSeverity;
  priority: LaunchRecommendation["priority"];
  type?: RecommendationType;
}) {
  if (!hasCategory(categoryScores, category) || categoryScore(categoryScores, category) >= threshold) {
    return;
  }

  const relatedItems = incompleteCategoryItems(items, category);
  addRecommendation(recommendations, {
    id,
    title,
    description,
    category,
    severity,
    priority,
    reason,
    actionLabel,
    relatedChecklistItemIds: itemIds(relatedItems),
    type
  });
}

export function sortRecommendations(recommendations: LaunchRecommendation[]) {
  return [...recommendations].sort((a, b) => {
    if (severityRank[a.severity] !== severityRank[b.severity]) {
      return severityRank[a.severity] - severityRank[b.severity];
    }

    if (typeRank[a.type] !== typeRank[b.type]) {
      return typeRank[a.type] - typeRank[b.type];
    }

    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }

    return b.relatedPoints - a.relatedPoints;
  });
}

export function generateRecommendations(
  project: LaunchProject,
  items: ChecklistItem[],
  stats: ChecklistStats,
  categoryScores: CategoryScore[]
) {
  currentItemsForPointLookup = items;
  const recommendations: LaunchRecommendation[] = [];
  const criticalItems = items.filter((item) => item.critical && !item.completed);

  if (stats.criticalMissingCount > 0) {
    addRecommendation(recommendations, {
      id: "critical-blockers",
      title: "Clear critical blockers before launch",
      description: "Resolve the checklist items marked as critical before public promotion.",
      category: "Launch Day",
      severity: "Critical",
      priority: 1,
      reason: "Critical checklist items are marked as launch blockers.",
      actionLabel: "Open critical checklist items",
      relatedChecklistItemIds: itemIds(criticalItems),
      type: "Blocker"
    });
  }

  addCategoryRule({
    recommendations,
    items,
    categoryScores,
    category: "Legal",
    threshold: 50,
    id: "legal-risk",
    title: "Finish legal basics before public promotion",
    description: "Complete the legal and trust checklist items that protect launch confidence.",
    reason: "Missing legal/trust items can reduce user confidence, especially if your project collects data or offers payments.",
    actionLabel: "Review legal items",
    severity: "High",
    priority: 2,
    type: "Required"
  });

  addCategoryRule({
    recommendations,
    items,
    categoryScores,
    category: "Mobile",
    threshold: 60,
    id: "mobile-risk",
    title: "Test the launch experience on mobile",
    description: "Improve mobile checks before sending traffic from social platforms.",
    reason: "Most users will see your launch on a phone first.",
    actionLabel: "Open mobile checks",
    severity: "High",
    priority: 2,
    type: "Required"
  });

  addCategoryRule({
    recommendations,
    items,
    categoryScores,
    category: "SEO",
    threshold: 50,
    id: "seo-risk",
    title: "Complete basic SEO setup",
    description: "Strengthen metadata, sitemap, robots, and social preview readiness.",
    reason: "Search engines and social previews need clear metadata before launch.",
    actionLabel: "Review SEO items",
    severity: "Medium",
    priority: 3,
    type: "Improvement"
  });

  addCategoryRule({
    recommendations,
    items,
    categoryScores,
    category: "Analytics",
    threshold: 50,
    id: "analytics-risk",
    title: "Prepare launch analytics",
    description: "Make sure launch traffic and important actions can be measured.",
    reason: "A launch is easier to improve when visits, sources, and key actions are visible.",
    actionLabel: "Review analytics items",
    severity: "Medium",
    priority: 4,
    type: "Improvement"
  });

  addCategoryRule({
    recommendations,
    items,
    categoryScores,
    category: "Social",
    threshold: 60,
    id: "social-risk",
    title: "Prepare social launch assets",
    description: "Finish captions, previews, and launch graphics before the announcement push.",
    reason: "Social posts perform better when the message and preview assets are ready before launch day.",
    actionLabel: "Review social items",
    severity: "Medium",
    priority: 4,
    type: "Improvement"
  });

  if (!project.websiteUrl.trim()) {
    addRecommendation(recommendations, {
      id: "missing-website-url",
      title: "Add the live or staging project URL",
      description: "Save the target URL so LaunchForge can keep the report connected to the launch destination.",
      category: "Project",
      severity: "Medium",
      priority: 3,
      reason: "Your project report and launch workflow work better when the target URL is saved.",
      actionLabel: "Edit project URL",
      relatedChecklistItemIds: [],
      type: "Required"
    });
  }

  if (!project.tagline.trim()) {
    addRecommendation(recommendations, {
      id: "missing-tagline",
      title: "Add a clear launch tagline",
      description: "Write one sentence that explains what this project helps people do.",
      category: "Content",
      severity: "Medium",
      priority: 3,
      reason: "A strong tagline makes captions, posters, and public pages clearer.",
      actionLabel: "Edit project tagline",
      relatedChecklistItemIds: itemIds(incompleteCategoryItems(items, "Content")),
      type: "Required"
    });
  }

  if (!project.launchDate && project.status === "Pre-launch") {
    addRecommendation(recommendations, {
      id: "missing-launch-date",
      title: "Set a target launch date",
      description: "Give the launch a date so the remaining checklist work can be prioritized.",
      category: "Launch Day",
      severity: "Medium",
      priority: 3,
      reason: "A launch date helps prioritize final tasks.",
      actionLabel: "Set launch date",
      relatedChecklistItemIds: itemIds(incompleteCategoryItems(items, "Launch Day")),
      type: "Required"
    });
  }

  if (projectTypeIs(project, "SaaS") && hasCategory(categoryScores, "Payment") && categoryScore(categoryScores, "Payment") < 60) {
    addRecommendation(recommendations, {
      id: "saas-payment-risk",
      title: "Review payment and pricing readiness",
      description: "Check pricing clarity, refund language, and paid-flow confidence before launch.",
      category: "Payment",
      severity: "High",
      priority: 2,
      reason: "Paid products need clear pricing, refund, and checkout confidence before launch.",
      actionLabel: "Review payment items",
      relatedChecklistItemIds: itemIds(incompleteCategoryItems(items, "Payment")),
      type: "Required"
    });
  }

  if (
    projectTypeIs(project, "Game") &&
    (categoryScore(categoryScores, "Mobile") < 65 || categoryScore(categoryScores, "Performance") < 65)
  ) {
    const relatedItems = [
      ...incompleteCategoryItems(items, "Mobile"),
      ...incompleteCategoryItems(items, "Performance")
    ];
    addRecommendation(recommendations, {
      id: "game-performance-controls",
      title: "Test gameplay performance and controls",
      description: "Run the game on target devices and tighten controls, loading, and performance.",
      category: "Performance",
      severity: "High",
      priority: 2,
      reason: "Browser games need smooth controls and stable performance before launch.",
      actionLabel: "Review game readiness",
      relatedChecklistItemIds: itemIds(relatedItems),
      type: "Required"
    });
  }

  if (
    projectTypeIs(project, "Tool") &&
    (categoryScore(categoryScores, "Content") < 65 || categoryScore(categoryScores, "Trust") < 65)
  ) {
    const relatedItems = [
      ...incompleteCategoryItems(items, "Content"),
      ...incompleteCategoryItems(items, "Trust")
    ];
    addRecommendation(recommendations, {
      id: "tool-examples-trust",
      title: "Add examples and trust guidance",
      description: "Show example inputs, expected outputs, and trust notes for users.",
      category: "Content",
      severity: "Medium",
      priority: 3,
      reason: "Users need to understand what the tool does and whether outputs are reliable.",
      actionLabel: "Review content and trust items",
      relatedChecklistItemIds: itemIds(relatedItems),
      type: "Improvement"
    });
  }

  if (
    projectTypeIs(project, "Blog") &&
    (categoryScore(categoryScores, "SEO") < 65 || categoryScore(categoryScores, "Content") < 65)
  ) {
    const relatedItems = [
      ...incompleteCategoryItems(items, "SEO"),
      ...incompleteCategoryItems(items, "Content")
    ];
    addRecommendation(recommendations, {
      id: "blog-reading-seo",
      title: "Strengthen article SEO and reading experience",
      description: "Improve metadata, readability, author context, and related reading paths.",
      category: "SEO",
      severity: "Medium",
      priority: 3,
      reason: "Blogs depend heavily on metadata, readability, and internal navigation.",
      actionLabel: "Review blog readiness",
      relatedChecklistItemIds: itemIds(relatedItems),
      type: "Improvement"
    });
  }

  if (
    projectTypeIs(project, "Portfolio") &&
    (categoryScore(categoryScores, "Trust") < 65 || categoryScore(categoryScores, "Content") < 65)
  ) {
    const relatedItems = [
      ...incompleteCategoryItems(items, "Trust"),
      ...incompleteCategoryItems(items, "Content")
    ];
    addRecommendation(recommendations, {
      id: "portfolio-contact-showcase",
      title: "Improve contact and project showcase clarity",
      description: "Make proof, case studies, and contact paths easy to scan.",
      category: "Trust",
      severity: "Medium",
      priority: 3,
      reason: "Portfolio visitors need quick proof and a clear way to reach you.",
      actionLabel: "Review portfolio readiness",
      relatedChecklistItemIds: itemIds(relatedItems),
      type: "Improvement"
    });
  }

  if (
    categoryScore(categoryScores, "Launch Day") < 50 &&
    (project.status === "Pre-launch" || project.status === "Launched")
  ) {
    addRecommendation(recommendations, {
      id: "launch-day-risk",
      title: "Prepare your launch day checklist",
      description: "Complete final link, signup, 404, backup, and announcement checks before the push.",
      category: "Launch Day",
      severity: "High",
      priority: 2,
      reason: "Broken links and missing final tests can reduce the impact of a good launch.",
      actionLabel: "Review launch day items",
      relatedChecklistItemIds: itemIds(incompleteCategoryItems(items, "Launch Day")),
      type: "Required"
    });
  }

  if (project.status === "Launched" && categoryScore(categoryScores, "Post Launch") < 50) {
    addRecommendation(recommendations, {
      id: "post-launch-gap",
      title: "Start post-launch monitoring and feedback collection",
      description: "Prepare monitoring, feedback intake, early fixes, and the first update note.",
      category: "Post Launch",
      severity: "Medium",
      priority: 4,
      reason: "Launch does not end at publishing. You need feedback, fixes, and updates.",
      actionLabel: "Review post-launch items",
      relatedChecklistItemIds: itemIds(incompleteCategoryItems(items, "Post Launch")),
      type: "Post Launch"
    });
  }

  const weakestPolish = categoryScores
    .filter((category) => category.score >= 50 && category.score < 86)
    .sort((a, b) => a.score - b.score)
    .slice(0, 2);

  weakestPolish.forEach((category, index) => {
    addRecommendation(recommendations, {
      id: `polish-${category.category.toLowerCase().replace(/\s+/g, "-")}`,
      title: `Polish ${category.category.toLowerCase()} readiness`,
      description: `Raise ${category.category} from ${category.status.toLowerCase()} to strong before a polished launch push.`,
      category: category.category,
      severity: "Low",
      priority: (4 + index) as LaunchRecommendation["priority"],
      reason: "These items are not the biggest blockers, but they can improve launch confidence.",
      actionLabel: `Review ${category.category} items`,
      relatedChecklistItemIds: itemIds(incompleteCategoryItems(items, category.category)),
      type: "Polish"
    });
  });

  const unique = new Map<string, LaunchRecommendation>();
  recommendations.forEach((recommendation) => unique.set(recommendation.id, recommendation));
  currentItemsForPointLookup = [];
  return sortRecommendations(Array.from(unique.values()));
}
