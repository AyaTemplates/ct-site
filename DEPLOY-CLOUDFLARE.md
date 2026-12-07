# Deploying ayatemplates.com and customizablethemes.com to Cloudflare

Same steps as for zentemplates.com. Do them once per site, using the values from this table:

| | AYA Templates | Customizable Themes |
|---|---|---|
| GitHub repo | `AyaTemplates/aya-site` | `AyaTemplates/ct-site` |
| Local folder | `C:\github\aya-site` | `C:\github\ct-site` |
| Worker name | `aya-site` | `ct-site` |
| Test address | `aya-site.anelly-ayya.workers.dev` | `ct-site.anelly-ayya.workers.dev` |
| Domain | `ayatemplates.com` | `customizablethemes.com` |

The keys (PayPal, Gmail, reCAPTCHA, Mailchimp) are the same as zentemplates.com. Each folder already has its `.env.local`.

---

## 1. Push the code to GitHub

Run these in the site's folder:

```powershell
git add -A
git commit -m "TishCommerce migration"
git push -u origin main
```

`.env.local` is git-ignored, so the keys are **not** pushed.

## 2. Create the Worker from the repo

1. In Cloudflare, go to **Workers & Pages → Create → Import a repository**, then pick the repo.
2. **Project name:** `aya-site` or `ct-site`.
3. **Build command:** `npx opennextjs-cloudflare build`
4. **Deploy command:** `npx opennextjs-cloudflare deploy`
5. **Root directory:** leave empty.
6. Click **Create and deploy**.

The first build may finish before the variables exist. That's fine: you'll rebuild in step 5.

## 3. Build variables

These two values are put into the website's code while it is built, so they must be **build** variables (not runtime secrets):

| Name | Value |
|---|---|
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` | from `.env.local` |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | from `.env.local` |

### Option A: from the console (recommended)

Wrangler has no command for build variables, so the script `set-build-vars.ps1` (in the site's folder) sets them through the Cloudflare API. It reads the values from `.env.local` and prints only their names.

1. Create a **user** API token (an account-owned token does not work here):
   Cloudflare dashboard → your profile icon (top right) → **My Profile → API Tokens → Create Token → Create Custom Token**.
   - Token name: `workers-builds`
   - Permissions (two rows):
     - `Account` | `Workers Builds Configuration` | `Edit`
     - `Account` | `Workers Scripts` | `Read`
   - Account Resources: `Include` | your account
   - **Continue to summary → Create Token**, then copy the token (it is shown only once).
2. In PowerShell, in the site's folder:

```powershell
$env:CLOUDFLARE_API_TOKEN = "PASTE-THE-TOKEN-HERE"
```

```powershell
powershell -ExecutionPolicy Bypass -File .\set-build-vars.ps1
```

It should end with `Done: build variables set on '<worker name>'`.
To see what it will set without changing anything, add `-DryRun` at the end.

The Worker must already exist (step 2). The same token works for both sites.

### Option B: in the dashboard

Go to **Workers & Pages → (your Worker) → Settings → Builds → Variables and secrets → Add**, and add the two rows from the table above.

**Check:** either way, the two names now show under **Settings → Builds → Variables and secrets**.

## 4. Runtime secrets

These are read by the server while the site runs:

| Name | Value |
|---|---|
| `PAYPAL_CLIENT_SECRET` | from `.env.local` |
| `PAYPAL_USE_SANDBOX` | `false` |
| `GMAIL_USER` | from `.env.local` |
| `GMAIL_APP_PASSWORD` | from `.env.local` (keep the spaces) |
| `RECAPTCHA_SECRET_KEY` | from `.env.local` |
| `MAILCHIMP_API_KEY` | from `.env.local` |
| `MAILCHIMP_AUDIENCE_ID` | from `.env.local` |
| `MAILCHIMP_SERVER_PREFIX` | `us19` |

### Option A: from the console (recommended)

In PowerShell, in the site's folder:

1. Sign in to Cloudflare (a browser window opens: click **Allow**). Only needed once per computer:

```powershell
npx wrangler login
```

2. Upload every value from `.env.local` at once. It goes to the Worker named in `wrangler.toml`:

```powershell
npx wrangler secret bulk .env.local
```

3. Check the list (names only, values stay hidden):

```powershell
npx wrangler secret list
```

The two `NEXT_PUBLIC_*` values are uploaded too. That does no harm, but it does **not** replace step 3: they must also be build variables.

If `PAYPAL_USE_SANDBOX` in `.env.local` is not `false`, set it for the live site:

```powershell
echo false | npx wrangler secret put PAYPAL_USE_SANDBOX
```

### Option B: in the dashboard

Go to **Settings → Variables and secrets** (the first section, *Runtime variables and secrets*). Add each row from the table with Type **Secret**.

## 5. Rebuild

Go to **Deployments**, then **⋯ → Retry build** on the latest one, and wait for **Success**.

## 6. reCAPTCHA domains

1. Open https://www.google.com/recaptcha/admin and pick the key you use for zentemplates.com.
2. Click **⚙ Settings → Domains** and add:
   - `ayatemplates.com`
   - `customizablethemes.com`
   - `aya-site.anelly-ayya.workers.dev`
   - `ct-site.anelly-ayya.workers.dev`
3. Click **Save**.

## 7. Test on the workers.dev address

- The home page shows the themes.
- A product page shows the **PayPal** buttons, and **Live Preview** opens the demo in a new tab.
- **/contact/** sends a message to the Gmail inbox.
- The newsletter box adds an email to Mailchimp.
- An old URL redirects, for example `/product/ayaclub/` goes to `/product/ayaclubpro/`.

---

## 8. Add the domain to Cloudflare

1. Go to **Account home → + Add → Connect a domain**. Enter the domain and pick the **Free** plan.
2. Cloudflare imports the current DNS records and shows **two nameservers**.
3. At SuperHosting (where the domain is registered), replace the nameservers `ns135.superhosting.bg` / `ns136.superhosting.bg` with the two from Cloudflare.
4. Wait until Cloudflare shows the domain as **Active**. The old WordPress site keeps working until then.

## 9. DNS changes (exactly like zentemplates.com)

Go to **domain → DNS → Records**. Below, `DOMAIN` means `ayatemplates.com` or `customizablethemes.com`.

### A. Email records first (the website keeps working during this part)

**DELETE:**

| Type | Name | Content |
|---|---|---|
| CNAME | `mail.DOMAIN` | `DOMAIN` |
| CNAME | `ftp.DOMAIN` | `DOMAIN` (only if it exists) |

**ADD** (with **+ Add record**):

| Type | Name | IPv4 address | Proxy status |
|---|---|---|---|
| A | `mail` | `185.80.3.149` | **DNS only** (grey cloud) |
| A | `ftp` | `185.80.3.149` | **DNS only** (grey cloud) |

**EDIT:**

| Type | Name | Change |
|---|---|---|
| CNAME | `imap`, `pop`, `pop3`, `smtp` (each that exists) | Proxy status: **DNS only** |
| MX | `DOMAIN` | Mail server: **`mail.DOMAIN`**, priority `0` |

### B. Switch the website

**DELETE:**

| Type | Name | Content |
|---|---|---|
| A | `DOMAIN` | `185.80.3.149` |
| CNAME | `www.DOMAIN` | `DOMAIN` |

**Immediately after**, go to **Workers & Pages → aya-site / ct-site → Settings → Domains & Routes → + Add → Custom domain**. Leave the subdomain field **empty** (meaning `DOMAIN`), then click **Add domain**.

### C. www → main domain

1. **DNS → + Add record:**

   | Type | Name | Target | Proxy status |
   |---|---|---|---|
   | CNAME | `www` | `DOMAIN` | **Proxied** (orange cloud) |

2. **Rules → + Create rule → Redirect Rule:**
   - Rule name: `www to root`
   - If: **Custom filter expression**, Field `Hostname`, Operator `equals`, Value `www.DOMAIN`
   - Then: Type **Dynamic**, Expression `concat("https://DOMAIN", http.request.uri.path)`, Status code `301`, **Preserve query string** ✅
   - Click **Deploy**.

**Do not touch:** TXT records (SPF, DKIM `default._domainkey`, verification codes), SRV records, NS records, or `cpanel`, `webmail`, `whm`, `autoconfig`, `autodiscover`.

## 10. After going live

- Make one real PayPal purchase to check the payment, the email and the download link.
- In Google Search Console, submit `https://DOMAIN/sitemap.xml`.

---

## Local commands (in the site's folder)

| What | Command |
|---|---|
| Install packages (first time) | `npm ci` |
| Run locally while editing | `npm run dev` → http://localhost:3000 |
| Production build + run | `npx next build` then `npm run start` |
| Test in the Cloudflare runtime | `npm run preview:cloudflare` |
| Deploy from your PC (instead of GitHub builds) | `npm run deploy:cloudflare` |
