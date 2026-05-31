"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BrandSocialLinks } from "@/lib/brand-vault/types";

const socialFields: Array<{ key: keyof BrandSocialLinks; label: string; placeholder: string; type?: string }> = [
  { key: "website", label: "Website", placeholder: "https://example.com" },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/brand" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@brand" },
  { key: "x", label: "X / Twitter", placeholder: "https://x.com/brand" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/company/brand" },
  { key: "github", label: "GitHub", placeholder: "https://github.com/brand" },
  { key: "productHunt", label: "Product Hunt", placeholder: "https://producthunt.com/products/brand" },
  { key: "discord", label: "Discord", placeholder: "https://discord.gg/invite" },
  { key: "supportEmail", label: "Support email", placeholder: "support@example.com", type: "email" }
];

export function SocialLinksEditor({
  links,
  onChange
}: {
  links: BrandSocialLinks;
  onChange: (links: BrandSocialLinks) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {socialFields.map((field) => (
        <div key={field.key}>
          <Label htmlFor={`social-${field.key}`}>{field.label}</Label>
          <Input
            id={`social-${field.key}`}
            type={field.type || "url"}
            value={links[field.key]}
            onChange={(event) => onChange({ ...links, [field.key]: event.target.value })}
            placeholder={field.placeholder}
          />
        </div>
      ))}
    </div>
  );
}

