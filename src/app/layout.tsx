import type { Metadata } from "next";
import { THEME_SCRIPT } from "@/lib/screen-colors";
import "./globals.css";

export const metadata: Metadata = {
  title: "Second Look",
  description: "Check a message that feels off and get clear next steps.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script below may add data-theme before React hydrates; the DOM wins.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Applies a stored Light or Dark choice before first paint (plan D3). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
