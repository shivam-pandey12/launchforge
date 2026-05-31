import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  Timestamp,
  updateDoc,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot
} from "firebase/firestore";
import { generateChecklistItemsForProject } from "@/lib/checklists/generate";
import { calculateChecklistStats } from "@/lib/checklists/scoring";
import {
  checklistCategories,
  checklistDifficulties,
  checklistPhases,
  type ChecklistCategory,
  type ChecklistDifficulty,
  type ChecklistItem,
  type ChecklistPhase
} from "@/lib/checklists/types";
import { missingFirebaseConfigError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { LaunchProject } from "@/types/project";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function safeCategory(value: unknown): ChecklistCategory {
  return checklistCategories.includes(value as ChecklistCategory)
    ? (value as ChecklistCategory)
    : "Content";
}

function safeDifficulty(value: unknown): ChecklistDifficulty {
  return checklistDifficulties.includes(value as ChecklistDifficulty)
    ? (value as ChecklistDifficulty)
    : "Easy";
}

function safePhase(value: unknown): ChecklistPhase {
  return checklistPhases.includes(value as ChecklistPhase)
    ? (value as ChecklistPhase)
    : "Pre-launch";
}

export function normalizeChecklistItem(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): ChecklistItem {
  const data = snapshot.data();

  return {
    id: String(data.id || snapshot.id),
    projectId: String(data.projectId || ""),
    ownerId: String(data.ownerId || ""),
    templateKey: String(data.templateKey || snapshot.id),
    title: String(data.title || "Untitled checklist item"),
    description: String(data.description || ""),
    category: safeCategory(data.category),
    points: Number(data.points || 0),
    required: Boolean(data.required),
    critical: Boolean(data.critical),
    difficulty: safeDifficulty(data.difficulty),
    estimatedTime: String(data.estimatedTime || "10 min"),
    helpText: String(data.helpText || ""),
    howToComplete: String(data.howToComplete || ""),
    completed: Boolean(data.completed),
    completedAt: timestampOrNull(data.completedAt),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    order: Number(data.order || 0),
    phase: safePhase(data.phase),
    source: "template",
    applicableProjectTypes: undefined
  };
}

export async function getProjectChecklist(projectId: string) {
  const db = getFirebaseDb();
  if (!db) {
    throw missingFirebaseConfigError();
  }

  const snapshot = await getDocs(collection(db, "projects", projectId, "checklistItems"));
  return snapshot.docs.map(normalizeChecklistItem);
}

async function writeProjectStats(
  projectId: string,
  items: ChecklistItem[],
  batch?: ReturnType<typeof writeBatch>
) {
  const db = getFirebaseDb();
  if (!db) {
    throw missingFirebaseConfigError();
  }

  const stats = calculateChecklistStats(items);
  const payload = {
    launchReadinessScore: stats.readinessScore,
    checklistCompletedCount: stats.completedCount,
    checklistTotalCount: stats.totalCount,
    checklistRequiredTotal: stats.requiredTotal,
    checklistRequiredCompleted: stats.requiredCompleted,
    checklistCriticalMissingCount: stats.criticalMissingCount,
    checklistLastUpdatedAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  const projectRef = doc(db, "projects", projectId);

  if (batch) {
    batch.update(projectRef, payload);
  } else {
    await updateDoc(projectRef, payload);
  }

  return stats;
}

export async function updateProjectChecklistStats(projectId: string, items?: ChecklistItem[]) {
  const checklistItems = items || (await getProjectChecklist(projectId));
  return writeProjectStats(projectId, checklistItems);
}

export async function createChecklistForProject(project: LaunchProject) {
  const db = getFirebaseDb();
  if (!db) {
    throw missingFirebaseConfigError();
  }

  const existing = await getProjectChecklist(project.id);
  const existingTemplateKeys = new Set(existing.map((item) => item.templateKey));
  const generated = generateChecklistItemsForProject(project).filter(
    (item) => !existingTemplateKeys.has(item.templateKey)
  );

  if (generated.length === 0) {
    await updateProjectChecklistStats(project.id, existing);
    return existing;
  }

  const batch = writeBatch(db);
  const newItems = generated.map((item) => {
    const itemRef = doc(collection(db, "projects", project.id, "checklistItems"));
    const nextItem: ChecklistItem = {
      ...item,
      id: itemRef.id
    };

    batch.set(itemRef, {
      id: nextItem.id,
      projectId: nextItem.projectId,
      ownerId: nextItem.ownerId,
      templateKey: nextItem.templateKey,
      title: nextItem.title,
      description: nextItem.description,
      category: nextItem.category,
      points: nextItem.points,
      required: nextItem.required,
      critical: nextItem.critical,
      difficulty: nextItem.difficulty,
      estimatedTime: nextItem.estimatedTime,
      helpText: nextItem.helpText,
      howToComplete: nextItem.howToComplete,
      completed: false,
      completedAt: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      order: nextItem.order,
      phase: nextItem.phase,
      source: "template"
    });

    return nextItem;
  });

  const nextItems = [...existing, ...newItems];
  await writeProjectStats(project.id, nextItems, batch);
  await batch.commit();

  return nextItems;
}

export async function toggleChecklistItem(
  projectId: string,
  itemId: string,
  completed: boolean,
  currentItems: ChecklistItem[]
) {
  const db = getFirebaseDb();
  if (!db) {
    throw missingFirebaseConfigError();
  }

  const batch = writeBatch(db);
  const itemRef = doc(db, "projects", projectId, "checklistItems", itemId);
  const nextItems = currentItems.map((item) =>
    item.id === itemId
      ? {
          ...item,
          completed,
          completedAt: null,
          updatedAt: null
        }
      : item
  );

  batch.update(itemRef, {
    completed,
    completedAt: completed ? serverTimestamp() : null,
    updatedAt: serverTimestamp()
  });
  await writeProjectStats(projectId, nextItems, batch);
  await batch.commit();
}
