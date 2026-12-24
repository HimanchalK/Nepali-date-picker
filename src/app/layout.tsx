import type { Metadata } from "next";
import { Anek_Devanagari, Geist_Mono, Kalam } from "next/font/google";
import { ThemeProvider } from "@/providers/theme-provider";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

// One family for Latin and Devanagari. Adding the width axis nearly triples it.
const anek = Anek_Devanagari({
  variable: "--font-anek",
  subsets: ["latin", "devanagari"],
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
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: ["nepali date picker", "bikram sambat", "bs calendar", "react date picker", "nepal", "nepali calendar", "nepali fiscal year", "nepal address picker", "nepal province district municipality ward", "nepali rupee input", "lakh crore formatting", "nepali number to words", "nepal phone number input", "nepali form components", "shadcn", "shadcn registry"],
  authors: [{ name: "Himanchal Khatiwada", url: "https://himanchalk.com.np" }],
  // Titles and descriptions of shared links come from each page.
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "./",
    siteName: SITE_NAME,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: SITE_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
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
