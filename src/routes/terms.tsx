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
        <section className="space-y-4">
          <h2 className="font-display text-2xl text-foreground">Terms and Conditions</h2>
          <p>
            <strong className="text-foreground">Reservations:</strong> A deposit of 35% is required
            at the time of booking and the balance at least before the tour begins or full
            payment/part payment before treks or safaris arranged on short notice. Special payment
            arrangements can be made directly with the office.
          </p>
          <p>
            <strong className="text-foreground">Cancellation:</strong> Any monies paid will be
            refunded less 35% of the cost and any cost levied by hotels or any additional food
            expenses. <strong className="text-foreground">Rates:</strong> Includes all expenses in
            respect of vehicles or drives as per itinerary/general information. Also includes meals
            on safari and entrance fees to National parks/game reserves.
          </p>
          <p>
            <strong className="text-foreground">Transportation:</strong> Cars, minibuses, 4WD&apos;s,
            coaches or trucks will be provided according to the route and number of clients. The
            right is reserved to employ the services of sub-contractors as appropriate.
            English-speaking drivers/guides are provided.
          </p>
          <p>
            <strong className="text-foreground">Accommodation:</strong> When possible, rooms with a
            private shower are provided. Single rooms are available at an additional cost but cannot
            be guaranteed. Hotels/lodges are named as an indication of category and rooms may be
            reserved at similar hotels and lodges. Accommodation is specific to client&apos;s
            request of budget class, middle class or luxury class, depending on availability.
          </p>
          <p>
            <strong className="text-foreground">Alteration to Tours/Treks:</strong> We reserve the
            right to alter arrangement or cancel the operation of scheduled trek/safari should the
            circumstance necessitate. We also reserve the right to decline or accept or retain any
            person as a member of any tour at any time, in which case an equitable amount will be
            refunded. Prices are based on tariffs and other costs prevailing at the time of printing
            and are subject to change without notice, but a full explanation will be given.
          </p>
          <p>
            <strong className="text-foreground">Liability:</strong> We do not accepts responsibility
            for personal injury, accident, loss while clients are on treks/safari. We advise all
            clients to take out additional insurance cover. Mohakin Travel acts only as agents when
            employing the use of sub contractors and acts as only agents of the passenger/client in
            all matters relating to Hotel/Lodge Accommodation, tours, transport, etc. and shall not
            be liable for injury, delay, loss or damage in any manner. The company&apos;s liability
            to passengers carried in its own vehicle is governed by the laws of the country in which
            the tour takes place and no other country. All claims are subject to jurisdiction of the
            courts of the country in which the action a rise. The company reserves the rights to
            employ sub-contractors for all parts and services.
          </p>
          <p>
            <strong className="text-foreground">NOTE:</strong> All expeditions involve an element of
            personal risk and times can be hazardous nature, Expedition members must accept this
            risk. We are not liable for any loss, damage, Injury, expense, delay or inconvenience
            caused to your baggage as a result, whether directly or indirectly, or any matter or
            whatever nature which is outside our control. All participants are advised to take out
            an insurance policy to cover personal accidents and medical expenses. We can arrange
            this at low cost. The guide reserves the right to withdraw participants from treks,
            safari due to inclement weather, irresponsible behaviors, poor health or any other sound
            reason the guide gives.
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
