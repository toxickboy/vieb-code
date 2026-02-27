import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InternHub – Find Your Dream Internship",
  description:
    "Browse, apply, and track internships at top companies. A complete internship management platform for students and admins.",
  keywords: "internship, placement, student, jobs, technology",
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
