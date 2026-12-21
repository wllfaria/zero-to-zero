import type { Metadata } from "next";
import { geistSans, geistMono, siteMetadata } from "../lib/site-metadata";
import { Footer } from "../components/footer";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";

export const metadata: Metadata = siteMetadata;

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark:bg-gray-950 dark`}
    >
      <Analytics />
      <body className="min-h-full flex flex-col">
        {children}
        <Footer />
      </body>
    </html>
  );
}
