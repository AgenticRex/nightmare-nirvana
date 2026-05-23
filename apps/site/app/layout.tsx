import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nightmare / Nirvana",
  description: "Adversarial cognition middleware for AI agents.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
