import "./globals.css";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import { SITE_CONFIG } from "@/data/portfolio";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://jacob-aronson.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${SITE_CONFIG.name}`,
  description: SITE_CONFIG.heroSentence,
  openGraph: {
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.heroSentence,
    url: siteUrl,
    siteName: SITE_CONFIG.name,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
