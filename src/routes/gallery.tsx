import { createFileRoute } from "@tanstack/react-router";
import { gallery, img } from "@/lib/images";
import { useCms } from "@/context/useCms";
import { Layout, PageHero, meta } from "@/components/site";

export const Route = createFileRoute("/gallery")({
  head: () => meta("Gallery — Mohakin Climbers", "Photos from Mount Kenya, Kilimanjaro, Kenyan safaris and Mohakin Foundation programs.", "/gallery"),
  component: Gallery,
});

function Gallery() {
  const { content } = useCms();
  const media =
    content?.media ??
    gallery.map((item, index) => ({
      id: `site-media-${index}`,
      kind: "image" as const,
      url: item.src,
      caption: item.caption,
    }));

  return (
    <Layout>
      <PageHero image={img.highlandTrail} eyebrow="Gallery" title="Moments from the mountains and the wild." />
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {media.map((item) => (
            <figure key={item.id} className="mb-4 break-inside-avoid">
              {item.kind === "video" ? (
                <video
                  src={item.url}
                  controls
                  preload="metadata"
                  aria-label={item.caption}
                  className="w-full rounded-sm"
                />
              ) : (
                <img
                  src={item.url}
                  alt={item.caption}
                  loading="lazy"
                  className="w-full rounded-sm"
                />
              )}
              <figcaption className="mt-2 text-xs text-muted-foreground">{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </Layout>
  );
}
