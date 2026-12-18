import type { Metadata, Viewport } from "next";
import {
  Caveat,
  Cormorant_Garamond,
  Fraunces,
  Geist_Mono,
  Mountains_of_Christmas,
  Outfit,
} from "next/font/google";
import { MusicProvider } from "@/components/MusicProvider";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

const mountains = Mountains_of_Christmas({
  variable: "--font-mountains",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "600"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Secret Santa Game — Free Virtual Gift Exchange",
    template: `%s · ${SITE_NAME}`,
  },
  applicationName: SITE_NAME,
  category: "games",
  formatDetection: { telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#06120d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${fraunces.variable} ${geistMono.variable} ${mountains.variable} ${caveat.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="flex h-full flex-col overflow-hidden bg-zinc-950 text-zinc-100">
        <MusicProvider>{children}</MusicProvider>
      </body>
    </html>
  );
}
