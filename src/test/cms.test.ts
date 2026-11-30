import { createCmsContentPatch, createDefaultCmsContent, mergeCmsContent } from "@/lib/cms";

describe("CMS content merging", () => {
  it("adds destinations and removes destinations deleted in the CMS", () => {
    const defaults = createDefaultCmsContent();
    const newDestination = {
      name: "Rwenzori Mountains",
      country: "Uganda",
      image: "/uploads/rwenzori.jpg",
      hero: "/uploads/rwenzori.jpg",
      summit: "Margherita Peak",
      interest: "Rwenzori trek",
    };

    const merged = mergeCmsContent(defaults, {
      sites: { rwenzori: newDestination },
      removedSiteKeys: ["mt-kenya"],
    });

    expect(merged.sites["rwenzori"]).toEqual(newDestination);
    expect(merged.sites["mt-kenya"]).toBeUndefined();
    expect(merged.sites["mt-kilimanjaro"]).toEqual(defaults.sites["mt-kilimanjaro"]);
  });

  it("overrides published media and contact details while retaining defaults", () => {
    const defaults = createDefaultCmsContent();
    const [firstMedia] = defaults.media;
    if (!firstMedia) throw new Error("Expected default gallery media.");
    const publishedMedia = [
      { id: "video-1", kind: "video" as const, url: "/uploads/trek.mp4", caption: "Trek" },
    ];

    const merged = mergeCmsContent(defaults, {
      media: publishedMedia,
      removedMediaIds: [firstMedia.id],
      contacts: { email: "hello@mohakin.example" },
    });

    expect(merged.media).toEqual([...defaults.media.slice(1), ...publishedMedia]);
    expect(merged.contacts.email).toBe("hello@mohakin.example");
    expect(merged.contacts.phone).toBe(defaults.contacts.phone);
    expect(merged.itineraries).toEqual(defaults.itineraries);
  });

  it("does not persist bundled media or unchanged destination assets", () => {
    const defaults = createDefaultCmsContent();
    const [firstMedia] = defaults.media;
    if (!firstMedia) throw new Error("Expected default gallery media.");
    const content = {
      ...defaults,
      media: defaults.media.slice(1),
    };

    const patch = createCmsContentPatch(content);

    expect(patch.media).toEqual([]);
    expect(patch.removedMediaIds).toEqual([firstMedia.id]);
    expect(patch.sites).toEqual({});
    expect(patch.itineraries).toEqual({});
  });
});
