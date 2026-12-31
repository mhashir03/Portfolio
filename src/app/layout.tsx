import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { Archivo } from "next/font/google";
import "./globals.css";
import IntroGate from "./components/IntroGate";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hashir.fyi"),
  title: "Muhammad Hashir, software engineer",
  description: "I build apps that each solve one real problem. Try Tattle, Kira and Ozzy right on the page.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Muhammad Hashir",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "HASHIR in large letters, with an alarm clock, a voice line and a figure made of dots standing on them" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = {
  themeColor: "#F6F0F3",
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
      className={`${GeistSans.variable} ${archivo.variable}`}
    >
      <body className={GeistSans.className}>
        <main className="min-h-screen">
          <IntroGate>{children}</IntroGate>
        </main>
      </body>
    </html>
  );
}
