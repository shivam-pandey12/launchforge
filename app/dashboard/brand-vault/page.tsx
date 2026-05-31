import type { Metadata } from "next";
import { BrandVaultIndexClient } from "@/components/brand-vault/brand-vault-index-client";

export const metadata: Metadata = {
  title: "Brand Vault"
};

export default function BrandVaultPage() {
  return <BrandVaultIndexClient />;
}

