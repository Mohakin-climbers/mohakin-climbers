import { createFileRoute } from "@tanstack/react-router";
import { Layout, PageHero, meta } from "@/components/site";
import { img } from "@/lib/images";

export const Route = createFileRoute("/terms")({
  head: () =>
    meta(
      "Terms & Conditions — Mohakin Climbers",
      "Terms and conditions, quality guarantee, and high-altitude health and safety guidelines (AMS, HAPE, HACE) for Mohakin Climbers.",
      "/terms",
    ),
  component: Terms,
});

function Terms() {
  return (
    <Layout>
      <PageHero
        image={img.chogoria}
        eyebrow="Expedition Guidelines"
        title="Terms & Conditions"
      />
      <article className="mx-auto max-w-4xl space-y-10 px-6 py-20 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">Quality Guarantee</h2>
          <p>
            Mohakin Climbers / Mohakin Travel is committed to delivering safe, authentic, and
            well-organized mountain expeditions and wildlife safaris across Kenya, Tanzania, and
            East Africa, led by certified guides, porters, and mountain cooks.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">Health and Safety</h2>
          <p>
            Mountains in the world can sometimes be dangerous and hazardous—especially at high
            altitude. It is therefore important to:
          </p>
          <ol className="list-decimal space-y-1.5 pl-6 text-foreground">
            <li>Be well equipped</li>
            <li>Let your expedition leader know your health history</li>
            <li>Have a good communication system</li>
            <li>Have a good basic first aid kit and know how to use it</li>
            <li>Be able to identify mountain illnesses</li>
          </ol>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl text-foreground">
            How to Recognise Altitude Related Illness
          </h2>
          <p>
            At high altitudes the amount of oxygen decreases dramatically. This can result in a
            medical urgency that must be a concern to every hiker.
          </p>

          <div className="rounded-md border border-border bg-card p-5 space-y-2">
            <h3 className="text-base font-bold text-foreground">
              AMS (Acute Mountain Sickness)
            </h3>
            <p>
              <strong>Signs include:</strong> Headache, nausea, fatigue, malaise, loss of appetite,
              and difficulty in sleeping.
            </p>
            <p>
              <strong>Treatment:</strong> Slow down, stay in camps, drink water, and rest while the
              body adjusts to the altitude. If symptoms persist after 48 hours, descend.
            </p>
          </div>

          <div className="rounded-md border border-border bg-card p-5 space-y-2">
            <h3 className="text-base font-bold text-foreground">
              HAPE (High Altitude Pulmonary Oedema)
            </h3>
            <p>
              <strong>Signs include:</strong> Shortened breath during exercise progressing to
              shortened breath while resting, a dry cough deteriorating to frothy sputum, audible
              gurgling (rales) from the chest area, and increased heart and breathing rate.
            </p>
            <p>
              <strong>Treatment:</strong> Descend immediately and seek medical attention. Descending
              is the treatment. It can progress quickly to a point where the patient cannot walk and
              does not improve with rest at the same altitude.
            </p>
          </div>

          <div className="rounded-md border border-border bg-card p-5 space-y-2">
            <h3 className="text-base font-bold text-foreground">
              HACE (High Altitude Cerebral Oedema)
            </h3>
            <p>
              <strong>Signs include:</strong> AMS that progresses to severe headaches, loss of
              co-ordination, slurred speech, irrational behaviour, coma, and death.
            </p>
            <p>
              <strong>Treatment:</strong> Descend immediately. HACE can quickly progress to a
              lethal stage.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">
            Prevention of AMS, HAPE and HACE
          </h2>
          <p>
            Allow 2 nights at 10,000 ft or at higher huts at around 14,000 ft before proceeding
            higher. Increase fluid intake to 4–6 liters per day, avoid extreme physical exertion, and
            eat a light diet rich in carbohydrates. Take symptoms seriously: rest and acclimatize if
            AMS is suspected, and report to a ranger rescue station and descend immediately if HAPE
            or HACE is suspected. Drink plenty of water slowly to allow your body to get used to the
            altitude.
          </p>
        </section>

        <section className="rounded-md border border-border bg-card p-5 text-foreground">
          <h2 className="font-display text-xl">Contact &amp; Legal Notice</h2>
          <p className="mt-2">
            Mohakin Travel · Comfort Street, Nanyuki, Postal Code 10400, Kenya
            <br />
            Phone: +254 708 120 806 · Email:{" "}
            <a href="mailto:mohakinclimbers@gmail.com" className="text-accent underline">
              mohakinclimbers@gmail.com
            </a>
          </p>
        </section>
      </article>
    </Layout>
  );
}
