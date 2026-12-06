import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { SITE_URL } from "@/lib/config";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "dabba — your box, ready to print",
  description: "Enter your product size and logo. Get a print-ready box PDF with every cut and fold worked out.",
  appleWebApp: { capable: true, title: "dabba", statusBarStyle: "default" },
  openGraph: { title: "dabba — your box, ready to print", siteName: "dabba", locale: "en_IN", type: "website" },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
