import type { Metadata } from "next";
import { Sora, IBM_Plex_Sans, IBM_Plex_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-ibm-plex-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-ibm-plex-sans-arabic",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "EuclidPro",
  description: "A generalized training, competency, compliance, assessment, and certification platform.",
};

const criticalFallbackCss = `
:where(html,body){margin:0;min-height:100%;overflow-x:hidden;background:#050914;color:#fff;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
:where(*,*::before,*::after){box-sizing:border-box}
:where(img,svg,canvas,video){max-width:100%}
:where(button,input,select,textarea){font:inherit}
:where(.euclid-logo-mark){position:relative;width:min(34vw,420px);min-width:180px;max-width:420px;aspect-ratio:1}
:where(.euclid-logo-magnetic){position:relative;width:100%;height:100%}
:where(.euclid-logo-image){object-fit:contain}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} ${ibmPlexSansArabic.variable} h-full antialiased`}
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: criticalFallbackCss }} />
      </head>
      <body className="min-h-full flex flex-col bg-bg-base text-text-primary">
        {children}
      </body>
    </html>
  );
}
