import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orientation Week 2026 · SIK",
  description:
    "The 24–28 August 2026 orientation schedule for SIK Master's and exchange students, with an importable calendar.",
  icons: {
    icon: "/sik-logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#002d3a",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
