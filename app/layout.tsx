import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";

import { PRODUCT_NAME } from "@/lib/brand";

import "./globals.css";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
});

const body = Source_Sans_3({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: PRODUCT_NAME,
    template: `%s · ${PRODUCT_NAME}`,
  },
  description:
    "AI-powered personal style companion for outfits, grooming, wardrobe, and everyday confidence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full font-body" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
