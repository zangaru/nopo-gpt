import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NoPo-GPT",
  description: "AI 기반 노포 큐레이션 서비스",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
