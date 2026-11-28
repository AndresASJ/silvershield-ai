import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Second Look",
  description: "Check a message that feels off and get clear next steps.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
