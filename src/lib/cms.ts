import { gallery } from "@/lib/images";
import { mountains, tripItineraries, type Mountain } from "@/lib/catalog";
import type { TripItinerary } from "@/lib/itinerary";

export type CmsMedia = {
  id: string;
  kind: "image" | "video";
  url: string;
  caption: string;
};

export type CmsContacts = {
  phone: string;
  secondaryPhone: string;
  email: string;
  address: string;
  mapQuery: string;
};

export type CmsContent = {
  sites: Record<string, Mountain>;
  removedSiteKeys: string[];
  removedMediaIds: string[];
  itineraries: Record<string, TripItinerary>;
  media: CmsMedia[];
  contacts: CmsContacts;
};

export type CmsContentPatch = Omit<Partial<CmsContent>, "contacts" | "sites"> & {
  sites?: Record<string, Partial<Mountain>>;
  contacts?: Partial<CmsContacts>;
};

export const defaultContacts: CmsContacts = {
  phone: "+254 708 120 806",
  secondaryPhone: "+254 733 340 849",
  email: "mohakinclimbers@gmail.com",
  address: "Comfort Street, off Laikipia Road\nNanyuki, Kenya",
  mapQuery: "Laikipia Road Nanyuki Kenya",
};

export function createDefaultCmsContent(): CmsContent {
  return {
    sites: { ...mountains },
    removedSiteKeys: [],
    removedMediaIds: [],
    itineraries: { ...tripItineraries },
    media: gallery.map((item, index) => ({
      id: `site-media-${index}`,
      kind: "image",
      url: item.src,
      caption: item.caption,
    })),
    contacts: { ...defaultContacts },
  };
}

export function mergeCmsContent(
  base: CmsContent,
  saved: CmsContentPatch | null | undefined,
): CmsContent {
  const sites = { ...base.sites };
  for (const [key, site] of Object.entries(saved?.sites ?? {})) {
    const existing = sites[key];
    if (existing) {
      sites[key] = { ...existing, ...site };
    } else if (isCompleteMountain(site)) {
      sites[key] = site;
    }
  }
  for (const key of saved?.removedSiteKeys ?? []) delete sites[key];
  const removedMediaIds = new Set(saved?.removedMediaIds ?? []);

  return {
    sites,
    removedSiteKeys: saved?.removedSiteKeys ?? base.removedSiteKeys,
    removedMediaIds: saved?.removedMediaIds ?? base.removedMediaIds,
    itineraries: { ...base.itineraries, ...saved?.itineraries },
    media: [...(saved?.media ?? []), ...base.media.filter((item) => !removedMediaIds.has(item.id))],
    contacts: { ...base.contacts, ...saved?.contacts },
  };
}

function isCompleteMountain(site: Partial<Mountain>): site is Mountain {
  return ["name", "country", "image", "hero", "summit", "interest"].every(
    (field) => typeof site[field as keyof Mountain] === "string",
  );
}

export function createCmsContentPatch(content: CmsContent): CmsContentPatch {
  const defaults = createDefaultCmsContent();
  const sites: Record<string, Partial<Mountain>> = {};
  for (const [key, site] of Object.entries(content.sites)) {
    const defaultSite = defaults.sites[key];
    const changed = defaultSite
      ? Object.fromEntries(
          Object.entries(site).filter(
            ([field, value]) =>
              JSON.stringify(value) !== JSON.stringify(defaultSite[field as keyof Mountain]),
          ),
        )
      : site;
    if (Object.keys(changed).length > 0) sites[key] = changed;
  }

  const itineraries: Record<string, TripItinerary> = {};
  for (const [key, itinerary] of Object.entries(content.itineraries)) {
    if (JSON.stringify(itinerary) !== JSON.stringify(defaults.itineraries[key])) {
      itineraries[key] = itinerary;
    }
  }

  const defaultMediaIds = new Set(defaults.media.map((item) => item.id));
  const currentMediaIds = new Set(content.media.map((item) => item.id));
  const contacts = Object.fromEntries(
    Object.entries(content.contacts).filter(
      ([key, value]) => value !== defaults.contacts[key as keyof CmsContacts],
    ),
  );

  return {
    sites,
    removedSiteKeys: content.removedSiteKeys,
    removedMediaIds: defaults.media
      .filter((item) => !currentMediaIds.has(item.id))
      .map((item) => item.id),
    itineraries,
    media: content.media.filter((item) => !defaultMediaIds.has(item.id)),
    contacts,
  };
}

const API_ROOT = (import.meta.env["VITE_API_URL"] || "/api").replace(/\/+$/, "");

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${API_ROOT}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      result && typeof result.error === "string"
        ? result.error
        : `Request failed (${response.status})`;
    throw new Error(message);
  }
  return result as T;
}

export function getPublicCmsContent() {
  return request<CmsContentPatch>("/cms/public");
}

export function loginCmsAdmin(username: string, password: string) {
  return request<{ token: string }>("/cms/admin/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function getAdminCmsContent(token: string) {
  return request<CmsContentPatch>("/cms/admin/content", {}, token);
}

export function saveAdminCmsContent(token: string, content: CmsContent) {
  return request<CmsContentPatch>(
    "/cms/admin/content",
    { method: "PUT", body: JSON.stringify(createCmsContentPatch(content)) },
    token,
  );
}

export async function uploadCmsMedia(token: string, file: File) {
  const form = new FormData();
  form.append("file", file);
  const uploaded = await request<{ url: string; kind: CmsMedia["kind"] }>(
    "/cms/admin/upload",
    { method: "POST", body: form },
    token,
  );
  return {
    ...uploaded,
    url: new URL(uploaded.url, new URL(`${API_ROOT}/`, window.location.origin)).toString(),
  };
}
