import { CtaBand } from "@/components/marketing/cta-band";
import { FaqSection } from "@/components/marketing/faq-section";
import { HowItWorksFlow } from "@/components/marketing/how-it-works-flow";
import { PageHero } from "@/components/marketing/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { MARKETING_FAQS, PAGE_SEO } from "@/lib/marketing/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { faqPageJsonLd } from "@/lib/seo/structured-data";

export const metadata = buildPageMetadata({
  title: PAGE_SEO.howItWorks.title,
  description: PAGE_SEO.howItWorks.description,
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  return (
    <div>
      <JsonLd data={faqPageJsonLd(MARKETING_FAQS.slice(0, 4))} />
      <PageHero
        eyebrow="How it works"
        title="From first message to a closet that works"
        description="Ask your AI stylist, upload a look, build from pieces you own, then lock color and practice — one Style DNA across every step."
      />

      <HowItWorksFlow />

      <FaqSection
        title="Before you start"
        description="Quick answers on the chatbot, privacy, and what is live today."
        items={MARKETING_FAQS}
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <CtaBand
          title="Ready for step one?"
          description="Create an account — Home opens into chat so you can ask what to wear right away."
          secondaryHref="/features"
          secondaryLabel="Browse features"
        />
      </div>
    </div>
  );
}
