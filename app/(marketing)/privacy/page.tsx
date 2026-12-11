import { PageHero } from "@/components/marketing/page-hero";
import { PAGE_SEO } from "@/lib/marketing/content";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: PAGE_SEO.privacy.title,
  description: PAGE_SEO.privacy.description,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div>
      <PageHero
        eyebrow="Privacy"
        title="Your photos and preferences stay yours"
        description="DAILOOM handles appearance data carefully. This page summarizes how we approach privacy as the product grows."
      />
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-16 text-muted-foreground sm:px-6">
        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">What we collect</h2>
          <p>
            Account details, locale preferences, and photographs you upload for
            styling or grooming guidance. At signup you agree to Terms and this
            Privacy Policy; that account-level agreement covers private storage
            and AI processing for the features you use — we do not ask for a
            separate consent checkbox on each upload.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">How we protect it</h2>
          <p>
            Private storage for personal images, signed access, and row-level
            security so users only reach their own records. Secrets stay on the
            server. Images are processed for the requested feature only and are
            not used to train models.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">Your controls</h2>
          <p>
            You can update preferences and request deletion of personal photos.
            For privacy requests, contact us with “Privacy” in the subject line.
          </p>
        </section>
      </div>
    </div>
  );
}
