"use client";

import { updateProfile as updateFirebaseProfile } from "firebase/auth";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { ProfileAvatar } from "@/components/shared/profile-avatar";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { mapFirebaseError, missingFirebaseConfigError } from "@/lib/firebase/errors";

function normalizeImageUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export function ProfileImageCard() {
  const { user, profile, refreshProfile } = useAuth();
  const displayName = profile?.name || user?.displayName || "LaunchForge User";
  const email = profile?.email || user?.email || "";
  const googlePhoto = user?.photoURL || "";
  const currentPhoto = profile?.photoURL || googlePhoto || "";
  const [photoUrl, setPhotoUrl] = useState(currentPhoto);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  const photoSourceLabel = useMemo(() => {
    if (!currentPhoto) return "Initials fallback";
    if (googlePhoto && currentPhoto === googlePhoto) return "Google account photo";
    return "Custom profile image";
  }, [currentPhoto, googlePhoto]);

  async function savePhoto(nextUrl: string) {
    if (!user) return;

    const normalized = normalizeImageUrl(nextUrl);
    if (normalized === null) {
      setMessage({ type: "error", text: "Use a valid http:// or https:// image URL." });
      return;
    }

    const db = getFirebaseDb();
    if (!db) {
      setMessage({ type: "error", text: mapFirebaseError(missingFirebaseConfigError()) });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const nextPhoto = normalized || googlePhoto || null;
      await updateDoc(doc(db, "users", user.uid), {
        photoURL: nextPhoto,
        updatedAt: serverTimestamp()
      });
      await updateFirebaseProfile(user, { photoURL: nextPhoto });
      await refreshProfile();
      setPhotoUrl(nextPhoto || "");
      setMessage({ type: "success", text: "Profile image updated." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return null;
  }

  return (
    <section className="rounded-[1.6rem] border border-[var(--border)] bg-white/58 p-6 shadow-[0_20px_60px_rgba(42,33,22,0.07)]">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <ProfileAvatar src={currentPhoto} name={displayName} email={email} className="h-16 w-16 text-lg" />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Profile image</p>
            <h2 className="mt-1 truncate font-display text-3xl font-semibold text-[var(--foreground)]">{displayName}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{photoSourceLabel}</p>
          </div>
        </div>
        {googlePhoto ? (
          <Button type="button" variant="secondary" onClick={() => savePhoto(googlePhoto)} disabled={saving}>
            Use Google photo
          </Button>
        ) : null}
      </div>

      <div className="mt-6 grid gap-2">
        <label htmlFor="profile-photo-url" className="text-sm font-semibold text-[var(--foreground)]">
          Custom image URL
        </label>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <input
            id="profile-photo-url"
            type="url"
            value={photoUrl}
            onChange={(event) => setPhotoUrl(event.target.value)}
            placeholder="https://example.com/profile.jpg"
            className="premium-focus min-h-12 rounded-full border border-[var(--border)] bg-white/72 px-4 text-sm text-[var(--foreground)] outline-none"
          />
          <Button type="button" onClick={() => savePhoto(photoUrl)} disabled={saving}>
            {saving ? "Saving..." : "Save image"}
          </Button>
        </div>
        <p className="text-xs leading-5 text-[var(--muted)]">
          LaunchForge uses your Google account photo by default. For a custom image, paste a direct public http/https image URL. File uploads are not added in this beta setting.
        </p>
      </div>

      {message ? (
        <Alert variant={message.type} className="mt-5">
          {message.text}
        </Alert>
      ) : null}
    </section>
  );
}
