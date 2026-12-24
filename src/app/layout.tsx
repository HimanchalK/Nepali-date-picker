import type { Metadata } from "next";
import { Anek_Devanagari, Geist_Mono, Kalam } from "next/font/google";
import { ThemeProvider } from "@/providers/theme-provider";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// One family for Latin and Devanagari; the width axis gives the poster numerals.
const anek = Anek_Devanagari({
  variable: "--font-anek",
  subsets: ["latin", "devanagari"],
  axes: ["wdth"],
});

// Handwriting in both scripts, for anything a person would fill in by pen.
const kalam = Kalam({
  variable: "--font-kalam",
  subsets: ["latin", "devanagari"],
  weight: ["400", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // "./" is the address of the current page.
  alternates: { canonical: "./" },
  title: {
    default: "Nepali Date Picker for shadcn/ui",
    template: "%s | Nepali Date Picker",
  },
  description: "A Bikram Sambat (BS) calendar and date picker for shadcn/ui, styled after the Nepali wall patro.",
  keywords: ["nepali date picker", "bikram sambat", "bs calendar", "react date picker", "nepal", "nepali calendar", "shadcn", "shadcn registry"],
  authors: [{ name: "Himanchal Khatiwada", url: "https://himanchalk.com.np" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "./",
    siteName: "Nepali Date Picker",
    title: "Nepali Date Picker for shadcn/ui",
    description: "A Bikram Sambat (BS) calendar and date picker for shadcn/ui, styled after the Nepali wall patro.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Nepali Date Picker" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nepali Date Picker for shadcn/ui",
    description: "A Bikram Sambat (BS) calendar and date picker for shadcn/ui, styled after the Nepali wall patro.",
    images: ["/og-image.png"],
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
    <html
      lang="en"
      className={`${anek.variable} ${geistMono.variable} ${kalam.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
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
