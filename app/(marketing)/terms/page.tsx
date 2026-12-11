import { PageHero } from "@/components/marketing/page-hero";
import { PAGE_SEO } from "@/lib/marketing/content";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: PAGE_SEO.terms.title,
  description: PAGE_SEO.terms.description,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div>
      <PageHero
        eyebrow="Terms"
        title="Terms of Service"
        description="A plain-language overview of how DAILOOM is offered. Full legal terms will expand as the product reaches public release."
      />
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-16 text-muted-foreground sm:px-6">
        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">Service</h2>
          <p>
            DAILOOM provides style, grooming, and lifestyle guidance.
            It does not provide medical diagnosis or professional legal advice.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">Accounts</h2>
          <p>
            You are responsible for keeping login credentials secure and for
            activity under your account. Creating an account means you accept
            these Terms and our Privacy Policy for the features you use.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">Photos and AI features</h2>
          <p>
            When you upload photos or use analysis tools (outfit review, wardrobe
            categorization, color, grooming, compare, and chat-assisted styling),
            you authorize DAILOOM to store those images privately in your account
            and to process them with AI for the requested feature. Processing is
            for your guidance only. We do not use your images to train models.
            Scores and suggestions describe styling — never attractiveness or
            personal worth.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">Acceptable use</h2>
          <p>
            Do not upload content you lack rights to share, attempt to bypass
            security, or misuse the assistant for harmful purposes.
          </p>
        </section>
      </div>
    </div>
  );
}
