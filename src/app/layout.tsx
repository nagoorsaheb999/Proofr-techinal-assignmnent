import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Proofr Outreach — Indian Startup Founder Matching & Safe Cold Emailing",
  description:
    "Zero-API-key cold-emailing and founder outreach workspace tailored for Indian startups, inspired by Mapped.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">{children}</body>
    </html>
  );
}
