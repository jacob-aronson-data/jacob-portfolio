import type { Metadata } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.jacobaronson.com"),
  title: {
    default: "Jacob Aronson",
    template: "%s | Jacob Aronson",
  },
  description:
    "I build actionable business dashboards at the Information Lab, and spend my free time tracking sports, music, and Broadway stats.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Jacob Aronson",
    description:
      "I build actionable business dashboards at the Information Lab, and spend my free time tracking sports, music, and Broadway stats.",
    url: "https://www.jacobaronson.com",
    siteName: "Jacob Aronson",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jacob Aronson",
    description:
      "I build actionable business dashboards at the Information Lab, and spend my free time tracking sports, music, and Broadway stats.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={atkinson.variable}>
      <body className="min-h-screen flex flex-col bg-[#f2f4fb] text-[#171a3d] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}