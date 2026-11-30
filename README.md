# Mohakin Climbers

## Development

Install Node.js and npm, then run:

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and fill in the EmailJS values before testing inquiry submissions.

## EmailJS inquiries

Configure these values in `.env.local` for local development and in the Vercel project's environment variables:

- `VITE_EMAILJS_SERVICE_ID`
- `VITE_EMAILJS_TEMPLATE_ID`
- `VITE_EMAILJS_PUBLIC_KEY`

Set the EmailJS template's recipient to `mohakinclimbers@gmail.com`. The template can use `{{from_name}}`, `{{from_email}}`, `{{reply_to}}`, `{{phone}}`, `{{country}}`, `{{interest}}`, `{{group_size}}`, `{{preferred_dates}}`, and `{{message}}`.

## Website management CMS

The admin dashboard is available at `/admin`. It manages trekking destination details, trip itineraries, gallery photos/videos, and public contact details. Trip inquiries remain email-based through EmailJS; the dashboard does not manage bookings.

Run the API and website in separate terminals for local development:

```sh
npm run dev:api
npm run dev
```

Copy `server/.env.example` to `server/.env`, then configure `CMS_ADMIN_USERNAME`, `CMS_ADMIN_PASSWORD_HASH`, and `CMS_JWT_SECRET`. Generate a password hash from the `server` directory with:

```sh
node -e "console.log(require('bcryptjs').hashSync('your-strong-password', 12))"
```

Generate `CMS_JWT_SECRET` and `JWT_SECRET` as separate random values of at least 32 characters. The CMS API stores content in PostgreSQL when `DATABASE_URL` is configured, or in `server/data/mohakin-cms.json` for local development. Uploaded media is stored under `server/data/uploads`; configure `CMS_UPLOAD_DIR` to a persistent disk path when deploying the API.

For production, deploy the API separately from the statically hosted website, set `VITE_API_URL` in the website build environment to the API's base URL including `/api`, and configure the CMS admin variables on the API host. The `/admin` page and published CMS content require this API.

## Vercel deployment

The production build prerenders linked routes as static HTML into `dist`. Import the GitHub repository into Vercel; `vercel.json` configures the Vite framework, `npm run build`, and `dist` as the output directory. Add the EmailJS environment variables above in Vercel, then redeploy.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
