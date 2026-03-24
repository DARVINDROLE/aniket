import type { Metadata, Viewport } from "next";
import { Playfair_Display, Cormorant_Garamond, Inter } from "next/font/google";
import { Providers } from "./providers";
import ToastContainer from "./components/Toast";
import PremiumLoader from "./components/PremiumLoader";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-headline",
  subsets: ["latin"],
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'serif'],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-subheadline",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'serif'],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'sans-serif'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#f6f3e5',
  userScalable: true,
};

export const metadata: Metadata = {
  title: {
    default: "Tipash Luxuries",
    template: "%s | Tipash Luxuries",
  },
  description: "Premium handcrafted luxury jewelry collection.",
  keywords: ["jewelry", "luxury", "gold", "diamonds", "necklaces", "earrings", "rings", "bracelets"],
  authors: [{ name: "Tipash Luxuries" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Tipash Luxuries",
  },
  icons: {
    icon: [
      { url: "/ChatGPT Image Mar 5, 2026, 03_53_42 PM.png", sizes: "128x128", type: "image/png" },
      { url: "/ChatGPT Image Mar 5, 2026, 03_53_42 PM.png", sizes: "192x192", type: "image/png" },
    ],
    apple: {
      url: "/ChatGPT Image Mar 5, 2026, 03_53_42 PM.png",
      sizes: "180x180",
    },
    other: [
      { url: "/ChatGPT Image Mar 5, 2026, 03_53_42 PM.png", sizes: "192x192", type: "image/png" },
      { url: "/ChatGPT Image Mar 5, 2026, 03_53_42 PM.png", sizes: "512x512", type: "image/png" },
    ],
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" style={{ backgroundColor: '#f6f3e5' }}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=5, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="icon" type="image/png" sizes="32x32" href="/ChatGPT Image Mar 5, 2026, 03_53_42 PM.png" />
        <link rel="icon" type="image/png" sizes="48x48" href="/ChatGPT Image Mar 5, 2026, 03_53_42 PM.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/ChatGPT Image Mar 5, 2026, 03_53_42 PM.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/ChatGPT Image Mar 5, 2026, 03_53_42 PM.png" />
        <link rel="manifest" href="/manifest.json" />
        {/* Preconnect to Google Fonts for faster font loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        suppressHydrationWarning
        className={`${playfair.variable} ${cormorant.variable} ${inter.variable} antialiased`}
        style={{ backgroundColor: '#f6f3e5' }}
      >
        <PremiumLoader />
        <Providers>
          <ToastContainer />
          {children}
        </Providers>
      </body>
    </html>
  );
}
