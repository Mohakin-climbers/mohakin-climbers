import { useEffect, useMemo, useRef, useState } from "react";
import { Header } from "../components/site";
import {
  createDefaultCmsContent,
  getAdminCmsContent,
  loginCmsAdmin,
  mergeCmsContent,
  saveAdminCmsContent,
  uploadCmsMedia,
} from "../lib/cms";
import { useCms } from "../context/useCms";
import { mountains, safaris, treks } from "../lib/catalog";

// ── Security: token stored in sessionStorage only (not localStorage).
//   Session is cleared on tab close. No token is ever written to the DOM.
const TOKEN_KEY = "mohakin_cms_token";

const fieldClass =
  "w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm outline-none focus:border-ring";
const buttonClass =
  "rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60";
const dangerButtonClass =
  "rounded-full bg-destructive px-5 py-2.5 text-sm font-bold text-destructive-foreground transition hover:bg-destructive/90";

const tabs = [
  { id: "sites", label: "Destinations" },
  { id: "itineraries", label: "Itineraries" },
  { id: "media", label: "Photos & Videos" },
  { id: "contacts", label: "Contact Details" },
];

const tripOptions = [
  ...treks.map((trip) => ({ id: trip.slug, label: `${trip.name} · Trek` })),
  ...safaris.map((trip) => ({ id: trip.slug, label: `${trip.name} · Safari` })),
];

// ── XSS-safe output: sanitize text before rendering as HTML ──
function sanitizeText(value) {
  if (typeof value !== "string") return "";
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ── Validate a URL looks like an https:// or /relative path ──
function isAllowedUrl(url) {
  if (!url) return true; // empty is fine
  try {
    const u = new URL(url, window.location.origin);
    return u.protocol === "https:" || u.protocol === "http:" || url.startsWith("/");
  } catch {
    return url.startsWith("/"); // relative paths OK
  }
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function splitParagraphs(value) {
  return value
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

// ── Allowed image/video MIME types ───────────────────────────
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];
const MAX_FILE_MB = 100;

// ── Gallery image picker for destination image fields ─────────
function ImagePicker({ value, onChange, media }) {
  const [open, setOpen] = useState(false);
  const images = media.filter((m) => m.kind === "image");
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://… or pick from gallery →"
          className={fieldClass}
        />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="shrink-0 rounded-md border border-input bg-card px-3 py-2.5 text-xs font-semibold hover:bg-muted"
        >
          {open ? "Close" : "Pick"}
        </button>
      </div>
      {open && (
        <div className="mt-2 grid max-h-56 grid-cols-4 gap-2 overflow-y-auto rounded-md border border-border bg-muted/40 p-2">
          {images.length === 0 && (
            <p className="col-span-4 py-4 text-center text-xs text-muted-foreground">
              Upload photos in the Photos &amp; Videos tab first.
            </p>
          )}
          {images.map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.caption}
              onClick={() => { onChange(item.url); setOpen(false); }}
              className={`overflow-hidden rounded border-2 transition ${value === item.url ? "border-primary" : "border-transparent hover:border-primary/50"}`}
            >
              <img src={item.url} alt={item.caption} className="aspect-square w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Admin() {
  const { refresh } = useCms();
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false);
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [content, setContent] = useState(null);
  const [activeTab, setActiveTab] = useState("sites");
  const [siteKey, setSiteKey] = useState("mt-kenya");
  const [newSite, setNewSite] = useState({
    id: "",
    name: "",
    country: "",
    summit: "",
    interest: "",
    image: "",
    hero: "",
    intro: "",
    about: "",
    parks: "",
  });
  const [tripKey, setTripKey] = useState(tripOptions[0]?.id ?? "");
  const [mediaForm, setMediaForm] = useState({ kind: "image", url: "", caption: "" });
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const fileInputRef = useRef(null);

  const [loginError, setLoginError] = useState("");
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Auto-dismiss notices after 5 s
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(id);
  }, [notice]);

  useEffect(() => {
    const savedToken = window.sessionStorage.getItem(TOKEN_KEY);
    if (!savedToken) {
      setReady(true);
      return;
    }
    getAdminCmsContent(savedToken)
      .then((saved) => {
        setContent(mergeCmsContent(createDefaultCmsContent(), saved));
        setToken(savedToken);
      })
      .catch((loadError) => {
        window.sessionStorage.removeItem(TOKEN_KEY);
        setLoginError(getErrorMessage(loadError));
      })
      .finally(() => setReady(true));
  }, []);

  const allTripOptions = useMemo(() => {
    const dynamic = [];
    for (const [key, site] of Object.entries(content?.sites ?? {})) {
      if (site?.interest?.toLowerCase().includes("safari")) {
        dynamic.push({ id: key, label: `${site.name} · Safari` });
      } else if (Array.isArray(site?.routes)) {
        for (const r of site.routes) {
          if (r?.slug && r?.name) {
            dynamic.push({ id: r.slug, label: `${r.name} · ${site.name} Route` });
          }
        }
      }
    }
    return [...tripOptions, ...dynamic];
  }, [content?.sites]);

  const currentSite = content?.sites?.[siteKey];
  const currentItinerary = content?.itineraries?.[tripKey] ?? {
    days: [],
    extraSections: [],
  };
  const selectedTripLabel = useMemo(
    () => allTripOptions.find((trip) => trip.id === tripKey)?.label ?? tripKey,
    [allTripOptions, tripKey],
  );

  // ── Login ─────────────────────────────────────────────────
  async function handleLogin(event) {
    event.preventDefault();
    setLoginError("");

    // Client-side: soft lockout after 10 failed attempts
    if (loginAttempts >= 10) {
      setLoginError(
        "Too many failed attempts. Please refresh the page and try again after a few minutes.",
      );
      return;
    }

    try {
      const { token: nextToken } = await loginCmsAdmin(
        credentials.username,
        credentials.password,
      );
      const saved = await getAdminCmsContent(nextToken);
      setContent(mergeCmsContent(createDefaultCmsContent(), saved));
      window.sessionStorage.setItem(TOKEN_KEY, nextToken);
      setToken(nextToken);
      setCredentials({ username: "", password: "" });
      setLoginAttempts(0);
    } catch (loginRequestError) {
      setLoginAttempts((prev) => prev + 1);
      setLoginError(getErrorMessage(loginRequestError));
    }
  }

  function logout() {
    window.sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setContent(null);
    setNotice("");
    setError("");
    setCredentials({ username: "", password: "" });
    window.history.replaceState(null, "", "/admin");
    window.location.replace("/admin");
  }

  // Auto-logout after 1 minute of inactivity or when screen turns off / tab is hidden
  useEffect(() => {
    if (!token) return;
    let timerId;
    const resetTimer = () => {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        logout();
      }, 60 * 1000);
    };
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        logout();
      }
    };
    const events = ["mousemove", "keydown", "mousedown", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    document.addEventListener("visibilitychange", handleVisibility);
    resetTimer();
    return () => {
      clearTimeout(timerId);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [token]);

  // ── Publish ───────────────────────────────────────────────
  async function publish(nextContent = content) {
    if (!token || !nextContent) return;
    setSaving(true);
    setNotice("");
    setError("");
    try {
      const saved = await saveAdminCmsContent(token, nextContent);
      setContent(mergeCmsContent(createDefaultCmsContent(), saved));
      await refresh();
      setNotice("✅ Changes published to the website.");
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  }

  // ── Destinations ──────────────────────────────────────────
  function updateSite(field, value) {
    setContent((current) => ({
      ...current,
      sites: {
        ...current.sites,
        [siteKey]: { ...current.sites[siteKey], [field]: value },
      },
    }));
  }

  function addSite() {
    const id = newSite.id
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!id || !newSite.name) {
      setError("New destination needs an ID and a name.");
      return;
    }
    if (content?.sites?.[id]) {
      setError(`A destination with the ID "${id}" already exists.`);
      return;
    }
    // Validate image URLs
    if (newSite.image && !isAllowedUrl(newSite.image)) {
      setError("Image URL must be a valid https:// link or a /relative path.");
      return;
    }
    if (newSite.hero && !isAllowedUrl(newSite.hero)) {
      setError("Hero URL must be a valid https:// link or a /relative path.");
      return;
    }
    setContent((current) => ({
      ...current,
      removedSiteKeys: current.removedSiteKeys.filter((k) => k !== id),
      sites: {
        ...current.sites,
        [id]: {
          id,
          name: newSite.name,
          country: newSite.country,
          summit: newSite.summit,
          interest: newSite.interest,
          image: newSite.image,
          hero: newSite.hero,
          intro: splitParagraphs(newSite.intro),
          about: splitParagraphs(newSite.about),
          ...(newSite.parks ? { parks: Number(newSite.parks) || 1 } : {}),
        },
      },
    }));
    setSiteKey(id);
    setNewSite({ id: "", name: "", country: "", summit: "", interest: "", image: "", hero: "", intro: "", about: "", parks: "" });
    setError("");
  }

  function removeSite(key) {
    if (!confirm(`Remove destination "${key}"? This cannot be undone after publishing.`)) return;
    setContent((current) => {
      const sites = { ...current.sites };
      delete sites[key];
      return {
        ...current,
        sites,
        removedSiteKeys: [...(current.removedSiteKeys ?? []), key],
      };
    });
    const remaining = Object.keys(content.sites).filter((k) => k !== key);
    if (remaining.length > 0) setSiteKey(remaining[0]);
  }

  // ── Itineraries ───────────────────────────────────────────
  function updateDay(dayIndex, field, value) {
    setContent((current) => {
      const days = [...(current.itineraries?.[tripKey]?.days ?? [])];
      const updated = { ...days[dayIndex], [field]: value };
      // Keep data clean — remove legacy `description` if paragraphs is being set
      if (field === "paragraphs") delete updated.description;
      if (field === "description") delete updated.paragraphs;
      days[dayIndex] = updated;
      return {
        ...current,
        itineraries: {
          ...current.itineraries,
          [tripKey]: { ...(current.itineraries?.[tripKey] ?? {}), days },
        },
      };
    });
  }

  function addDay() {
    setContent((current) => {
      const days = [...(current.itineraries?.[tripKey]?.days ?? [])];
      days.push({
        label: `Day ${days.length + 1}`,
        title: "",
        paragraphs: [],
        elevation: "",
        distance: "",
        duration: "",
      });
      return {
        ...current,
        itineraries: {
          ...current.itineraries,
          [tripKey]: { ...(current.itineraries?.[tripKey] ?? {}), days },
        },
      };
    });
  }

  function removeDay(dayIndex) {
    setContent((current) => {
      const days = (current.itineraries?.[tripKey]?.days ?? []).filter((_, i) => i !== dayIndex);
      return {
        ...current,
        itineraries: {
          ...current.itineraries,
          [tripKey]: { ...(current.itineraries?.[tripKey] ?? {}), days },
        },
      };
    });
  }

  // ── Media / file upload ───────────────────────────────────
  function handleFileSelect(event) {
    setFileError("");
    const file = event.target.files?.[0];
    if (!file) { setSelectedFile(null); return; }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setFileError("Choose a JPG, PNG, WebP, GIF, AVIF, MP4, WebM, or MOV file.");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setFileError(`File must be under ${MAX_FILE_MB} MB.`);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setSelectedFile(file);
  }

  async function addMedia() {
    if (!token) return;
    setError("");

    if (!selectedFile && !mediaForm.url.trim()) {
      setError("Choose a file to upload, or enter a media URL.");
      return;
    }
    if (!mediaForm.caption.trim()) {
      setError("Please add a caption for the media item.");
      return;
    }
    if (!selectedFile && mediaForm.url && !isAllowedUrl(mediaForm.url)) {
      setError("Media URL must be a valid https:// link.");
      return;
    }

    setUploading(true);
    try {
      let url = mediaForm.url.trim();
      let kind = mediaForm.kind;

      if (selectedFile) {
        const uploaded = await uploadCmsMedia(token, selectedFile);
        url = uploaded.url;
        kind = uploaded.kind;
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }

      const item = {
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        kind,
        url,
        caption: mediaForm.caption.trim().slice(0, 500),
      };

      setContent((current) => ({
        ...current,
        media: [item, ...current.media],
      }));
      setMediaForm({ kind: "image", url: "", caption: "" });
    } catch (uploadError) {
      setError(getErrorMessage(uploadError));
    } finally {
      setUploading(false);
    }
  }

  // ── Contacts ──────────────────────────────────────────────
  function updateContact(field, value) {
    setContent((current) => ({
      ...current,
      contacts: { ...current.contacts, [field]: value },
    }));
  }

  // ── Render ────────────────────────────────────────────────
  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground animate-pulse">Loading…</p>
      </div>
    );
  }

  // ── Login screen ──────────────────────────────────────────
  if (!token) {
    return (
      <>
        <Header />
        <main className="flex min-h-screen items-center justify-center bg-background p-4">
          <div className="w-full max-w-sm">
            <div className="mb-8 text-center">
              <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-2xl">
                🔐
              </div>
              <h1 className="text-2xl font-bold">Admin Sign In</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Mohakin Climbers — Website Management
              </p>
            </div>

            <form
              onSubmit={handleLogin}
              className="rounded-xl border border-border bg-card p-6 shadow-sm"
              autoComplete="off"
            >
              {loginError && (
                <div
                  role="alert"
                  className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  {loginError}
                </div>
              )}

              <label className="mb-4 block space-y-1.5 text-sm font-semibold">
                Username
                <input
                  type="text"
                  value={credentials.username}
                  onChange={(e) =>
                    setCredentials((c) => ({ ...c, username: e.target.value.slice(0, 100) }))
                  }
                  className={`${fieldClass} mt-1`}
                  autoComplete="username"
                  required
                  disabled={loginAttempts >= 10}
                />
              </label>

              <label className="mb-6 block space-y-1.5 text-sm font-semibold">
                Password
                <div className="relative mt-1">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={credentials.password}
                    onChange={(e) =>
                      setCredentials((c) => ({ ...c, password: e.target.value }))
                    }
                    className={`${fieldClass} pr-10`}
                    autoComplete="current-password"
                    required
                    disabled={loginAttempts >= 10}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                    tabIndex={-1}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={loginAttempts >= 10}
                className={`${buttonClass} w-full`}
              >
                Sign in
              </button>
            </form>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              Admin access only · Session expires after 8 hours
            </p>
          </div>
        </main>
      </>
    );
  }

  // ── Admin dashboard ───────────────────────────────────────
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 pt-28 pb-12 sm:px-6">
        {/* Header bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Website Management</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Mohakin Climbers · Admin Dashboard
            </p>
          </div>
          <button onClick={logout} className={dangerButtonClass}>
            Sign out
          </button>
        </div>

        {/* Global notices */}
        {notice && (
          <div
            role="status"
            className="mb-6 rounded-md border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm font-medium text-green-700 dark:text-green-400"
          >
            {notice}
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
            <button onClick={() => setError("")} className="ml-4 font-semibold underline text-xs">
              Dismiss
            </button>
          </div>
        )}

        {/* Tabs */}
        <nav className="mb-6 flex gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap rounded-md px-4 py-2 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="space-y-6">
          {/* ── DESTINATIONS ── */}
          {activeTab === "sites" && content && (
            <section className="rounded-lg border border-border bg-card p-5 sm:p-7">
              <div className="mb-6">
                <h2 className="text-2xl font-bold">Destinations</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Edit trek and safari destination cards shown on the website.
                </p>
              </div>

              {/* Destination cards list */}
              <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Object.keys(content.sites).map((key) => {
                  const site = content.sites[key];
                  return (
                    <div
                      key={key}
                      className={`relative overflow-hidden rounded-lg border-2 transition cursor-pointer ${siteKey === key ? "border-primary" : "border-border hover:border-primary/50"}`}
                      onClick={() => setSiteKey(key)}
                    >
                      {site.image && (
                        <img
                          src={site.image}
                          alt={site.name}
                          className="h-24 w-full object-cover"
                        />
                      )}
                      {!site.image && (
                        <div className="flex h-24 items-center justify-center bg-muted text-xs text-muted-foreground">
                          No image
                        </div>
                      )}
                      <div className="p-2">
                        <p className="truncate text-sm font-semibold">{site.name}</p>
                        <p className="text-xs text-muted-foreground">{site.country}</p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeSite(key); }}
                        className="absolute right-1.5 top-1.5 rounded bg-destructive/90 px-1.5 py-0.5 text-xs font-bold text-white hover:bg-destructive"
                      >
                        ✕ Remove
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Edit selected destination */}
              {currentSite && (
                <>
                  <div className="mb-3 rounded-md bg-muted/50 px-4 py-2 text-sm font-semibold">
                    Editing: <span className="text-primary">{currentSite.name}</span>
                  </div>
                  <div className="mb-8 grid gap-4 sm:grid-cols-2">
                    {[
                      ["name", "Display Name"],
                      ["country", "Country"],
                      ["summit", "Summit / Highlight"],
                      ["interest", "Type (e.g. Trek / Safari / Forest)"],
                    ].map(([field, label]) => (
                      <label key={field} className="space-y-1.5 text-sm font-semibold">
                        {label}
                        <input
                          value={currentSite[field] ?? ""}
                          onChange={(e) => updateSite(field, e.target.value)}
                          className={fieldClass}
                        />
                      </label>
                    ))}
                    {currentSite.interest?.toLowerCase().includes("safari") && (
                      <label className="space-y-1.5 text-sm font-semibold">
                        Number of Parks
                        <input
                          type="number"
                          min={1}
                          value={currentSite.parks ?? ""}
                          onChange={(e) => updateSite("parks", e.target.value ? Number(e.target.value) : "")}
                          placeholder="e.g. 2"
                          className={fieldClass}
                        />
                      </label>
                    )}

                    {/* Image pickers */}
                    <label className="space-y-1.5 text-sm font-semibold">
                      Card Image
                      <ImagePicker
                        value={currentSite.image ?? ""}
                        onChange={(v) => updateSite("image", v)}
                        media={content.media}
                      />
                    </label>
                    <label className="space-y-1.5 text-sm font-semibold">
                      Hero / Banner Image
                      <ImagePicker
                        value={currentSite.hero ?? ""}
                        onChange={(v) => updateSite("hero", v)}
                        media={content.media}
                      />
                    </label>

                    {[
                      ["intro", "Introduction (blank line = new paragraph)"],
                      ["about", "About section (blank line = new paragraph)"],
                    ].map(([field, label]) => (
                      <label key={field} className="space-y-1.5 text-sm font-semibold sm:col-span-2">
                        {label}
                        <textarea
                          rows={5}
                          value={
                            Array.isArray(currentSite[field])
                              ? currentSite[field].join("\n\n")
                              : (currentSite[field] ?? "")
                          }
                          onChange={(e) => updateSite(field, e.target.value.split("\n\n"))}
                          className={fieldClass}
                        />
                      </label>
                    ))}

                    {!currentSite.interest?.toLowerCase().includes("safari") && (
                      <div className="sm:col-span-2 rounded-lg border border-border p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-sm font-bold">Trek Routes</h3>
                            <p className="text-xs text-muted-foreground">
                              Routes appear on this mountain&apos;s page with Itinerary &amp; Customize buttons, and show up in the Itineraries tab.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const existing = Array.isArray(currentSite.routes) ? currentSite.routes : [];
                              updateSite("routes", [
                                ...existing,
                                {
                                  slug: `${siteKey}-route-${existing.length + 1}`,
                                  name: "",
                                  route: "",
                                  tagline: "",
                                  duration: "",
                                  start: "",
                                  end: "",
                                },
                              ]);
                            }}
                            className="rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground hover:bg-secondary/80"
                          >
                            + Add route
                          </button>
                        </div>
                        {(Array.isArray(currentSite.routes) ? currentSite.routes : []).map((r, rIdx) => (
                          <div key={rIdx} className="grid gap-2 rounded border border-dashed border-border p-3 sm:grid-cols-2">
                            {[
                              ["slug", "Route Slug (unique ID)"],
                              ["name", "Route Name"],
                              ["route", "Route Summary"],
                              ["duration", "Duration (e.g. 5 Days, 4 Nights)"],
                              ["start", "Start Point"],
                              ["end", "End Point"],
                            ].map(([rf, rLabel]) => (
                              <label key={rf} className="space-y-1 text-xs font-semibold">
                                {rLabel}
                                <input
                                  value={r[rf] ?? ""}
                                  onChange={(e) => {
                                    const next = [...(currentSite.routes ?? [])];
                                    next[rIdx] = { ...next[rIdx], [rf]: e.target.value };
                                    updateSite("routes", next);
                                  }}
                                  className={fieldClass}
                                />
                              </label>
                            ))}
                            <div className="sm:col-span-2 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  const next = (currentSite.routes ?? []).filter((_, i) => i !== rIdx);
                                  updateSite("routes", next);
                                }}
                                className="text-xs font-semibold text-destructive hover:underline"
                              >
                                Remove route
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              <button disabled={saving} onClick={() => void publish()} className={buttonClass}>
                {saving ? "Publishing…" : "Publish destination changes"}
              </button>
              <p className="mt-2 text-xs text-muted-foreground">
                ⚠️ Click <strong>Publish</strong> to save changes to the website.
              </p>

              {/* Add new destination */}
              <details className="mt-10">
                <summary className="cursor-pointer text-sm font-semibold text-primary hover:underline">
                  + Add a new destination
                </summary>
                <div className="mt-4 grid gap-4 rounded-lg border border-dashed border-border p-4 sm:grid-cols-2">
                  {[
                    ["id", "Slug ID (e.g. mt-longonot) *"],
                    ["name", "Name *"],
                    ["country", "Country"],
                    ["summit", "Summit / Highlight"],
                    ["interest", "Type (Trek / Safari / etc.)"],
                  ].map(([field, label]) => (
                    <label key={field} className="space-y-1.5 text-sm font-semibold">
                      {label}
                      <input
                        value={newSite[field]}
                        onChange={(e) => setNewSite((s) => ({ ...s, [field]: e.target.value }))}
                        className={fieldClass}
                      />
                    </label>
                  ))}
                  {newSite.interest?.toLowerCase().includes("safari") && (
                    <label className="space-y-1.5 text-sm font-semibold">
                      Number of Parks
                      <input
                        type="number"
                        min={1}
                        value={newSite.parks}
                        onChange={(e) => setNewSite((s) => ({ ...s, parks: e.target.value }))}
                        placeholder="e.g. 2"
                        className={fieldClass}
                      />
                    </label>
                  )}

                  {/* Image pickers in add form */}
                  <label className="space-y-1.5 text-sm font-semibold">
                    Card Image — pick from gallery or paste URL
                    <ImagePicker
                      value={newSite.image}
                      onChange={(v) => setNewSite((s) => ({ ...s, image: v }))}
                      media={content.media}
                    />
                  </label>
                  <label className="space-y-1.5 text-sm font-semibold">
                    Hero Image — pick from gallery or paste URL
                    <ImagePicker
                      value={newSite.hero}
                      onChange={(v) => setNewSite((s) => ({ ...s, hero: v }))}
                      media={content.media}
                    />
                  </label>

                  {["intro", "about"].map((field) => (
                    <label key={field} className="space-y-1.5 text-sm font-semibold sm:col-span-2">
                      {field.charAt(0).toUpperCase() + field.slice(1)}
                      <textarea
                        rows={4}
                        value={newSite[field]}
                        onChange={(e) => setNewSite((s) => ({ ...s, [field]: e.target.value }))}
                        className={fieldClass}
                      />
                    </label>
                  ))}
                  <div className="sm:col-span-2">
                    <button onClick={addSite} className={buttonClass}>
                      Add destination
                    </button>
                  </div>
                </div>
              </details>
            </section>
          )}

          {/* ── ITINERARIES ── */}
          {activeTab === "itineraries" && content && (
            <section className="rounded-lg border border-border bg-card p-5 sm:p-7">
              <div className="mb-6">
                <h2 className="text-2xl font-bold">Itineraries</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Edit day-by-day itineraries for each trek and safari.
                </p>
              </div>

              <label className="mb-6 block text-sm font-semibold">
                Trip:
                <select
                  value={tripKey}
                  onChange={(e) => setTripKey(e.target.value)}
                  className={`${fieldClass} mt-1 max-w-sm`}
                >
                  {allTripOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <p className="mb-4 text-sm font-semibold text-muted-foreground">
                {selectedTripLabel} — {currentItinerary.days.length} day
                {currentItinerary.days.length !== 1 ? "s" : ""}
              </p>

              <div className="space-y-4">
                {currentItinerary.days.map((day, dayIndex) => (
                  <details
                    key={dayIndex}
                    className="rounded-lg border border-border p-4"
                    open={dayIndex === 0}
                  >
                    <summary className="flex cursor-pointer items-center justify-between font-semibold">
                      <span>
                        {day.label || `Day ${dayIndex + 1}`}
                        {day.title ? ` — ${day.title}` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); removeDay(dayIndex); }}
                        className="text-xs font-semibold text-destructive hover:underline"
                      >
                        Remove
                      </button>
                    </summary>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {[
                        ["label", "Day label (e.g. Day 1)"],
                        ["title", "Title"],
                        ["elevation", "Elevation"],
                        ["distance", "Distance"],
                        ["duration", "Duration"],
                      ].map(([field, label]) => (
                        <label key={field} className="space-y-1 text-sm font-semibold">
                          {label}
                          <input
                            value={day[field] ?? ""}
                            onChange={(e) => updateDay(dayIndex, field, e.target.value)}
                            className={fieldClass}
                          />
                        </label>
                      ))}
                      <label className="space-y-1 text-sm font-semibold sm:col-span-2">
                        Description (each blank line = new paragraph)
                        <textarea
                          rows={6}
                          value={
                            Array.isArray(day.paragraphs)
                              ? day.paragraphs.join("\n\n")
                              : (day.description ?? "")
                          }
                          onChange={(e) => {
                            updateDay(dayIndex, "paragraphs", e.target.value.split("\n\n"));
                          }}
                          className={fieldClass}
                        />
                      </label>
                    </div>
                  </details>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={addDay} className={`${buttonClass} bg-secondary text-secondary-foreground hover:bg-secondary/80`}>
                  + Add day
                </button>
                <button disabled={saving} onClick={() => void publish()} className={buttonClass}>
                  {saving ? "Publishing…" : "Publish itinerary"}
                </button>
              </div>
            </section>
          )}

          {/* ── PHOTOS & VIDEOS ── */}
          {activeTab === "media" && content && (
            <section className="rounded-lg border border-border bg-card p-5 sm:p-7">
              <div className="mb-6">
                <h2 className="text-2xl font-bold">Photos & Videos</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Upload images/videos or add a URL. Uploaded files are stored securely on
                  Cloudinary (or local disk in dev mode).
                </p>
              </div>

              {/* Upload form */}
              <div className="mb-8 grid gap-4 rounded-lg border border-dashed border-border p-5 sm:grid-cols-2">
                <h3 className="text-base font-semibold sm:col-span-2">Add new media</h3>

                {/* File picker */}
                <label className="space-y-1.5 text-sm font-semibold sm:col-span-2">
                  Upload a file (JPG, PNG, WebP, GIF, AVIF, MP4, WebM, MOV — max {MAX_FILE_MB} MB)
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ALLOWED_IMAGE_TYPES.join(",")}
                    onChange={handleFileSelect}
                    className="mt-1 block w-full text-sm text-muted-foreground file:mr-4 file:rounded-full file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-sm file:font-semibold hover:file:bg-primary/20"
                  />
                  {fileError && (
                    <span className="mt-1 block text-xs text-destructive">{fileError}</span>
                  )}
                  {selectedFile && (
                    <span className="mt-1 block text-xs text-green-600">
                      Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(1)} MB)
                    </span>
                  )}
                </label>

                {/* OR: manual URL */}
                <label className="space-y-1.5 text-sm font-semibold sm:col-span-2">
                  — or enter a media URL (https://)
                  <input
                    type="url"
                    value={selectedFile ? "" : mediaForm.url}
                    onChange={(e) => {
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                      setMediaForm((f) => ({ ...f, url: e.target.value }));
                    }}
                    placeholder="https://res.cloudinary.com/…"
                    disabled={!!selectedFile}
                    className={fieldClass}
                  />
                </label>

                <label className="space-y-1.5 text-sm font-semibold">
                  Type
                  <select
                    value={mediaForm.kind}
                    onChange={(e) => setMediaForm((f) => ({ ...f, kind: e.target.value }))}
                    className={fieldClass}
                    disabled={!!selectedFile}
                  >
                    <option value="image">Photo</option>
                    <option value="video">Video</option>
                  </select>
                </label>

                <label className="space-y-1.5 text-sm font-semibold">
                  Caption *
                  <input
                    value={mediaForm.caption}
                    onChange={(e) => setMediaForm((f) => ({ ...f, caption: e.target.value.slice(0, 500) }))}
                    placeholder="Short description…"
                    className={fieldClass}
                    maxLength={500}
                  />
                </label>

                <div className="sm:col-span-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => void addMedia()}
                    className={buttonClass}
                  >
                    {uploading ? "Uploading…" : "Add to gallery"}
                  </button>
                </div>
              </div>

              {/* Gallery grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {content.media.map((item) => (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-md border border-border"
                  >
                    {item.kind === "video" ? (
                      <video
                        src={item.url}
                        controls
                        preload="metadata"
                        className="aspect-video w-full bg-primary/5 object-cover"
                      />
                    ) : (
                      <img
                        src={item.url}
                        alt={sanitizeText(item.caption)}
                        loading="lazy"
                        className="aspect-video w-full object-cover"
                      />
                    )}
                    <div className="flex items-start justify-between gap-3 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{item.caption}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.kind === "video" ? "Video" : "Photo"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setContent((current) => ({
                            ...current,
                            media: current.media.filter((m) => m.id !== item.id),
                          }))
                        }
                        className="shrink-0 text-sm font-semibold text-destructive hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {content.media.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No media yet. Add photos and videos above.
                </p>
              )}

              <button
                disabled={saving}
                onClick={() => void publish()}
                className={`${buttonClass} mt-6`}
              >
                {saving ? "Publishing…" : "Publish gallery"}
              </button>
              <p className="mt-2 text-xs text-muted-foreground">
                ⚠️ Click <strong>Publish gallery</strong> to make photos live on the website.
              </p>
            </section>
          )}

          {/* ── CONTACTS ── */}
          {activeTab === "contacts" && content && (
            <section className="rounded-lg border border-border bg-card p-5 sm:p-7">
              <div className="mb-6">
                <h2 className="text-2xl font-bold">Public Contact Details</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  These details appear on the contact page. Inquiry emails are still delivered
                  via the configured SMTP/Resend service.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ["phone", "Main phone"],
                  ["secondaryPhone", "Alternative phone"],
                  ["email", "Public email address"],
                  ["mapQuery", "Map search query"],
                ].map(([field, label]) => (
                  <label key={field} className="space-y-1.5 text-sm font-semibold">
                    {label}
                    <input
                      value={content.contacts[field] ?? ""}
                      onChange={(e) => updateContact(field, e.target.value.slice(0, 254))}
                      className={fieldClass}
                    />
                  </label>
                ))}
                <label className="space-y-1.5 text-sm font-semibold sm:col-span-2">
                  Address
                  <textarea
                    rows={3}
                    value={content.contacts.address ?? ""}
                    onChange={(e) => updateContact("address", e.target.value.slice(0, 500))}
                    className={fieldClass}
                  />
                </label>
              </div>
              <button
                disabled={saving}
                onClick={() => void publish()}
                className={`${buttonClass} mt-6`}
              >
                {saving ? "Publishing…" : "Publish contact details"}
              </button>
            </section>
          )}
        </div>
      </main>
    </>
  );
}

export default Admin;
