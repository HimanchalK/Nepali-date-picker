import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/providers/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Nepali Date Picker for shadcn/ui",
    template: "%s | Nepali Date Picker",
  },
  description: "The shadcn/ui calendar and date picker in Bikram Sambat (BS). Install with the shadcn CLI.",
  keywords: ["nepali date picker", "bikram sambat", "bs calendar", "react date picker", "nepal", "nepali calendar", "shadcn", "shadcn registry"],
  authors: [{ name: "Himanchal Khatiwada" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://nepali-date-picker.vercel.app",
    siteName: "Nepali Date Picker",
    title: "Nepali Date Picker for shadcn/ui",
    description: "The shadcn/ui calendar and date picker in Bikram Sambat (BS).",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Nepali Date Picker" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nepali Date Picker for shadcn/ui",
    description: "The shadcn/ui calendar and date picker in Bikram Sambat (BS).",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.svg", media: "(prefers-color-scheme: light)" },
      { url: "/favicon-dark.svg", media: "(prefers-color-scheme: dark)" },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
