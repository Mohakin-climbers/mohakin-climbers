import { createFileRoute } from "@tanstack/react-router";
import { Layout, PageHero, meta } from "@/components/site";
import { img } from "@/lib/images";

export const Route = createFileRoute("/quality-and-safety")({
  head: () =>
    meta(
      "Quality Guarantee & Health and Safety — Mohakin Climbers",
      "Quality guarantee and high-altitude health and safety guidelines (AMS, HAPE, HACE) for Mohakin Climbers.",
      "/quality-and-safety",
    ),
  component: QualityAndSafety,
});

function QualityAndSafety() {
  return (
    <Layout>
      <PageHero
        image={img.chogoria}
        eyebrow="Expedition Standards"
        title="Quality Guarantee & Health and Safety"
      />
      <article className="mx-auto max-w-4xl space-y-10 px-6 py-20 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-3">
          <h2 className="font-display text-2xl text-foreground">Quality Guarantee</h2>
          <p>Mohakine Travel clients can expect the following guarantees to ensure proper service:</p>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              Your guide will introduce himself and your driver, and cover the laid out tour/safari
              itinerary in advance.
            </li>
            <li>
              We will double-check that all gear and supplies are prepared for your custom
              tour/safari.
            </li>
            <li>
              During the tour/safari, we will ensure that your needs are met and you are well cared
              for.
            </li>
            <li>
              We will address any issues that arise out of our control, to give our clients the
              smoothest and most enjoyable adventure possible.
            </li>
            <li>We will ensure the drivers/sub contractors are on time and presentable.</li>
            <li>We will give information about surrounding areas and points of interest.</li>
            <li>Each day, we set time aside to let our clients know what is happening for that day.</li>
            <li>
              At the end of your tour/safari, we will ask for your feedback to ensure the quality of
              our service.
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl text-foreground">Health and Safety</h2>
          <p>
            Mountains in the world can sometimes be dangerous and hazardous – especially in high
            altitude. It is therefore important to:
          </p>
          <ol className="list-decimal space-y-1.5 pl-6 text-foreground">
            <li>Be well equipped</li>
            <li>Let your expedition leader know your health history</li>
            <li>Have good communication system</li>
            <li>Have good basic first aid kit and know how to use it</li>
            <li>Be able to identify mountain illnesses.</li>
          </ol>

          <h3 className="text-lg font-semibold text-foreground">
            HOW TO RECOGNISE ALTITUDE RELATED ILLNESS
          </h3>
          <p>
            At high altitudes the amount of oxygen decreases dramatically. This can result in
            medical urgency that must be a concern to every hiker.
          </p>

          <div className="space-y-2 rounded-md border border-border bg-card p-5">
            <h4 className="font-semibold text-foreground">AMS (Acute Mountain Sickness)</h4>
            <p>
              Signs include: Headache, nausea, fatigue, malaise, loss of appetite and difficulty in
              sleeping.
            </p>
            <p>
              <strong>Treatment:</strong> Slow down, stay in camps, drink water and rest while the
              body adjusts to the altitude. If symptoms persist after 48 hours descend.
            </p>
          </div>

          <div className="space-y-2 rounded-md border border-border bg-card p-5">
            <h4 className="font-semibold text-foreground">
              HAPE (High Altitude Pulmonary Aedema)
            </h4>
            <p>
              Symptoms include: Shortened breath during exercise progressing to shortened breath
              while resting, a dry cough deteriorating to a frothy sputum, audible gurgling (rales)
              from the chest area, increased heart and breathing rate.
            </p>
            <p>
              <strong>Treatment:</strong> Descend immediately and seek medical attention. Descending
              is the treatment. It can progress quickly to a point where the patient cannot walk. It
              doesn&apos;t improve with rest at the same altitude.
            </p>
          </div>

          <div className="space-y-2 rounded-md border border-border bg-card p-5">
            <h4 className="font-semibold text-foreground">
              HACE (High Altitude Cerebral Aedema)
            </h4>
            <p>
              Symptoms include:- Ams that progress to severe headaches, loss of co-ordination,
              slurred speech, irrational behaviour, coma and death.
            </p>
            <p>
              <strong>Treatment:</strong> Descend immediately, Hace can quickly progress to lethal
              stage.
            </p>
          </div>

          <h4 className="font-semibold text-foreground">Prevention of AMS, HAPE and HACE</h4>
          <p>
            Allow 2 nights at 10,000ft or at higher nuts at around 14,000ft Before proceeding higher,
            increase fluid intake to 4-6 liters per day. Avoid extreme physical exertion and eat a
            light diet rich in carbohydrates. Take symptoms seriously. Rest and acclimatize if Ams
            is suspected. Report to ranger rescues station and descend immediately is Hape or Hace
            is suspected.
          </p>
          <p>
            However it is important to drink plenty of water slowly to allow your body get used to
            the altitude.
          </p>
        </section>
      </article>
    </Layout>
  );
}
