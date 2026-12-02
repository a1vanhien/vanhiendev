import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { RootHeadContent } from "@/components/layout/root-head";
import "../globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Admin · Văn Hiến",
  description: "Sign in to manage the portfolio content.",
  robots: { index: false, follow: false },
};

/**
 * The root layout of the login page.
 *
 * The login page sits outside the `[lang]` tree, so it needs its own root
 * layout — hence the shared `themeScript` and font setup.
 */
export default function LoginLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      translate="no"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <RootHeadContent notranslate />
      </head>
      <body className="min-h-dvh bg-bg text-fg antialiased">{children}</body>
    </html>
  );
}
