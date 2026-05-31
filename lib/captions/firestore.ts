import {
  collection,
  doc,
  getDoc,
  increment,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot
} from "firebase/firestore";
import { missingFirebaseConfigError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import {
  captionPlatforms,
  captionStatuses,
  captionTones,
  captionTypes,
  type Caption,
  type CaptionFormValues,
  type CaptionPlatform,
  type CaptionStatus,
  type CaptionTone,
  type CaptionType,
  type CaptionVariables
} from "./types";
import { normalizeHashtags } from "./utils";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function safeOption<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

function safeString(value: unknown) {
  return String(value || "");
}

function safeVariables(value: unknown): CaptionVariables {
  const data = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  return {
    headline: safeString(data.headline),
    projectName: safeString(data.projectName),
    tagline: safeString(data.tagline),
    audience: safeString(data.audience),
    launchDate: safeString(data.launchDate),
    featureOne: safeString(data.featureOne),
    featureTwo: safeString(data.featureTwo),
    featureThree: safeString(data.featureThree),
    updateSummary: safeString(data.updateSummary),
    version: safeString(data.version),
    cta: safeString(data.cta),
    link: safeString(data.link),
    customNote: safeString(data.customNote)
  };
}

export function normalizeCaption(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): Caption {
  const data = snapshot.data();
  return {
    id: safeString(data.id || snapshot.id),
    projectId: safeString(data.projectId),
    ownerId: safeString(data.ownerId),
    title: safeString(data.title || "Untitled caption"),
    captionType: safeOption<CaptionType>(data.captionType, captionTypes, "Launch Announcement"),
    platform: safeOption<CaptionPlatform>(data.platform, captionPlatforms, "Generic"),
    tone: safeOption<CaptionTone>(data.tone, captionTones, "Premium"),
    templateKey: safeString(data.templateKey || "launch-announcement"),
    content: safeString(data.content),
    variables: safeVariables(data.variables),
    hashtags: normalizeHashtags(Array.isArray(data.hashtags) ? data.hashtags.map(String) : []),
    status: safeOption<CaptionStatus>(data.status, captionStatuses, "Saved"),
    copiedCount: Number(data.copiedCount || 0),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    lastCopiedAt: timestampOrNull(data.lastCopiedAt)
  };
}

export async function saveCaption(projectId: string, ownerId: string, values: CaptionFormValues) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const captionRef = values.captionId
    ? doc(db, "projects", projectId, "captions", values.captionId)
    : doc(collection(db, "projects", projectId, "captions"));
  const existing = values.captionId ? await getDoc(captionRef) : null;
  const captionId = captionRef.id;

  await setDoc(
    captionRef,
    {
      id: captionId,
      projectId,
      ownerId,
      title: values.title.trim() || "Untitled caption",
      captionType: values.captionType,
      platform: values.platform,
      tone: values.tone,
      templateKey: values.templateKey,
      content: values.content.trim(),
      variables: values.variables,
      hashtags: normalizeHashtags(values.hashtags),
      status: "Saved",
      copiedCount: existing?.exists() ? existing.data().copiedCount || 0 : 0,
      createdAt: existing?.exists() ? existing.data().createdAt || serverTimestamp() : serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastCopiedAt: existing?.exists() ? existing.data().lastCopiedAt || null : null
    },
    { merge: true }
  );

  return captionId;
}

export async function duplicateCaption(projectId: string, ownerId: string, caption: Caption) {
  return saveCaption(projectId, ownerId, {
    title: `${caption.title} Copy`,
    captionType: caption.captionType,
    platform: caption.platform,
    tone: caption.tone,
    templateKey: caption.templateKey,
    content: caption.content,
    variables: caption.variables,
    hashtags: caption.hashtags
  });
}

export async function archiveCaption(projectId: string, captionId: string) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  await updateDoc(doc(db, "projects", projectId, "captions", captionId), {
    status: "Archived",
    updatedAt: serverTimestamp()
  });
}

export async function incrementCaptionCopyCount(projectId: string, captionId: string) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  await updateDoc(doc(db, "projects", projectId, "captions", captionId), {
    copiedCount: increment(1),
    lastCopiedAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

