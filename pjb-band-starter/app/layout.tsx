import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { InstallPrompt } from "@/components/install-prompt";
import { PwaRegister } from "@/components/pwa-register";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#111fc6",
  colorScheme: "light",
};

export const metadata: Metadata = {
  title: "Prophet Jeremiah Band | Oracle of God",
  description:
    "The official digital home of Prophet Jeremiah Band — Oracle of God. Explore our story, leadership, events, archive and media.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Prophet Jeremiah Band",
  },
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <PwaRegister />
        <InstallPrompt />
      </body>
    </html>
  );
}
