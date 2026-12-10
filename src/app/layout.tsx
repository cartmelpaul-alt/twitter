import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";

import { AccountNav } from "@/components/account-nav";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Twitter clone",
  description: "A Twitter-like app built with Next.js",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <nav className="flex items-center justify-between border-b border-zinc-200 px-4 py-2 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-lg font-bold">
              Twitter clone
            </Link>
            <Link href="/explore" className="text-sm font-bold hover:underline">
              Explore
            </Link>
          </div>
          <Suspense>
            <AccountNav />
          </Suspense>
        </nav>
        {children}
      </body>
    </html>
  );
}
