import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";

const tight = Inter_Tight({ subsets: ["latin"], variable: "--tight" });

export const metadata: Metadata = { title: "Reel Autopilot", description: "Du reel enregistré au reel publié", manifest: "/manifest.webmanifest?v=3",
  appleWebApp: { capable: true, title: "Autopilot", statusBarStyle: "default" }, robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr" className={tight.variable}><body>{children}</body></html>;
}
