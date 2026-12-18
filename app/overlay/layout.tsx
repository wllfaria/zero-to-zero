import type { Metadata } from "next";
import { geistSans, geistMono, siteMetadata } from "../lib/site-metadata";
import "../globals.css";

export const metadata: Metadata = siteMetadata;

export default function OverlayLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="bg-transparent">{children}</body>
    </html>
  );
}
