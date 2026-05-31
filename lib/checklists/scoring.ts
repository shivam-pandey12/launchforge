import { checklistCategories, type ChecklistItem, type CategoryProgress, type ChecklistStats, type ReadinessLevel } from "@/lib/checklists/types";

export function calculateChecklistStats(items: ChecklistItem[]): ChecklistStats {
  const totalPoints = items.reduce((total, item) => total + item.points, 0);
  const completedItems = items.filter((item) => item.completed);
  const completedPoints = completedItems.reduce((total, item) => total + item.points, 0);
  const readinessScore = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;
  const requiredItems = items.filter((item) => item.required);

  return {
    readinessScore,
    completedCount: completedItems.length,
    totalCount: items.length,
    requiredTotal: requiredItems.length,
    requiredCompleted: requiredItems.filter((item) => item.completed).length,
    criticalMissingCount: items.filter((item) => item.critical && !item.completed).length,
    completedPoints,
    totalPoints,
    pendingCount: items.filter((item) => !item.completed).length
  };
}

export function getReadinessLevel(score: number): ReadinessLevel {
  if (score <= 30) return "Not Ready";
  if (score <= 55) return "Needs Work";
  if (score <= 75) return "Almost Ready";
  if (score <= 90) return "Launch Ready";
  return "Polished Launch";
}

export function getCategoryProgress(items: ChecklistItem[]): CategoryProgress[] {
  return checklistCategories
    .map((category) => {
      const categoryItems = items.filter((item) => item.category === category);
      const completed = categoryItems.filter((item) => item.completed).length;
      const pointsTotal = categoryItems.reduce((total, item) => total + item.points, 0);
      const pointsCompleted = categoryItems
        .filter((item) => item.completed)
        .reduce((total, item) => total + item.points, 0);

      return {
        category,
        completed,
        total: categoryItems.length,
        percentage: categoryItems.length > 0 ? Math.round((completed / categoryItems.length) * 100) : 0,
        pointsCompleted,
        pointsTotal
      };
    })
    .filter((progress) => progress.total > 0);
}

export function sortChecklistItems(items: ChecklistItem[]) {
  return [...items].sort((a, b) => {
    const aCritical = a.critical && !a.completed ? 1 : 0;
    const bCritical = b.critical && !b.completed ? 1 : 0;
    if (aCritical !== bCritical) return bCritical - aCritical;

    const aRequired = a.required && !a.completed ? 1 : 0;
    const bRequired = b.required && !b.completed ? 1 : 0;
    if (aRequired !== bRequired) return bRequired - aRequired;

    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.order - b.order;
  });
}

export function getTopRecommendedFixes(items: ChecklistItem[], limit = 5) {
  return [...items]
    .filter((item) => !item.completed)
    .sort((a, b) => {
      const aCritical = a.critical ? 1 : 0;
      const bCritical = b.critical ? 1 : 0;
      if (aCritical !== bCritical) return bCritical - aCritical;

      const aRequired = a.required ? 1 : 0;
      const bRequired = b.required ? 1 : 0;
      if (aRequired !== bRequired) return bRequired - aRequired;

      if (a.points !== b.points) return b.points - a.points;
      return a.order - b.order;
    })
    .slice(0, limit);
}
