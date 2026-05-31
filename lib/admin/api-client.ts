"use client";

import type { User } from "firebase/auth";

export async function adminApiRequest(path: string, user: User | null, body: Record<string, unknown>) {
  if (!user) throw new Error("Please sign in as an admin.");
  const token = await user.getIdToken();
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`
    },
    body: JSON.stringify(body)
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string; message?: string; errorMessage?: string };
  if (!response.ok) throw new Error(data.errorMessage || data.error || data.message || "Admin action failed.");
  return data;
}
