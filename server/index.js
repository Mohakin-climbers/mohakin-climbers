"use strict";
// ============================================================
//  Mohakin Climbers CMS API — Secured Server
//  Security: helmet, rate-limit, bcrypt, JWT, Cloudinary,
//            input sanitization, XSS prevention, debug-off
// ============================================================
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const { v4: uuidv4 } = require("uuid");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const { Pool } = require("pg");
const nodemailer = require("nodemailer");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
// Cloudinary v2 — official SDK, used with multer memoryStorage + upload_stream
const cloudinary = require("cloudinary").v2;

// ── Environment sanity checks ─────────────────────────────────
const IS_PROD = process.env.NODE_ENV === "production";

// Never print stack traces or debug info in production
if (IS_PROD) {
  // Suppress unhandled rejection dumps from reaching response bodies
  process.on("unhandledRejection", (err) => {
    console.error("[unhandledRejection]", err?.message ?? err);
  });
}

const PORT = process.env.PORT || 5000;
const DATABASE_URL = process.env.DATABASE_URL || "";

// ── JWT secrets ───────────────────────────────────────────────
const JWT_SECRET =
  process.env.JWT_SECRET ||
  (IS_PROD ? "" : crypto.randomBytes(48).toString("hex"));

if (IS_PROD && JWT_SECRET.length < 32) {
  console.error("FATAL: JWT_SECRET must be at least 32 characters in production.");
  process.exit(1);
}

const CMS_JWT_SECRET = process.env.CMS_JWT_SECRET || "";

// ── Cloudinary (optional — falls back to local disk when not configured) ──
const CLOUDINARY_CONFIGURED =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (CLOUDINARY_CONFIGURED) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

// ── Database ──────────────────────────────────────────────────
const pool = DATABASE_URL
  ? new Pool({
      connectionString: DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    })
  : null;

// ── File storage ──────────────────────────────────────────────
const DATA_DIR = path.join(__dirname, "data");
const CMS_FILE = process.env.CMS_CONTENT_FILE || path.join(DATA_DIR, "mohakin-cms.json");
const UPLOAD_DIR = process.env.CMS_UPLOAD_DIR || path.join(DATA_DIR, "uploads");
const CMS_ADMIN_USERNAME = process.env.CMS_ADMIN_USERNAME || "";
const CMS_ADMIN_PASSWORD_HASH = process.env.CMS_ADMIN_PASSWORD_HASH || "";

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const ADMIN_FILE = path.join(DATA_DIR, "admin.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const REVIEWS_FILE = path.join(DATA_DIR, "reviews.json");

const PUBLIC_IMAGE_PATH =
  /^\/assets\/(?!images\/)(.+\.(?:jpe?g|png|webp|gif|avif))(?:[?#].*)?$/i;

const ALLOWED_MIME_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

// ── Multer: always memory storage; Cloudinary upload is handled in the route ──
// Using memory storage + cloudinary upload_stream works with both v1 and v2 SDKs.
const mediaUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES[file.mimetype]) {
      return cb(new Error("Choose a JPG, PNG, WebP, GIF, AVIF, MP4, WebM, or MOV file."));
    }
    cb(null, true);
  },
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
});

/**
 * Upload a buffer to Cloudinary using upload_stream.
 * Returns the secure_url from Cloudinary.
 */
function uploadToCloudinary(buffer, mimetype) {
  return new Promise((resolve, reject) => {
    const resourceType = mimetype.startsWith("video/") ? "video" : "image";
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "mohakin-climbers/cms",
        resource_type: resourceType,
        public_id: uuidv4(),
        overwrite: false,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );
    uploadStream.end(buffer);
  });
}

// ── Sanitization helpers ──────────────────────────────────────
/**
 * Strip HTML/script tags from a string to prevent stored XSS.
 * Uses a simple but effective allowlist approach.
 */
function sanitizeString(value, maxLen = 2000) {
  if (typeof value !== "string") return "";
  return value
    .slice(0, maxLen)
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/javascript:/gi, "")
    .replace(/on\w+\s*=/gi, "");
}

/**
 * Recursively sanitize all string values in an object/array.
 * Used on user-supplied CMS content before it is persisted.
 */
function deepSanitize(value, maxLen = 2000) {
  if (typeof value === "string") return sanitizeString(value, maxLen);
  if (Array.isArray(value)) return value.map((v) => deepSanitize(v, maxLen));
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, deepSanitize(v, maxLen)]),
    );
  }
  return value;
}

// ── JSON file helpers ─────────────────────────────────────────
function readJSON(file, fallback = []) {
  try {
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (_) {}
  return fallback;
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}
function updateImagePaths(value) {
  if (typeof value === "string") {
    return value.replace(PUBLIC_IMAGE_PATH, "/assets/images/$1");
  }
  if (Array.isArray(value)) return value.map(updateImagePaths);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, updateImagePaths(item)]),
    );
  }
  return value;
}

// ── Express app ───────────────────────────────────────────────
const app = express();

// ── Security: Helmet (HTTP security headers) ──────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          // EmailJS CDN (used by front-end)
          "https://cdn.jsdelivr.net",
          // Allow inline scripts only in development
          ...(IS_PROD ? [] : ["'unsafe-inline'"]),
        ],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: [
          "'self'",
          "data:",
          "blob:",
          // Cloudinary CDN
          "https://res.cloudinary.com",
          // Allow any HTTPS image (for existing external images stored in CMS)
          "https:",
        ],
        mediaSrc: ["'self'", "https://res.cloudinary.com", "https:"],
        connectSrc: [
          "'self'",
          // Cloudinary upload endpoint
          "https://api.cloudinary.com",
          // EmailJS API
          "https://api.emailjs.com",
        ],
        frameSrc: [
          "'self'",
          // Google Maps embed
          "https://www.google.com",
          "https://maps.google.com",
        ],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: IS_PROD ? [] : null,
      },
    },
    // HSTS — only in production (behind HTTPS)
    hsts: IS_PROD
      ? { maxAge: 31536000, includeSubDomains: true, preload: true }
      : false,
    // Don't send X-Powered-By: Express
    hidePoweredBy: true,
    // Block MIME sniffing
    noSniff: true,
    // Deny iframe embedding (clickjacking)
    frameguard: { action: "DENY" },
    // XSS filter header
    xssFilter: true,
    // Referrer policy
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  }),
);

// ── CORS ──────────────────────────────────────────────────────
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin requests (no Origin header) and listed origins
      if (!origin || ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ── Body parsing ──────────────────────────────────────────────
app.use(express.json({ limit: "2mb" }));

// ── Rate limiting ─────────────────────────────────────────────
// General API: 300 req / 15 min per IP
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

// Admin login: 10 attempts / 15 min — brute-force protection
const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please wait 15 minutes." },
  skipSuccessfulRequests: true,
});

// User auth endpoints: 20 / 15 min
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many authentication attempts. Please try again later." },
  skipSuccessfulRequests: true,
});

// Upload endpoint: 30 / hour
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Upload limit reached. Please wait before uploading more files." },
});

app.use("/api", generalLimiter);

// ── Static uploads (local fallback) ──────────────────────────
// Serve upload directory only when Cloudinary is NOT configured
if (!CLOUDINARY_CONFIGURED) {
  app.use(
    "/uploads",
    express.static(UPLOAD_DIR, {
      dotfiles: "deny",
      maxAge: "1d",
      // Never execute uploaded files
      setHeaders: (res) => {
        res.setHeader("Content-Disposition", "inline");
        res.setHeader("X-Content-Type-Options", "nosniff");
      },
    }),
  );
}

// ── Nodemailer ────────────────────────────────────────────────
function createTransporter() {
  const port = parseInt(process.env.SMTP_PORT || "465");
  const secure = port === 465 ? true : process.env.SMTP_SECURE === "true";
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

function createConfirmationEmailHtml(booking) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f0fdf4;padding:30px;border-radius:12px;">
      <div style="text-align:center;margin-bottom:24px;">
        <h1 style="color:#14532d;font-size:28px;margin:0;">🌿 Mohakin Climbers</h1>
      </div>
      <div style="background:#fff;padding:28px;border-radius:10px;border:1px solid #bbf7d0;">
        <h2 style="color:#14532d;margin-top:0;">Your Booking is Confirmed! ✅</h2>
        <p style="color:#374151;">Dear <strong>${sanitizeString(booking.name, 100)}</strong>,</p>
        <p style="color:#374151;">We're thrilled to confirm your reservation. Here are your details:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <tr><td style="padding:8px 0;color:#6b7280;font-size:14px;">📅 Dates</td><td style="padding:8px 0;font-weight:600;color:#14532d;">${sanitizeString(booking.dates, 200)}</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280;font-size:14px;">👥 Guests</td><td style="padding:8px 0;font-weight:600;color:#14532d;">${Number(booking.guests) || 1}</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280;font-size:14px;">🗺️ Adventure</td><td style="padding:8px 0;font-weight:600;color:#14532d;">${sanitizeString(booking.adventureId || "Custom itinerary", 200)}</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280;font-size:14px;">🔖 Reference</td><td style="padding:8px 0;font-weight:600;color:#14532d;">${String(booking.id).slice(0, 8).toUpperCase()}</td></tr>
        </table>
        <p style="color:#374151;">Our team will be in touch shortly with your full itinerary and payment details.</p>
      </div>
    </div>
  `;
}

async function sendWithResend(booking) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || "Mohakin Climbers <onboarding@resend.dev>",
      to: [booking.email],
      subject: "Booking Confirmed – Mohakin Climbers 🌿",
      html: createConfirmationEmailHtml(booking),
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Resend API returned HTTP ${response.status}`);
}

async function sendConfirmationEmail(booking) {
  if (process.env.RESEND_API_KEY) {
    try {
      await sendWithResend(booking);
      return { sent: true, configured: true };
    } catch (err) {
      console.error("Email send failed (Resend):", err.message);
      return { sent: false, configured: true };
    }
  }
  if (process.env.SMTP_HOST) {
    try {
      const transporter = createTransporter();
      await transporter.sendMail({
        from: `"Mohakin Climbers" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to: booking.email,
        subject: "Booking Confirmed – Mohakin Climbers 🌿",
        html: createConfirmationEmailHtml(booking),
      });
      return { sent: true, configured: true };
    } catch (err) {
      console.error("Email send failed (SMTP):", err.message);
      return { sent: false, configured: true };
    }
  }
  return { sent: false, configured: false };
}

// ── Database schema ───────────────────────────────────────────
async function ensureDatabaseSchema() {
  if (!pool) {
    if (IS_PROD) {
      throw new Error("DATABASE_URL must be configured in production.");
    }
    return;
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id UUID PRIMARY KEY,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id UUID PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      username TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(
    "CREATE INDEX IF NOT EXISTS bookings_created_at_idx ON bookings (created_at DESC)",
  );
  await pool.query(
    "CREATE INDEX IF NOT EXISTS bookings_email_idx ON bookings ((payload->>'email'))",
  );
  await pool.query(
    "CREATE INDEX IF NOT EXISTS reviews_created_at_idx ON reviews (created_at DESC)",
  );
  await pool.query("CREATE INDEX IF NOT EXISTS reviews_user_id_idx ON reviews (user_id)");

  const migration = "legacy_json_import_v1";
  const { rows: migrationRows } = await pool.query(
    "SELECT 1 FROM app_migrations WHERE name = $1",
    [migration],
  );

  if (migrationRows.length === 0) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [migration]);
      const { rows: completedRows } = await client.query(
        "SELECT 1 FROM app_migrations WHERE name = $1",
        [migration],
      );
      if (completedRows.length === 0) {
        const { rows: existingRows } = await client.query(`
          SELECT
            EXISTS (SELECT 1 FROM site_content) OR
            EXISTS (SELECT 1 FROM bookings) OR
            EXISTS (SELECT 1 FROM users) OR
            EXISTS (SELECT 1 FROM admin_users) AS has_data
        `);
        if (!existingRows[0].has_data) {
          const content = updateImagePaths(readJSON(CONTENT_FILE, {}));
          if (Object.keys(content).length > 0) {
            await client.query(
              `INSERT INTO site_content (key, payload) VALUES ('main', $1) ON CONFLICT (key) DO NOTHING`,
              [content],
            );
          }
          for (const booking of readJSON(BOOKINGS_FILE, [])) {
            await client.query(
              `INSERT INTO bookings (id, payload, created_at) VALUES ($1, $2, COALESCE($3::timestamptz, NOW())) ON CONFLICT (id) DO NOTHING`,
              [booking.id, booking, booking.createdAt || null],
            );
          }
          for (const user of readJSON(USERS_FILE, [])) {
            await client.query(
              `INSERT INTO users (id, name, email, password_hash, created_at) VALUES ($1, $2, $3, $4, COALESCE($5::timestamptz, NOW())) ON CONFLICT DO NOTHING`,
              [user.id, user.name, user.email, user.passwordHash, user.createdAt || null],
            );
          }
          const admin = readJSON(ADMIN_FILE, {});
          if (admin.username && admin.passwordHash) {
            await client.query(
              `INSERT INTO admin_users (username, password_hash) VALUES ($1, $2) ON CONFLICT (username) DO NOTHING`,
              [admin.username, admin.passwordHash],
            );
          }
        }
        await client.query(
          "INSERT INTO app_migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING",
          [migration],
        );
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  const { rows: contentRows } = await pool.query(
    `SELECT payload FROM site_content WHERE key = 'main' LIMIT 1`,
  );
  if (contentRows[0]) {
    const updatedContent = updateImagePaths(contentRows[0].payload);
    if (JSON.stringify(updatedContent) !== JSON.stringify(contentRows[0].payload)) {
      await pool.query(
        `UPDATE site_content SET payload = $1, updated_at = NOW() WHERE key = 'main'`,
        [updatedContent],
      );
    }
  }
}

// ── Data access helpers ───────────────────────────────────────
async function readContentData() {
  if (!pool) return readJSON(CONTENT_FILE, {});
  const { rows } = await pool.query(
    `SELECT payload FROM site_content WHERE key = 'main' LIMIT 1`,
  );
  return rows[0]?.payload || {};
}
async function writeContentData(content) {
  if (!pool) { writeJSON(CONTENT_FILE, content); return; }
  await pool.query(
    `INSERT INTO site_content (key, payload) VALUES ('main', $1) ON CONFLICT (key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
    [content],
  );
}
async function readCmsData() {
  if (!pool) return readJSON(CMS_FILE, {});
  const { rows } = await pool.query(
    `SELECT payload FROM site_content WHERE key = 'mohakin-cms' LIMIT 1`,
  );
  return rows[0]?.payload || {};
}
async function writeCmsData(content) {
  if (!pool) { writeJSON(CMS_FILE, content); return; }
  await pool.query(
    `INSERT INTO site_content (key, payload) VALUES ('mohakin-cms', $1) ON CONFLICT (key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
    [content],
  );
}
async function readBookingsData() {
  if (!pool) return readJSON(BOOKINGS_FILE, []);
  const { rows } = await pool.query(`SELECT payload FROM bookings ORDER BY created_at DESC`);
  return rows.map((row) => row.payload);
}
async function writeBookingData(booking) {
  if (!pool) {
    const bookings = readJSON(BOOKINGS_FILE, []);
    const idx = bookings.findIndex((b) => b.id === booking.id);
    if (idx === -1) bookings.unshift(booking);
    else bookings[idx] = booking;
    writeJSON(BOOKINGS_FILE, bookings);
    return;
  }
  await pool.query(
    `INSERT INTO bookings (id, payload, created_at) VALUES ($1, $2, COALESCE($3::timestamptz, NOW())) ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload`,
    [booking.id, booking, booking.createdAt || null],
  );
}
async function deleteBookingData(id) {
  if (!pool) {
    writeJSON(BOOKINGS_FILE, readJSON(BOOKINGS_FILE, []).filter((b) => b.id !== id));
    return;
  }
  await pool.query("DELETE FROM bookings WHERE id = $1", [id]);
}
async function readUserByEmail(email) {
  if (!pool) return readJSON(USERS_FILE, []).find((u) => u.email === email);
  const { rows } = await pool.query(
    `SELECT id, name, email, password_hash AS "passwordHash", created_at AS "createdAt" FROM users WHERE email = $1 LIMIT 1`,
    [email],
  );
  return rows[0];
}
async function createUser(user) {
  if (!pool) {
    const users = readJSON(USERS_FILE, []);
    users.push(user);
    writeJSON(USERS_FILE, users);
    return;
  }
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, created_at) VALUES ($1, $2, $3, $4, $5)`,
    [user.id, user.name, user.email, user.passwordHash, user.createdAt],
  );
}
async function readUserById(id) {
  if (!pool) return readJSON(USERS_FILE, []).find((u) => u.id === id);
  const { rows } = await pool.query(`SELECT id, name, email FROM users WHERE id = $1 LIMIT 1`, [id]);
  return rows[0];
}
async function readReviewsData() {
  if (!pool)
    return readJSON(REVIEWS_FILE, []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const { rows } = await pool.query(`SELECT payload FROM reviews ORDER BY created_at DESC`);
  return rows.map((r) => r.payload);
}
async function writeReviewData(review) {
  if (!pool) {
    const reviews = readJSON(REVIEWS_FILE, []);
    reviews.unshift(review);
    writeJSON(REVIEWS_FILE, reviews);
    return;
  }
  await pool.query(
    `INSERT INTO reviews (id, user_id, payload, created_at) VALUES ($1, $2, $3, $4)`,
    [review.id, review.userId, review, review.createdAt],
  );
}

// Seed local JSON files
if (!fs.existsSync(USERS_FILE)) writeJSON(USERS_FILE, []);
if (!fs.existsSync(REVIEWS_FILE)) writeJSON(REVIEWS_FILE, []);
if (!fs.existsSync(BOOKINGS_FILE)) writeJSON(BOOKINGS_FILE, []);
if (!fs.existsSync(CONTENT_FILE)) {
  writeJSON(CONTENT_FILE, {
    siteName: "Mohakin Climbers",
    tagline: "Kenya's Premier Mountain & Safari Experience",
    contactPhone: "+254 708 120 806",
    contactEmail: "mohakinclimbers@gmail.com",
    address: "Comfort Street, off Laikipia Road, Nanyuki, Kenya",
    destinations: [],
    gallery: [],
  });
}

// ── Authentication middleware ─────────────────────────────────
async function userFromAuthorization(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  let payload;
  try {
    payload = jwt.verify(header.slice(7), JWT_SECRET);
  } catch {
    return null;
  }
  if (payload.role !== "user" || !payload.userId) return null;
  return readUserById(payload.userId);
}

async function userAuth(req, res, next) {
  try {
    req.user = await userFromAuthorization(req);
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    next();
  } catch (error) {
    console.error("User authentication failed:", error.message);
    return res.status(500).json({ error: "Unable to authenticate user" });
  }
}

async function optionalUserAuth(req, res, next) {
  if (!req.headers.authorization) return next();
  try {
    req.user = await userFromAuthorization(req);
    if (!req.user) return res.status(401).json({ error: "Invalid user token" });
    next();
  } catch (error) {
    console.error("Booking user authentication failed:", error.message);
    return res.status(500).json({ error: "Unable to authenticate user" });
  }
}

function cmsAuth(req, res, next) {
  if (CMS_JWT_SECRET.length < 32) {
    return res
      .status(503)
      .json({ error: "CMS_JWT_SECRET must be configured with at least 32 characters." });
  }
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Sign in to manage website content." });
  }
  try {
    const payload = jwt.verify(header.slice(7), CMS_JWT_SECRET);
    if (payload.role !== "mohakin-cms-admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  } catch {
    return res.status(401).json({ error: "Your admin session has expired. Sign in again." });
  }
}

// ── CMS validation ────────────────────────────────────────────
function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateCmsContent(content) {
  if (!isObject(content)) return "Content must be a JSON object.";
  if (content.sites !== undefined && !isObject(content.sites))
    return "Destinations must be an object.";
  if (
    content.removedSiteKeys !== undefined &&
    (!Array.isArray(content.removedSiteKeys) ||
      !content.removedSiteKeys.every((k) => typeof k === "string"))
  ) return "Removed destination IDs must be a list of strings.";
  if (
    content.removedMediaIds !== undefined &&
    (!Array.isArray(content.removedMediaIds) ||
      !content.removedMediaIds.every((id) => typeof id === "string"))
  ) return "Removed media IDs must be a list of strings.";
  if (content.itineraries !== undefined && !isObject(content.itineraries))
    return "Itineraries must be an object.";
  if (content.contacts !== undefined && !isObject(content.contacts))
    return "Contact details must be an object.";
  if (content.media !== undefined && !Array.isArray(content.media))
    return "Gallery media must be a list.";
  if (Array.isArray(content.media)) {
    if (content.media.length > 500) return "The gallery cannot contain more than 500 items.";
    for (const item of content.media) {
      if (
        !isObject(item) ||
        typeof item.id !== "string" ||
        typeof item.url !== "string" ||
        typeof item.caption !== "string" ||
        !["image", "video"].includes(item.kind)
      ) return "Each gallery item needs an ID, URL, caption, and valid media type.";
      if (item.url.length > 2048 || item.caption.length > 500)
        return "Gallery URLs must be under 2048 characters and captions under 500 characters.";
      // Reject data URIs and javascript: protocol in URLs
      if (/^(javascript|data):/i.test(item.url))
        return "Gallery item URLs must be https:// links.";
    }
  }
  return null;
}

// ── MOHAKIN WEBSITE CMS routes ────────────────────────────────
app.get("/api/cms/public", async (req, res) => {
  try {
    res.json(await readCmsData());
  } catch (error) {
    console.error("Unable to read Mohakin CMS content:", error.message);
    res.status(500).json({ error: "Unable to load website content." });
  }
});

// Admin login — strict rate limit
app.post("/api/cms/admin/login", adminLoginLimiter, async (req, res) => {
  if (!CMS_ADMIN_USERNAME || !CMS_ADMIN_PASSWORD_HASH || CMS_JWT_SECRET.length < 32) {
    return res.status(503).json({
      error:
        "Configure CMS_ADMIN_USERNAME, CMS_ADMIN_PASSWORD_HASH, and CMS_JWT_SECRET on the backend.",
    });
  }

  const username =
    typeof req.body.username === "string" ? req.body.username.trim().slice(0, 100) : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  try {
    // Constant-time username comparison to avoid timing attacks
    const usernameMatch = crypto.timingSafeEqual(
      Buffer.from(username.padEnd(100)),
      Buffer.from(CMS_ADMIN_USERNAME.padEnd(100)),
    );
    const passwordMatch = usernameMatch
      ? await bcrypt.compare(password, CMS_ADMIN_PASSWORD_HASH)
      : false;

    if (!usernameMatch || !passwordMatch) {
      // Always run bcrypt to prevent timing-based username enumeration
      if (!usernameMatch) await bcrypt.compare(password, CMS_ADMIN_PASSWORD_HASH);
      return res.status(401).json({ error: "Invalid username or password." });
    }

    const token = jwt.sign({ role: "mohakin-cms-admin" }, CMS_JWT_SECRET, { expiresIn: "8h" });
    res.json({ token });
  } catch (error) {
    console.error("Mohakin CMS login failed:", error.message);
    res.status(500).json({ error: "Unable to sign in." });
  }
});

app.get("/api/cms/admin/content", cmsAuth, async (req, res) => {
  try {
    res.json(await readCmsData());
  } catch (error) {
    console.error("Unable to read admin CMS content:", error.message);
    res.status(500).json({ error: "Unable to load saved website content." });
  }
});

app.put("/api/cms/admin/content", cmsAuth, async (req, res) => {
  const validationError = validateCmsContent(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    // Sanitize all string values before persisting
    let sanitized = deepSanitize(req.body);
    // Normalise itinerary days: convert legacy `description` string → `paragraphs` array
    if (sanitized.itineraries) {
      for (const [slug, trip] of Object.entries(sanitized.itineraries)) {
        if (!Array.isArray(trip.days)) continue;
        sanitized.itineraries[slug] = {
          ...trip,
          days: trip.days.map((day) => {
            if (Array.isArray(day.paragraphs)) {
              const { description: _d, ...rest } = day;
              return rest;
            }
            if (typeof day.description === "string") {
              const { description, ...rest } = day;
              return {
                ...rest,
                paragraphs: description
                  .split(/\n\s*\n/)
                  .map((p) => p.trim())
                  .filter(Boolean),
              };
            }
            return { ...day, paragraphs: day.paragraphs ?? [] };
          }),
        };
      }
    }
    await writeCmsData(sanitized);
    res.json(sanitized);
  } catch (error) {
    console.error("Unable to save Mohakin CMS content:", error.message);
    res.status(500).json({ error: "Unable to save website content." });
  }
});

app.post(
  "/api/cms/admin/upload",
  cmsAuth,
  uploadLimiter,
  // Step 1: parse the multipart upload into memory
  (req, res, next) => {
    mediaUpload.single("file")(req, res, (error) => {
      if (error) return res.status(400).json({ error: error.message });
      next();
    });
  },
  // Step 2: forward to Cloudinary (or write to local disk)
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "Choose an image or video file to upload." });
    }

    const kind = req.file.mimetype.startsWith("video/") ? "video" : "image";

    if (CLOUDINARY_CONFIGURED) {
      try {
        const result = await uploadToCloudinary(req.file.buffer, req.file.mimetype);
        return res.status(201).json({
          url: result.secure_url,
          kind,
          storage: "cloudinary",
        });
      } catch (err) {
        console.error("Cloudinary upload failed:", err.message);
        return res.status(500).json({ error: "Media upload failed. Please try again." });
      }
    }

    // Local disk fallback (development only)
    const ext = ALLOWED_MIME_TYPES[req.file.mimetype];
    const filename = `${uuidv4()}${ext}`;
    const dest = path.join(UPLOAD_DIR, filename);
    try {
      fs.writeFileSync(dest, req.file.buffer);
      return res.status(201).json({
        url: `/uploads/${filename}`,
        kind,
        storage: "local",
      });
    } catch (err) {
      console.error("Local file write failed:", err.message);
      return res.status(500).json({ error: "Media upload failed. Please try again." });
    }
  },
);

// ── PUBLIC routes ─────────────────────────────────────────────
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.get("/api/content", async (req, res) => {
  res.json(await readContentData());
});

// ── Booking ───────────────────────────────────────────────────
app.post("/api/bookings", optionalUserAuth, async (req, res) => {
  const name = sanitizeString(typeof req.body.name === "string" ? req.body.name : "", 100);
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase().slice(0, 254) : "";
  const phone = sanitizeString(typeof req.body.phone === "string" ? req.body.phone : "", 30);
  const dates = sanitizeString(typeof req.body.dates === "string" ? req.body.dates : "", 200);
  const guests = Number(req.body.guests) || 1;
  const adventureId = sanitizeString(typeof req.body.adventureId === "string" ? req.body.adventureId : "", 100);
  const message = sanitizeString(typeof req.body.message === "string" ? req.body.message : "", 2000);

  if (!name || !email || !dates) {
    return res.status(400).json({ error: "Name, email and preferred dates are required" });
  }
  // Basic email format check
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please provide a valid email address" });
  }

  const booking = {
    id: uuidv4(),
    name: req.user?.name || name,
    email: req.user?.email || email,
    phone,
    dates,
    guests,
    adventureId,
    message,
    userId: req.user?.id || null,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  await writeBookingData(booking);

  const emailResult = await sendConfirmationEmail(booking);
  booking.confirmationEmailSent = emailResult.sent;
  booking.confirmationEmailConfigured = emailResult.configured;
  await writeBookingData(booking);

  res.status(201).json({ success: true, booking: { id: booking.id, status: booking.status } });
});

// ── User auth ─────────────────────────────────────────────────
app.post("/api/users/register", authLimiter, async (req, res) => {
  const name = sanitizeString(typeof req.body.name === "string" ? req.body.name : "", 100);
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase().slice(0, 254) : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please provide a valid email address" });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }

  if (await readUserByEmail(email)) {
    return res.status(400).json({ error: "An account with this email already exists" });
  }

  const passwordHash = bcrypt.hashSync(password, 12);
  const user = { id: uuidv4(), name, email, passwordHash, createdAt: new Date().toISOString() };
  try {
    await createUser(user);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(400).json({ error: "An account with this email already exists" });
    }
    console.error("User registration failed:", error.message);
    return res.status(500).json({ error: "Unable to create account" });
  }

  const token = jwt.sign({ userId: user.id, email: user.email, role: "user" }, JWT_SECRET, {
    expiresIn: "7d",
  });
  res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.post("/api/users/login", authLimiter, async (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase().slice(0, 254) : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const user = await readUserByEmail(email);
  if (!user) {
    // Run bcrypt anyway to prevent timing attacks
    await bcrypt.compare(password, "$2a$12$invalidhashusedfortimingprotection0000000000000");
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return res.status(401).json({ error: "Invalid email or password" });

  const token = jwt.sign({ userId: user.id, email: user.email, role: "user" }, JWT_SECRET, {
    expiresIn: "7d",
  });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.get("/api/users/bookings", userAuth, async (req, res) => {
  const bookings = await readBookingsData();
  const userBookings = bookings.filter((b) => b.userId === req.user.id);
  res.json(
    userBookings.map((b) => ({
      id: b.id,
      dates: b.dates,
      guests: b.guests,
      adventureId: b.adventureId,
      status: b.status,
      createdAt: b.createdAt,
      message: b.message,
      confirmationEmailSent: b.confirmationEmailSent,
      confirmationEmailConfigured: b.confirmationEmailConfigured,
    })),
  );
});

app.get("/api/users/reviews", userAuth, async (req, res) => {
  const reviews = await readReviewsData();
  res.json(reviews.filter((r) => r.userId === req.user.id));
});

app.post("/api/users/reviews", userAuth, async (req, res) => {
  const rating = Number(req.body.rating);
  const text = sanitizeString(typeof req.body.text === "string" ? req.body.text.trim() : "", 2000);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: "Choose a rating from 1 to 5 stars" });
  }
  if (text.length < 10 || text.length > 2000) {
    return res.status(400).json({ error: "Your review must be between 10 and 2000 characters" });
  }
  const review = {
    id: uuidv4(),
    userId: req.user.id,
    name: req.user.name,
    rating,
    text,
    createdAt: new Date().toISOString(),
  };
  await writeReviewData(review);
  res.status(201).json(review);
});

app.get("/api/reviews", async (req, res) => {
  const reviews = await readReviewsData();
  res.json(
    reviews.slice(0, 20).map(({ id, name, rating, text, createdAt }) => ({
      id,
      name,
      rating,
      text,
      createdAt,
    })),
  );
});

// ── 404 for unknown /api routes ───────────────────────────────
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found." });
});

// ── Global error handler (never leak stack traces in prod) ────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  console.error("[error]", err?.message ?? err);
  res.status(err.status || 500).json({
    error: IS_PROD ? "Internal server error." : (err.message || "Internal server error."),
  });
});

// ── Serve React build in production ───────────────────────────
const clientBuild = path.join(__dirname, "../client/dist");
if (fs.existsSync(clientBuild)) {
  // Serve static assets with strong cache (hashed filenames by Vite)
  app.use(
    "/assets",
    express.static(path.join(clientBuild, "assets"), { maxAge: "1y", immutable: true }),
  );
  app.use(express.static(clientBuild, { maxAge: "0" }));
  // All other routes → SPA index.html
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientBuild, "index.html"));
  });
}

// ── Start ─────────────────────────────────────────────────────
async function startServer() {
  try {
    await ensureDatabaseSchema();
  } catch (error) {
    console.error("Database initialization failed:", error.message);
    if (pool) await pool.end();
    process.exitCode = 1;
    return;
  }

  app.listen(PORT, () => {
    console.log(`Mohakin Climbers CMS API running on port ${PORT}`);
    if (CLOUDINARY_CONFIGURED) {
      console.log("  Media storage: Cloudinary ✓");
    } else {
      console.log("  Media storage: local disk (set CLOUDINARY_* env vars for cloud storage)");
    }
  });
}

startServer();
