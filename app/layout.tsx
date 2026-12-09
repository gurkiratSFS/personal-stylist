import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";

import { buildRootMetadata } from "@/lib/seo/metadata";

import "./globals.css";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
});

const body = Source_Sans_3({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = buildRootMetadata();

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
        <script src="https://ai-chat-widget-api-dpok.onrender.com/widget.js" data-site-id="plHZop-nl1eQ8eDt" async></script>
      </body>
    </html>
  );
}
