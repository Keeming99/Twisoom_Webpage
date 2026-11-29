# Twisoom - Online Florist Shop

Next.js 14 (App Router) + TypeScript + Tailwind CSS + Supabase (Postgres, Storage, Auth), hosted on Vercel.

* Customers browse bouquets, add them to a cart and send the order through WhatsApp.
* The owner logs in at `/admin` to add bouquets, upload photos, change prices and mark items sold out. No code editing is needed.

```
supabase/schema.sql         Tables, security rules (RLS) and the photo bucket - run once
supabase/make-admin.sql     Makes the owner's login an administrator
src/app/(shop)/             Customer website (home, /bouquets)
src/app/admin/              Admin login + dashboard (protected)
src/app/admin/actions.ts    Server actions: every one re-checks admin rights on the server
src/components/             UI components (shop + admin)
src/lib/                    Supabase clients, admin check, WhatsApp message builder
src/middleware.ts           Keeps sessions fresh, redirects logged-out visitors from /admin
```

## 1. Run it on your computer

1. Install Node.js 18.18 or newer (https://nodejs.org).
2. In this folder run: `npm install`
3. Copy `.env.example` to `.env.local` and fill it in (step 2 below tells you where to find each value).
4. Run `npm run dev` and open http://localhost:3000

## 2. Supabase setup

### 2.1 Create the project
1. Sign up at https://supabase.com and click **New project**. Choose a name, a strong database password (save it) and the region closest to your customers (e.g. Singapore).
2. Wait about a minute until the project is ready.

### 2.2 Create the database, security rules and photo storage
1. In Supabase open **SQL Editor -> New query**.
2. Open `supabase/schema.sql` from this project, copy everything, paste, press **Run**. You should see "Success".
   This creates: the `bouquets`, `categories` and `admin_users` tables, Row Level Security rules, and the public photo bucket `bouquet-images` (5 MB limit, JPG/PNG/WebP only).
3. Check **Storage**: a bucket named `bouquet-images` should now exist.

### 2.3 Authentication setup
1. **Authentication -> Users -> Add user -> Create new user.** Enter the owner's email and a strong password and tick **Auto Confirm User**.
2. **Authentication -> Sign In / Providers -> Email:** switch OFF **Allow new users to sign up** (so strangers cannot create accounts). Keep Email enabled.
3. Make that user an administrator: open `supabase/make-admin.sql`, replace `owner@example.com` with the owner's email, paste into the SQL Editor and Run. Check with `select * from public.admin_users;` (1 row).
   Only users in `admin_users` can reach the dashboard or change data; being logged in alone is not enough.

### 2.4 Get your keys
**Project Settings -> API:** copy the **Project URL** and the **anon public** key (`anon` / "publishable"). Never use or share the `service_role` key; this project does not need it.

## 3. Environment variables

| Variable | Meaning |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL, no trailing slash |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Shop WhatsApp number, country code + digits only, e.g. `60123456789` |
| `NEXT_PUBLIC_SHOP_NAME`, `_PHONE`, `_EMAIL`, `_ADDRESS`, `_HOURS`, `_INSTAGRAM` | Details shown on the website |

Variables starting with `NEXT_PUBLIC_` are visible in the browser by design; they contain no secrets (the anon key is protected by the Row Level Security rules).

## 4. Deploy to Vercel

1. Create a GitHub account and a new **private** repository. Upload this project (`.env.local` is ignored by git on purpose).
2. Sign up at https://vercel.com with GitHub, click **Add New -> Project**, import the repository. Framework is detected as Next.js.
3. Open **Environment Variables** and add every variable from section 3 (same values as `.env.local`).
4. Click **Deploy**. After about 2 minutes you get a `https://your-project.vercel.app` address.
5. In Supabase go to **Authentication -> URL Configuration** and set **Site URL** to your live address (later your custom domain).
6. Visit `https://your-project.vercel.app/admin`, log in, and add your first bouquet.

Whenever you change an environment variable in Vercel, redeploy (**Deployments -> ... -> Redeploy**).

## 5. Custom domain

1. Buy a domain (Namecheap, GoDaddy, Exabytes, etc.) e.g. `twisoom.com`.
2. Vercel -> your project -> **Settings -> Domains -> Add** `twisoom.com` (and `www.twisoom.com`).
3. Vercel shows the DNS records to add. At your domain registrar's DNS page add exactly those (usually an `A` record `76.76.21.21` for the root and a `CNAME` for `www` pointing to `cname.vercel-dns.com`; use the values Vercel displays).
4. Wait 5 minutes to a few hours; Vercel issues the HTTPS certificate automatically.
5. Update Supabase **Site URL** to `https://twisoom.com`.

## 6. How security works

* Admin login uses Supabase Auth (email + password).
* `src/middleware.ts` redirects logged-out visitors away from `/admin/*`.
* Every admin page calls `requireAdmin()` and every admin server action calls `getAdmin()`; both verify the session with Supabase and check the user is in `admin_users`, on the server.
* Row Level Security in the database: anyone can read bouquets and categories; only admins can insert/update/delete. The same applies to photo uploads, replacements and deletions in Storage.
* Browser-side photo upload uses the logged-in admin's own session, so no service-role key exists anywhere in the project.
* Server actions only accept image URLs that point into this project's own storage bucket.
* Photos are publicly viewable (the shop must display them); nobody except admins can add or remove them.
* Orders are not stored anywhere: customers send them to you via WhatsApp.

## 7. Testing checklist (do this after deploying)

- [ ] Home page loads, hero + contact info + WhatsApp button show your details.
- [ ] `/admin` redirects to the login page when logged out.
- [ ] Logging in with a user that is NOT in `admin_users` is refused.
- [ ] Add a bouquet with a photo -> it appears on `/bouquets` and (if featured) on the home page straight away.
- [ ] Edit price/name, replace the photo, mark Sold Out -> shop updates; sold-out items are hidden unless "Also show sold-out" is ticked.
- [ ] Delete shows a confirmation, then the bouquet and photo disappear.
- [ ] Add to cart, change quantity, remove, subtotal is correct, cart survives a page refresh.
- [ ] Checkout validates fields; WhatsApp opens with the order message pre-filled; the message shows the right items, prices, subtotal and customer details.
- [ ] Open the shop on a phone.

## Troubleshooting

* **"new row violates row-level security policy"** when saving: the logged-in user is not in `admin_users` (redo 2.3 step 3).
* **Photo upload fails:** confirm the `bouquet-images` bucket exists and the SQL in 2.2 ran without errors.
* **Empty shop but no errors:** check the two Supabase env vars in Vercel and redeploy.
* **Admin login always fails:** the user must be created with *Auto Confirm User* ticked.
