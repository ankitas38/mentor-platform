// web/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import ThemeInit from "@/components/ThemeInit";
import ProfileMenu from "@/components/ProfileMenu";
export const metadata: Metadata = {
  title: "Mentor Platform",
  description: "1-on-1 mentor and student live coding sessions",
  };
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>
        <ThemeInit />
        <ProfileMenu />
        {children}
      </body>
    </html>
  );
}