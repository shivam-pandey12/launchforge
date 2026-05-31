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
import { customCanvasMax, customCanvasMin } from "./formats";
import type {
  LaunchDesign,
  LaunchDesignAssets,
  LaunchDesignContent,
  LaunchDesignFormValues,
  LaunchDesignStyle
} from "./types";
import {
  safeBackgroundPattern,
  safeBorderStyle,
  safeBrandTone,
  safeColor,
  safeDesignStatus,
  safeDesignType,
  safeFormat,
  safeLayoutStyle,
  safeTemplateKey,
  safeTypographyStyle,
  safeVisualStyle
} from "./utils";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function safeString(value: unknown) {
  return String(value || "");
}

function safeNumber(value: unknown) {
  const number = Number(value || 0);
  return Number.isFinite(number) ? number : 0;
}

function clampDimension(value: unknown, fallback: number) {
  const number = Number(value || fallback);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(customCanvasMax, Math.max(customCanvasMin, Math.round(number)));
}

function safeDimension(value: unknown, fallback: number) {
  return clampDimension(value, fallback);
}

function safeContent(value: unknown): LaunchDesignContent {
  const data = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  return {
    headline: safeString(data.headline),
    subheading: safeString(data.subheading),
    body: safeString(data.body),
    featureOne: safeString(data.featureOne),
    featureTwo: safeString(data.featureTwo),
    featureThree: safeString(data.featureThree),
    cta: safeString(data.cta),
    url: safeString(data.url),
    badgeText: safeString(data.badgeText),
    footerText: safeString(data.footerText),
    captionExcerpt: safeString(data.captionExcerpt)
  };
}

function safeStyle(value: unknown): LaunchDesignStyle {
  const data = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  return {
    primaryColor: safeColor(data.primaryColor, "#11100D"),
    secondaryColor: safeColor(data.secondaryColor, "#F7F1E6"),
    accentColor: safeColor(data.accentColor, "#D6B76A"),
    backgroundColor: safeColor(data.backgroundColor, "#FFF8EC"),
    textColor: safeColor(data.textColor, "#111111"),
    layoutStyle: safeLayoutStyle(data.layoutStyle),
    visualStyle: safeVisualStyle(data.visualStyle),
    typographyStyle: safeTypographyStyle(data.typographyStyle),
    brandTone: safeBrandTone(data.brandTone),
    backgroundPattern: safeBackgroundPattern(data.backgroundPattern),
    borderStyle: safeBorderStyle(data.borderStyle)
  };
}

function safeAssets(value: unknown): LaunchDesignAssets {
  const data = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  return {
    logoUrl: safeString(data.logoUrl),
    screenshotUrl: safeString(data.screenshotUrl),
    backgroundImageUrl: safeString(data.backgroundImageUrl),
    iconUrl: safeString(data.iconUrl)
  };
}

export function normalizeLaunchDesign(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): LaunchDesign {
  const data = snapshot.data();
  return {
    id: safeString(data.id || snapshot.id),
    projectId: safeString(data.projectId),
    ownerId: safeString(data.ownerId),
    title: safeString(data.title || "Untitled launch design"),
    designType: safeDesignType(data.designType),
    format: safeFormat(data.format),
    customWidth: safeDimension(data.customWidth, 1200),
    customHeight: safeDimension(data.customHeight, 1200),
    templateKey: safeTemplateKey(data.templateKey),
    status: safeDesignStatus(data.status),
    content: safeContent(data.content),
    style: safeStyle(data.style),
    assets: safeAssets(data.assets),
    linkedCaptionId: safeString(data.linkedCaptionId),
    exportedCount: safeNumber(data.exportedCount),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    lastExportedAt: timestampOrNull(data.lastExportedAt)
  };
}

export function designToFormValues(design: LaunchDesign): LaunchDesignFormValues {
  return {
    designId: design.id,
    projectId: design.projectId,
    ownerId: design.ownerId,
    title: design.title,
    designType: design.designType,
    format: design.format,
    customWidth: design.customWidth,
    customHeight: design.customHeight,
    templateKey: design.templateKey,
    status: design.status,
    content: design.content,
    style: design.style,
    assets: design.assets,
    linkedCaptionId: design.linkedCaptionId,
    exportedCount: design.exportedCount
  };
}

export async function saveLaunchDesign(projectId: string, ownerId: string, values: LaunchDesignFormValues) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const designRef = values.designId
    ? doc(db, "projects", projectId, "launchDesigns", values.designId)
    : doc(collection(db, "projects", projectId, "launchDesigns"));
  const existing = values.designId ? await getDoc(designRef) : null;
  const designId = designRef.id;

  await setDoc(
    designRef,
    {
      id: designId,
      projectId,
      ownerId,
      title: values.title.trim() || "Untitled launch design",
      designType: values.designType,
      format: values.format,
      customWidth: clampDimension(values.customWidth, 1200),
      customHeight: clampDimension(values.customHeight, 1200),
      templateKey: values.templateKey,
      status: values.status || "Saved",
      content: values.content,
      style: values.style,
      assets: values.assets,
      linkedCaptionId: values.linkedCaptionId || "",
      exportedCount: existing?.exists() ? existing.data().exportedCount || 0 : values.exportedCount || 0,
      createdAt: existing?.exists() ? existing.data().createdAt || serverTimestamp() : serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastExportedAt: existing?.exists() ? existing.data().lastExportedAt || null : null
    },
    { merge: true }
  );

  return designId;
}

export async function duplicateLaunchDesign(projectId: string, ownerId: string, design: LaunchDesign) {
  return saveLaunchDesign(projectId, ownerId, {
    title: `${design.title} Copy`,
    projectId,
    ownerId,
    designType: design.designType,
    format: design.format,
    customWidth: design.customWidth,
    customHeight: design.customHeight,
    templateKey: design.templateKey,
    status: "Saved",
    content: design.content,
    style: design.style,
    assets: design.assets,
    linkedCaptionId: design.linkedCaptionId,
    exportedCount: 0
  });
}

export async function archiveLaunchDesign(projectId: string, designId: string) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const designRef = doc(db, "projects", projectId, "launchDesigns", designId);
  const existing = await getDoc(designRef);

  await updateDoc(designRef, {
    status: "Archived",
    customWidth: safeDimension(existing.data()?.customWidth, 1200),
    customHeight: safeDimension(existing.data()?.customHeight, 1200),
    updatedAt: serverTimestamp()
  });
}

export async function incrementLaunchDesignExportCount(projectId: string, designId: string) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const designRef = doc(db, "projects", projectId, "launchDesigns", designId);
  const existing = await getDoc(designRef);

  await updateDoc(designRef, {
    exportedCount: increment(1),
    customWidth: safeDimension(existing.data()?.customWidth, 1200),
    customHeight: safeDimension(existing.data()?.customHeight, 1200),
    lastExportedAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}
