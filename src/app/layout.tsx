import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import { env } from "@/lib/env";
import { cn } from "@/utils/cn";
import "./globals.css";

const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Next.js Starter",
    template: "%s | Next.js Starter",
  },
  description: "Production-ready Next.js starter with pnpm, TypeScript, and Tailwind CSS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn(geistMono.variable, "bg-background font-mono antialiased")}>
        {children}
      </body>
    </html>
  );
}
