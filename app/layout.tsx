import type { Metadata } from "next";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { AuthProvider } from "@/components/providers/auth-provider";
import "./globals.css";

const metadataBase = new URL(process.env.NEXT_PUBLIC_APP_URL || "https://launchforge.mhhorizon.com");
const googleSiteVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
const gaId = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: "LaunchForge — Launch Toolkit for Indie Builders",
    template: "%s | LaunchForge"
  },
  description:
    "Prepare launch checklists, create announcement assets, manage captions, and publish update pages from one premium dashboard.",
  icons: {
    icon: "/launchforge-logo.png",
    apple: "/launchforge-logo.png"
  },
  openGraph: {
    title: "LaunchForge — Launch Toolkit for Indie Builders",
    description:
      "Prepare launch checklists, create announcement assets, manage captions, and publish update pages from one premium dashboard.",
    siteName: "LaunchForge",
    type: "website",
    url: "/",
    images: [
      {
        url: "/launchforge-og.png",
        width: 1200,
        height: 630,
        alt: "LaunchForge by MH Horizon"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "LaunchForge — Launch Toolkit for Indie Builders",
    description:
      "Prepare, package, publish, and track product launches from one premium dashboard.",
    images: ["/launchforge-og.png"]
  },
  verification: googleSiteVerification ? { google: googleSiteVerification } : undefined
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
        <GoogleAnalytics gaId={gaId} />
      </body>
    </html>
  );
}
