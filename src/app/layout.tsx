import type { Metadata } from "next";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "NutriPlate | Recipe & Nutrition Explorer",
    template: "%s | NutriPlate",
  },
  description:
    "Discover global recipes, inspect real-time ingredient nutrition facts, and build personalized weekly meal plans with NutriPlate.",
  keywords: [
    "recipes",
    "nutrition",
    "meal planner",
    "calories",
    "macronutrients",
    "cooking",
  ],
  openGraph: {
    title: "NutriPlate | Recipe & Nutrition Explorer",
    description:
      "Discover global recipes, inspect real-time ingredient nutrition facts, and build personalized weekly meal plans.",
    type: "website",
    locale: "en_US",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-stone-900">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-emerald-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Navbar user={user} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
