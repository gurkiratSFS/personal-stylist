import Script from "next/script";

import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <Script
        src="https://ai-chat-widget-api-dpok.onrender.com/widget.js"
        data-site-id="XmxUlSNoFOtToQxL"
        strategy="afterInteractive"
      />
    </div>
  );
}
