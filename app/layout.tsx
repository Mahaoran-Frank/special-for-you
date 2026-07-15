import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "给特别的你",
  description: "有件事想认真，但又不想太严肃地问你。",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "给特别的你",
    description: "有件事想认真，但又不想太严肃地问你。",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "给特别的你",
    description: "有件事想认真，但又不想太严肃地问你。",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
