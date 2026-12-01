import { createFileRoute } from "@tanstack/react-router";
import { Layout, PageHero, meta } from "@/components/site";
import { img } from "@/lib/images";

export const Route = createFileRoute("/privacy-policy")({
  head: () =>
    meta(
      "Privacy Policy — Mohakin Climbers",
      "Privacy Policy and data protection information for Mohakin Climbers / Mohakin Travel in Nanyuki, Kenya.",
      "/privacy-policy",
    ),
  component: PrivacyPolicy,
});

function PrivacyPolicy() {
  return (
    <Layout>
      <PageHero
        image={img.highlandTrail}
        eyebrow="Legal & Data Protection"
        title="Privacy Policy"
      />
      <article className="mx-auto max-w-4xl space-y-10 px-6 py-20 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-3">
          <p>
            The protection of your personal data is important to us. We therefore process your data
            exclusively on the basis of the statutory provisions. In our privacy policy, you will
            learn which data is collected as part of our website, what purposes we pursue with it,
            and how you can retain control over your data.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">
            I. Information about us as the responsible party
          </h2>
          <p>Responsible provider of this website in the sense of data protection law is:</p>
          <p className="rounded-md border border-border bg-card p-4 text-foreground">
            <strong>Mohakin Travel / Mohakin Climbers</strong>
            <br />
            Comfort Street, Nanyuki, Postal Code 10400, Kenya
            <br />
            Tel: +254 708 120 806
            <br />
            E-mail:{" "}
            <a href="mailto:mohakinclimbers@gmail.com" className="text-accent underline">
              mohakinclimbers@gmail.com
            </a>
            <br />
            Management / Data Protection Officer: <strong>Mohammed Muthiri Kinyua</strong>
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">
            II. Rights of users and data subjects
          </h2>
          <p>
            With regard to the data processing described in more detail below, users and data
            subjects have the right:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              For confirmation as to whether data relating to you is being processed, for information
              about the data being processed, for further information about data processing, and for
              copies of the data (Art. 15 GDPR);
            </li>
            <li>
              To correct or complete incorrect or incomplete data (Art. 16 GDPR);
            </li>
            <li>
              To immediate deletion of the data concerning you (Art. 17 GDPR), or, alternatively,
              restriction of processing in accordance with Art. 18 GDPR;
            </li>
            <li>
              To receive the data relating to you and provided by you and to transmit this data to
              other providers/responsible parties (Art. 20 GDPR);
            </li>
            <li>
              To complain to the supervisory authority if you believe that the data concerning you
              is being processed in violation of data protection regulations (Art. 77 GDPR);
            </li>
            <li>
              To object to the future processing of data concerning them in accordance with Art. 21
              GDPR, including an objection to data processing for direct advertising.
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl text-foreground">
            III. Information on data processing
          </h2>
          <p>
            Your data processed during the use of our website will be deleted or blocked as soon as
            the purpose of the storage no longer applies and deletion does not conflict with any
            statutory retention obligations.
          </p>

          <h3 className="text-lg font-semibold text-foreground">Server information</h3>
          <p>
            For technical reasons—in particular to ensure a secure and stable Internet presence—data
            is transmitted by your browser to our server log files (browser type/version, operating
            system, referrer URL, pages visited, date/time, and IP address). This storage takes place
            on the legal basis of Art. 6 (1) lit. f) GDPR and is deleted after seven days at the
            latest unless required for evidence purposes.
          </p>

          <h3 className="text-lg font-semibold text-foreground">Cookies</h3>
          <p>
            We use session cookies to make our website user-friendly, effective, and secure (deleted
            when you close your browser). You can prevent or restrict cookies at any time via your
            browser settings, though some website functions may be limited.
          </p>

          <h3 className="text-lg font-semibold text-foreground">Contract processing</h3>
          <p>
            Data provided by you for booking expeditions, treks, or safaris is processed for
            contract execution (Art. 6 (1) lit. b) GDPR) and deleted upon completion subject to
            statutory tax and commercial retention periods.
          </p>

          <h3 className="text-lg font-semibold text-foreground">Contact requests</h3>
          <p>
            If you contact us via the inquiry form, WhatsApp, or email, the data you provide is
            used solely to process and answer your request (Art. 6 (1) lit. b) GDPR) and deleted
            once your request has been answered conclusively.
          </p>

          <h3 className="text-lg font-semibold text-foreground">
            Third-party services (Google Maps, Social Media, CDNs)
          </h3>
          <p>
            Our website integrates Google Maps for directions, links to social media platforms
            (YouTube, Facebook, Instagram), and Content Delivery Networks (such as Google Web Fonts
            and Cloudinary) to deliver fonts and media securely. Please refer to the respective
            providers&apos; privacy policies for details on their data handling.
          </p>
        </section>
      </article>
    </Layout>
  );
}
