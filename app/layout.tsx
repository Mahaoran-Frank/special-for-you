import type { Metadata } from "next";
import { invitationConfig } from "../config/invitation";
import "./globals.css";

export const metadata: Metadata = {
  title: invitationConfig.site.title,
  description: invitationConfig.site.description,
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: invitationConfig.site.title,
    description: invitationConfig.site.description,
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: invitationConfig.site.title,
    description: invitationConfig.site.description,
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={invitationConfig.site.language}>
      <body>{children}</body>
    </html>
  );
}
