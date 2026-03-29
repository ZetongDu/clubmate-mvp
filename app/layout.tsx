import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClubMate | Club Recruitment Matching MVP",
  description:
    "ClubMate is a mobile-first MVP for university club recruitment with lightweight student intake and explainable matching.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
