import type { Metadata } from "next";
import { Poppins, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/providers/theme-provider";
import "./globals.css";

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-poppins",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Nepali Date Picker | BS Calendar for React",
    template: "%s | Nepali Date Picker",
  },
  description: "A beautiful, accessible Bikram Sambat (BS) date picker component for React and Next.js. Supports date ranges, time selection, dark mode, and more.",
  keywords: ["nepali date picker", "bikram sambat", "bs calendar", "react date picker", "nepal", "nepali calendar"],
  authors: [{ name: "Himanchal Khatiwada" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://nepali-date-picker.vercel.app",
    siteName: "Nepali Date Picker",
    title: "Nepali Date Picker | BS Calendar for React",
    description: "A beautiful, accessible Bikram Sambat (BS) date picker component for React and Next.js.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Nepali Date Picker" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nepali Date Picker | BS Calendar for React",
    description: "A beautiful, accessible Bikram Sambat (BS) date picker for React.",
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
        className={`${poppins.variable} ${geistMono.variable} font-sans antialiased`}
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
