import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import SessionTimeoutGuard from "../components/SessionTimeoutGuard";
import MaintenanceGate from "../components/MaintenanceGate";
import PasswordChangeGuard from "../components/PasswordChangeGuard";
import AstaHelpCopilot from "../components/AstaHelpCopilot";
import CookieBanner from "../components/CookieBanner";
import { LanguageProvider } from "../lib/LanguageContext";

export const metadata: Metadata = {
  metadataBase: new URL("https://asta.fantaricccio.it"),
  title: "Fantaricccio FantaAsta Pro | Gestione Asta & Leghe Fantacalcio",
  description:
    "Piattaforma professionale Fantaricccio per aste live, online, buste chiuse e gestione rose Fantacalcio.",
  icons: {
    icon: "/logo.jpeg",
    apple: "/logo.jpeg",
  },
  other: {
    "google-adsense-account": "ca-pub-4558346421479409",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <body className="bg-slate-950 text-slate-100 antialiased">
        <Script
          id="adsense-script"
          async
          strategy="afterInteractive"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4558346421479409"
          crossOrigin="anonymous"
        />
        <LanguageProvider>
          <SessionTimeoutGuard>
            <MaintenanceGate>
              <PasswordChangeGuard>{children}</PasswordChangeGuard>
            </MaintenanceGate>
          </SessionTimeoutGuard>
          <AstaHelpCopilot />
          <CookieBanner />
        </LanguageProvider>
      </body>
    </html>
  );
}