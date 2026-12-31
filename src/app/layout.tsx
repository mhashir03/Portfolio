import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { Archivo, Space_Mono } from "next/font/google";
import "./globals.css";
import IntroGate from "./components/IntroGate";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-archivo",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono-sp",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HASHIR",
  description: "Muhammad Hashir is a software engineer in St. Louis. Projects, work and charcoal drawings.",
  metadataBase: new URL("https://www.hashir.fyi"),
  openGraph: {
    title: "Muhammad Hashir, software engineer",
    description: "Projects, work and charcoal drawings.",
    url: "/",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-br-theme="blush"
      className={`${GeistSans.variable} ${archivo.variable} ${spaceMono.variable}`}
    >
      <body className={GeistSans.className}>
        <main className="min-h-screen">
          <IntroGate>{children}</IntroGate>
        </main>
      </body>
    </html>
  );
}
