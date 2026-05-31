"use client";

/* eslint-disable @next/next/no-img-element */

import { ImageIcon, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { brandAssetTypes, type BrandAsset, type BrandAssetType } from "@/lib/brand-vault/types";

function makeAssetId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function AssetPreview({ asset }: { asset: BrandAsset }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-[var(--border)] bg-[rgba(236,215,163,0.2)]">
      {asset.url && !failed ? (
        <img
          src={asset.url}
          alt={asset.title || `${asset.type} asset`}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="grid h-full place-items-center text-[var(--gold-deep)]">
          <ImageIcon className="h-7 w-7" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export function AssetUrlEditor({
  assets,
  onChange
}: {
  assets: BrandAsset[];
  onChange: (assets: BrandAsset[]) => void;
}) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [type, setType] = useState<BrandAssetType>("Landing");

  function addAsset() {
    if ((!title.trim() && !url.trim()) || assets.length >= 12) return;

    onChange([
      ...assets,
      {
        id: makeAssetId(),
        title: title.trim() || `${type} asset`,
        url: url.trim(),
        type,
        createdAt: new Date().toISOString()
      }
    ]);
    setTitle("");
    setUrl("");
    setType("Landing");
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-3 lg:grid-cols-[1fr_1fr_11rem_auto] lg:items-end">
        <div>
          <Label htmlFor="asset-title">Asset title</Label>
          <Input
            id="asset-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Homepage preview"
          />
        </div>
        <div>
          <Label htmlFor="asset-url">Asset URL</Label>
          <Input
            id="asset-url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://example.com/screenshot.png"
          />
        </div>
        <div>
          <Label htmlFor="asset-type">Asset type</Label>
          <Select id="asset-type" value={type} onChange={(event) => setType(event.target.value as BrandAssetType)}>
            {brandAssetTypes.map((assetType) => (
              <option key={assetType} value={assetType}>
                {assetType}
              </option>
            ))}
          </Select>
        </div>
        <Button type="button" onClick={addAsset} disabled={assets.length >= 12}>
          Add asset
        </Button>
      </div>
      <p className="rounded-2xl border border-[rgba(185,130,48,0.22)] bg-[rgba(236,187,102,0.12)] p-3 text-sm leading-6 text-[#7a5620]">
        Use public image URLs that allow browser previews. Some hosts block hotlinking or PNG export capture, so keep a backup URL if an image does not appear.
      </p>

      {assets.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--border)] bg-white/38 p-4 text-sm text-[var(--muted)]">
          No assets yet. Add up to 12 screenshot or launch asset URLs for future studio modules.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {assets.map((asset) => (
            <div key={asset.id} className="rounded-[1.25rem] border border-[var(--border)] bg-white/45 p-4">
              <AssetPreview asset={asset} />
              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--foreground)]">{asset.title}</p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--gold-deep)]">
                    {asset.type}
                  </p>
                  <p className="mt-2 break-all text-xs text-[var(--muted)]">{asset.url || "No URL added"}</p>
                </div>
                <button
                  type="button"
                  className="premium-focus rounded-full p-2 text-[var(--muted)] transition hover:bg-[rgba(42,33,22,0.06)] hover:text-[var(--foreground)]"
                  onClick={() => onChange(assets.filter((item) => item.id !== asset.id))}
                  aria-label={`Remove ${asset.title}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
