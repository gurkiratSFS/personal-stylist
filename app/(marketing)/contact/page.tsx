import { CtaBand } from "@/components/marketing/cta-band";
import { PageHero } from "@/components/marketing/page-hero";
import { PAGE_SEO } from "@/lib/marketing/content";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: PAGE_SEO.contact.title,
  description: PAGE_SEO.contact.description,
  path: "/contact",
});

const CONTACT_CHANNELS = [
  {
    title: "Product feedback",
    body: "Tell us what would make outfit feedback, wardrobe try-on, or daily practice more useful. Include the module name when you can.",
  },
  {
    title: "Privacy requests",
    body: "Account access, photo deletion, or data questions — put “Privacy” in the subject line so we prioritize correctly.",
  },
  {
    title: "Press & partnerships",
    body: "Retailers, creators, and press — introduce yourself with a short brief and what you’re hoping to explore.",
  },
  {
    title: "Support timing",
    body: "We read every message. Most replies land within a few business days; privacy requests get faster triage.",
  },
] as const;

export default function ContactPage() {
  return (
    <div>
      <PageHero
        eyebrow="Contact"
        title="Talk with the DAILOOM team"
        description="Questions about the product, privacy, or partnerships — we read every message."
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-8">
          <h2 className="font-display text-2xl">Email</h2>
          <p className="mt-3 text-muted-foreground">
            Reach us at{" "}
            <a
              href="mailto:hello@personalstylist.app"
              className="text-foreground underline-offset-4 hover:underline"
            >
              hello@personalstylist.app
            </a>
            . For privacy requests, include “Privacy” in the subject line.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {CONTACT_CHANNELS.map((channel) => (
              <div key={channel.title} className="rounded-xl bg-mist p-4">
                <p className="text-sm font-medium">{channel.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {channel.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        <section className="mt-12 space-y-4">
          <h2 className="font-display text-2xl tracking-tight">
            Before you write
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
            <li>
              Bug reports: note the page URL, what you expected, and what you
              saw.
            </li>
            <li>
              Account issues: use the same email as your DAILOOM login when
              possible.
            </li>
            <li>
              Partnership pitches: keep it short — audience, offer, and why it
              fits Style DNA.
            </li>
          </ul>
        </section>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <CtaBand
          title="Prefer to explore first?"
          description="Create a free account and try the live modules — then email us with sharper feedback."
          secondaryHref="/features"
          secondaryLabel="View features"
        />
      </div>
    </div>
  );
}
