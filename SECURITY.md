# Security Setup Guide — Mohakin Climbers

This document describes every security measure implemented in this project and the steps required to activate them on a new deployment.

---

## 1. Environment Variables & Secret Management

All secrets live in `server/.env` (never committed — it is in `.gitignore`).

### Required variables

| Variable | Purpose | How to generate |
|---|---|---|
| `JWT_SECRET` | Signs user session tokens | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CMS_JWT_SECRET` | Signs **admin** CMS tokens (separate from users) | Same command — use a **different** value |
| `CMS_ADMIN_USERNAME` | Admin login username | Choose any string |
| `CMS_ADMIN_PASSWORD_HASH` | bcrypt hash of admin password | `node scripts/hash-password.mjs YourStrongPassword` |

> **Never store a plain-text password.** Only the bcrypt hash goes in `.env`.

### Optional but strongly recommended

| Variable | Purpose |
|---|---|
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | Secure CDN storage for uploaded images/videos |
| `DATABASE_URL` | PostgreSQL (required in production) |
| `ALLOWED_ORIGINS` | CORS allowlist — comma-separated HTTPS origins |
| `NODE_ENV=production` | Disables debug output, enables HSTS |

---

## 2. Password Hashing

- All passwords (admin and user) are hashed with **bcrypt, cost factor 12**.
- Plain-text passwords are **never stored or logged**.
- Admin login uses `crypto.timingSafeEqual` to compare usernames — prevents timing-based enumeration.
- User login runs bcrypt even on unknown emails to prevent timing attacks.

**To set up the admin password:**

```bash
node scripts/hash-password.mjs "YourVeryStrongPassword123!"
# Copy the output hash into server/.env → CMS_ADMIN_PASSWORD_HASH
```

---

## 3. Admin Route Protection

- The `/api/cms/admin/*` routes require a valid **CMS JWT** signed with `CMS_JWT_SECRET`.
- Token payload contains `{ role: "mohakin-cms-admin" }` — any other role is rejected with 403.
- Tokens expire after **8 hours**.
- The frontend stores the token in `sessionStorage` only (cleared on tab close, never in `localStorage`).
- The admin login route is **rate-limited** to 10 attempts per 15 minutes per IP.

---

## 4. HTTP Security Headers (Helmet)

All responses include:

| Header | Value / Effect |
|---|---|
| `Content-Security-Policy` | Restricts scripts, styles, images, frames to known safe origins |
| `X-Frame-Options: DENY` | Prevents clickjacking via iframe embedding |
| `X-Content-Type-Options: nosniff` | Blocks MIME-type sniffing |
| `Strict-Transport-Security` | Forces HTTPS for 1 year (production only) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `X-XSS-Protection` | Legacy XSS filter header |
| No `X-Powered-By` | Hides Express version |

---

## 5. Rate Limiting

| Endpoint group | Limit |
|---|---|
| All `/api` routes | 300 requests / 15 min / IP |
| `POST /api/cms/admin/login` | **10 requests / 15 min / IP** |
| `POST /api/users/register` and `/login` | 20 requests / 15 min / IP |
| `POST /api/cms/admin/upload` | 30 uploads / hour / IP |

---

## 6. Input Sanitization & XSS Prevention

### Server-side
- **All string values** in CMS content are run through `deepSanitize()` before being persisted to the database or JSON file.
- Sanitization strips `<`, `>`, `javascript:`, and `on*=` patterns.
- Booking and review fields are sanitized individually with length caps.
- Email fields are validated with a regex and lowercased.
- Gallery item URLs are validated — `javascript:` and `data:` URIs are rejected.

### Frontend (Admin panel)
- File uploads are **type-checked** (`ALLOWED_IMAGE_TYPES`) and **size-limited** (100 MB) in the browser before the file is sent.
- Media URLs entered manually are validated with `isAllowedUrl()` — only `https://` and relative `/` paths are allowed.
- All captions are sliced to 500 characters.
- Text rendered from stored data uses React's default JSX escaping (no `dangerouslySetInnerHTML`).
- A `sanitizeText()` helper escapes output when it must be placed in `alt` attributes.

---

## 7. Cloudinary — Secure Media Storage

> **Why Cloudinary?** Uploaded files should never be served from the same process that handles your API. Cloudinary provides:
> - Automatic HTTPS delivery via CDN
> - Files are not in your git repo or server filesystem
> - Automatic image optimization, resizing, and format conversion
> - Signed upload keys — the API secret is **never** sent to the browser

### Setup

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. Go to **Dashboard → Settings → API Keys**
3. Copy `Cloud Name`, `API Key`, and `API Secret`
4. Add to `server/.env`:

```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

5. Restart the server — the startup log will confirm: `Media storage: Cloudinary ✓`

**Without Cloudinary configured**, the server falls back to saving files in `server/data/uploads/` (fine for local development, not recommended for production).

### How uploads work (server-side only)

```
Browser → multipart POST → server (memoryStorage)
                              ↓
                    cloudinary.uploader.upload_stream()
                              ↓
                    Returns secure_url (https://res.cloudinary.com/…)
                              ↓
                    URL stored in CMS JSON/DB
```

The API secret **never** leaves the server. The browser only ever sees the final `https://` Cloudinary URL.

---

## 8. Debug Mode

- `NODE_ENV=production` must be set on your host.
- In production, the global error handler returns `"Internal server error."` only — no stack traces.
- `console.error` is used server-side for internal logging but is never echoed in API responses.
- The `/api/health` endpoint returns `{ status: "ok" }` only — no version or environment info.

---

## 9. CORS

Set `ALLOWED_ORIGINS` to your deployed frontend domain(s):

```env
ALLOWED_ORIGINS=https://mohakinclimbers.com,https://www.mohakinclimbers.com
```

Leave blank in local development to allow all origins (the Vite proxy handles this automatically).

---

## 10. Exposed File Protection

| Risk | Mitigation |
|---|---|
| `server/.env` committed to git | In `.gitignore` — also add `server/data/*.json` |
| Uploaded files served with wrong Content-Type | Static middleware sets `X-Content-Type-Options: nosniff` |
| Dotfiles in uploads dir | `express.static` configured with `dotfiles: "deny"` |
| `node_modules` exposed | In `.gitignore` |
| `.tanstack`, `.vercel` build artifacts | In `.gitignore` |
| Admin route indexed by search engines | `<meta name="robots" content="noindex, nofollow">` on `/admin` |

---

## 11. Frontend API Key Protection

The `.env.example` at the project root shows the only public-facing key: EmailJS public key (`VITE_EMAILJS_PUBLIC_KEY`). This key is **intentionally public** — EmailJS public keys are designed to be embedded in browser code (they are scoped to your verified template and domain in the EmailJS dashboard).

All **server-side** secrets (Cloudinary, JWT, DB, SMTP) live in `server/.env` and are **never** exposed to the browser.

---

## Deployment Checklist

- [ ] `server/.env` created with all required variables
- [ ] `NODE_ENV=production` set on host
- [ ] `JWT_SECRET` and `CMS_JWT_SECRET` are unique, 48+ character random strings
- [ ] `CMS_ADMIN_PASSWORD_HASH` generated with bcrypt cost 12
- [ ] `DATABASE_URL` configured (PostgreSQL)
- [ ] `ALLOWED_ORIGINS` set to your HTTPS domain(s)
- [ ] Cloudinary credentials configured
- [ ] Server logs confirm `Media storage: Cloudinary ✓`
- [ ] `server/data/` is in `.gitignore` (or excluded from deployment artifact)
- [ ] No `.env` files committed to git (`git ls-files | grep '\.env'` should return nothing)
