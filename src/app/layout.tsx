import type { Metadata, Viewport } from "next";
import { Figtree, Geist_Mono, Noto_Sans_Devanagari } from "next/font/google";
import { ThemeProvider } from "@/providers/theme-provider";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import { LANGUAGE_SCRIPT } from "@/lib/language-script";
import { THEME_SCRIPT } from "@/lib/themes";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

// Takes over for the letters Figtree does not have.
const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari"],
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
  keywords: ["nepali ui", "nepali date picker", "bikram sambat", "bs calendar", "react date picker", "nepal", "nepali calendar", "nepali fiscal year", "nepal address picker", "nepal province district municipality ward", "nepali rupee input", "lakh crore formatting", "nepali number to words", "nepal phone number input", "nepali form components", "nepali event calendar", "nepal map", "preeti to unicode", "nepali data table", "shadcn", "shadcn registry"],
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

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#b9dcf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f26" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${notoDevanagari.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + LANGUAGE_SCRIPT }} />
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
