# Sunday Lab staging preview (`https://test.sunday-software.com/web/`)

This directory documents and packages the protected Sunday Lab staging preview
for the official Sunday Software Solutions website. It does not change the
production Vercel deployment (production default `NEXT_PUBLIC_BASE_PATH` is
empty and serves from `/`).

## Runtime

- Repository working copy: `~/web` on Sunday Lab (`rnscth/sundaysoftware`).
- Loopback origin: `http://127.0.0.1:8794` (`sunday-website-staging.service`).
- Gateway route: `/etc/sunday-lab/test-gateway/apps/30-sunday-website.conf`
  mounted at `https://test.sunday-software.com/web/` behind the existing
  owner-only Cloudflare Access policy for `test.sunday-software.com`.
- Base path: `NEXT_PUBLIC_BASE_PATH=/web`
  (`next.config.ts` applies `basePath` and redirects `/web` to `/web/en`;
  `/web/` redirects to `/web/en` at the gateway; all Next assets, links,
  favicon/apple icon and contact API calls remain under `/web/`).
- Contact details and mail settings in `~/web/.env.local` are **synthetic
  placeholders only** (`mode 0600`, gitignored); no real phone, SMTP
  credentials, message delivery or external account is used.

## Local setup

```bash
cd ~/web
npm ci --no-audit --fund=false
# .env.local contains dummy values only:
# NEXT_PUBLIC_BASE_PATH=/web
# NEXT_PUBLIC_SITE_URL=https://test.sunday-software.com/web
# CONTACT_PHONE=+01 555 666 7777
# SMTP_USER=staging-placeholder@example.invalid
# SMTP_PASS=staging-placeholder-password
npx tsc --noEmit
npm run build
sudo -n install -m 0644 deploy/staging/sunday-website-staging.service /etc/systemd/system/sunday-website-staging.service
sudo -n systemctl daemon-reload
sudo -n systemctl enable --now sunday-website-staging.service
sudo -n install -m 0644 deploy/staging/30-sunday-website.conf /etc/sunday-lab/test-gateway/apps/30-sunday-website.conf
sudo -n nginx -t -c /etc/sunday-lab/test-gateway/nginx.conf
sudo -n systemctl reload sunday-lab-test-gateway.service
```

## Local verification

```bash
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' http://127.0.0.1:8792/web/
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8792/web/en
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8792/web/es
curl -sS -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8792/web/icon.svg
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8792/erp/
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8792/bookstack/login
```

The portal entry is declared in Sunday Workflows
`managed-demo/registry.json` (`sunday-website`, `/web/`,
`http://127.0.0.1:8794`) and rendered into the Sunday Test Portal at `/`.
Do not alter Cloudflare tunnel/Access configuration from this procedure; the
existing test-host protection applies. Do not expose `127.0.0.1:8794` directly.
