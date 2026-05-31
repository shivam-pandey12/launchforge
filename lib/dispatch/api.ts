"use client";

import type { User } from "firebase/auth";
import type { DispatchPostFormValues, PublicSettingsFormValues } from "@/lib/dispatch/types";

type DispatchApiResponse<T> = {
  ok?: boolean;
  data?: T;
  errorCode?: string;
  errorMessage?: string;
};

async function dispatchApiRequest<T>(user: User | null, path: string, body: Record<string, unknown>) {
  if (!user) throw new Error("Please sign in before using Dispatch.");
  const token = await user.getIdToken();
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`
    },
    body: JSON.stringify(body)
  });
  const data = (await response.json().catch(() => ({}))) as DispatchApiResponse<T>;
  if (!response.ok || data.ok === false) {
    throw new Error(data.errorMessage || "Dispatch action failed.");
  }
  return data.data as T;
}

export function savePublicSettings(
  user: User | null,
  projectId: string,
  settings: PublicSettingsFormValues
) {
  return dispatchApiRequest<{ publicSlug: string; repairedCounts: { pageRepaired: boolean; postsSynced: number; postsRemoved: number } }>(
    user,
    "/api/dispatch/settings/save",
    { projectId, settings }
  );
}

export function saveDispatchPost(user: User | null, projectId: string, post: DispatchPostFormValues) {
  return dispatchApiRequest<{ postId: string; slug: string }>(user, "/api/dispatch/posts/save", { projectId, post });
}

export function publishDispatchPost(user: User | null, projectId: string, input: { postId?: string; post?: DispatchPostFormValues }) {
  return dispatchApiRequest<{ postId: string; slug: string; repairedCounts: { pageRepaired: boolean; postsSynced: number; postsRemoved: number } }>(
    user,
    "/api/dispatch/posts/publish",
    { projectId, ...input }
  );
}

export function unpublishDispatchPost(user: User | null, projectId: string, postId: string) {
  return dispatchApiRequest<{ postId: string; repairedCounts: { pageRepaired: boolean; postsSynced: number; postsRemoved: number } }>(
    user,
    "/api/dispatch/posts/unpublish",
    { projectId, postId }
  );
}

export function archiveDispatchPost(user: User | null, projectId: string, postId: string) {
  return dispatchApiRequest<{ postId: string; repairedCounts: { pageRepaired: boolean; postsSynced: number; postsRemoved: number } }>(
    user,
    "/api/dispatch/posts/archive",
    { projectId, postId }
  );
}

export function duplicateDispatchPost(user: User | null, projectId: string, postId: string) {
  return dispatchApiRequest<{ postId: string; slug: string }>(user, "/api/dispatch/posts/duplicate", { projectId, postId });
}

export function repairPublicDispatch(user: User | null, projectId: string) {
  return dispatchApiRequest<{ repairedCounts: { pageRepaired: boolean; postsSynced: number; postsRemoved: number } }>(
    user,
    "/api/dispatch/public/repair",
    { projectId }
  );
}
