import "./globals.css";
import type { Metadata, Viewport } from "next";
import { DM_Sans, Geist } from "next/font/google";

const dm = DM_Sans({ subsets: ["latin"], variable: "--dm" });
const geist = Geist({ subsets: ["latin"], variable: "--geist" });

export const metadata: Metadata = { title: "Reel Autopilot", description: "Du reel enregistré au reel publié", manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" }, appleWebApp: { capable: true, title: "Autopilot", statusBarStyle: "black" }, robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0a0a0a", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr" className={`${dm.variable} ${geist.variable}`}><body>{children}</body></html>;
}
