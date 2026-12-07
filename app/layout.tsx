import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import { ScrollReveal } from "@/components/ScrollReveal";
import { TopNav } from "@/components/TopNav";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["500", "700"],
  style: ["normal", "italic"],
});

// Figma uses Source Serif Pro; Source Serif 4 is its successor on Google Fonts.
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
};

// Runs before first paint: opt in to scroll-reveal animations unless the visitor prefers reduced motion.
const revealScript = `if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("reveal");`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the inline script adds a class to <html> before React hydrates.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${sourceSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: revealScript }} />
      </head>
      <body className="min-h-dvh overflow-x-clip">
        <TopNav />
        <ScrollReveal />
        {children}
      </body>
    </html>
  );
}
