import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Suspense } from "react";

import "./globals.css";

import Sidebar from "@/components/sidebar";
import Header from "@/components/header";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export const metadata: Metadata = {
  title: {
    default: "OneAtlas — AI Model Intelligence",
    template: "%s | OneAtlas",
  },
  description:
    "Discover, compare and evaluate AI models, pricing, providers and benchmarks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${geist.variable} antialiased`}>

        {/* Sidebar with Suspense boundary */}

        <Suspense
          fallback={
            <div
              className="fixed left-0 top-0 hidden h-screen
              w-64 border-r border-slate-800
              bg-[#0d1320] lg:block"
            />
          }
        >
          <Sidebar />
        </Suspense>

        {/* Main application layout */}

        <div className="min-h-screen lg:ml-64">

          <Header />

          <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
            {children}
          </main>

        </div>

      </body>
    </html>
  );
}