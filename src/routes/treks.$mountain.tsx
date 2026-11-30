import { createFileRoute, Link } from "@tanstack/react-router";
import { mountains, treks } from "@/lib/catalog";
import { Layout, PageHero, TrekCard, meta } from "@/components/site";
import { useCms } from "@/context/useCms";

export const Route = createFileRoute("/treks/$mountain")({
  loader: ({ params }) => {
    const m = mountains[params.mountain as keyof typeof mountains];
    return { key: params.mountain, site: m };
  },
  head: ({ loaderData }) =>
    loaderData
      ? meta(
          `${loaderData.site?.name ?? "Trekking Destination"} Trekking Routes — Mohakin Climbers`,
          loaderData.site?.intro && loaderData.site.intro.length <= 160
            ? `Every guided ${loaderData.site.name} adventure with Mohakin Climbers — ${loaderData.site.intro}`
            : `Explore guided treks across East Africa with Mohakin Climbers.`,
          `/treks/${loaderData.key}`,
        )
      : { meta: [{ title: "Mountain not found" }, { name: "robots", content: "noindex" }] },
  component: Mountain,
});

function Mountain() {
  const { key, site: defaultSite } = Route.useLoaderData();
  const { content } = useCms();
  const m = content?.sites[key] ?? defaultSite;
  const cmsRoutes = Array.isArray((m as unknown as { routes?: typeof treks })?.routes)
    ? ((m as unknown as { routes: typeof treks }).routes).map((r) => ({ ...r, mountain: key as keyof typeof mountains }))
    : [];
  const list = [...cmsRoutes, ...treks.filter((t) => t.mountain === key)];
  if (!m && !content) {
    return <main className="flex min-h-screen items-center justify-center">Loading destination…</main>;
  }
  if (!m) {
    return (
      <Layout>
        <section className="mx-auto max-w-3xl px-6 py-32 text-center">
          <h1 className="text-4xl">Destination not found</h1>
          <Link to="/treks" className="mt-6 inline-block text-accent">Explore all destinations</Link>
        </section>
      </Layout>
    );
  }
  return (
    <Layout>
      <PageHero image={m.hero} eyebrow={`${m.country} · Mountain Expedition`} title={m.name}>
        <p className="mt-5 max-w-xl text-lg opacity-90">{m.intro ?? `The mountain has more than one way in. ${list.length} routes to ${m.summit}.`}</p>
      </PageHero>
      <section className="mx-auto max-w-6xl px-6 py-24">
        <h2 className="mb-10 text-4xl">Find your way up.</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {list.map((t) => <TrekCard key={t.slug} trek={t} />)}
        </div>
        <Link to="/contact" className="mt-14 inline-block rounded-sm bg-primary px-6 py-3 font-bold text-primary-foreground">Talk to Mohakin</Link>
      </section>
    </Layout>
  );
}
