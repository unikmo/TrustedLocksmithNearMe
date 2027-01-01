# Hosting on HostEurope (cPanel)

Trusted Locksmith is hosted on HostEurope only. The site is built on GitHub, uploaded
as one package, and run as a Node.js process that Apache forwards the domain to.
This is the method HRdelta already uses on HostEurope.

## Check first (cPanel / SSH)
- SSH access works, and `flock` exists: `command -v flock`
- Node.js 22 (20.9 at least): `node -v`. Note the full path: `command -v node`
- Port 3201 is free: `ss -ltn | grep 3201` shows nothing
- Enough memory for one more Node app
- `.htaccess` can proxy with `[P]` (it does if HRdelta runs on the same account)

Stop if one of these fails. Do not change other sites or their cron jobs.

## Build the package
On GitHub: Actions > "Build HostEurope package" > Run workflow. Download `tlnm-site`
and unzip it to get `tlnm-site.tar.gz`. Public intake uses Host Europe SQLite by
default, or MySQL when `MYSQL_HOST`, `MYSQL_USER` and `MYSQL_DATABASE` are set.

## First install
1. Create a private folder outside `public_html`, for example `~/tlnm`.
2. Upload `tlnm-site.tar.gz`, `deploy.sh`, `watchdog.sh` into it.
3. Copy `env.example` to `~/tlnm/app.env`, fill it in, then `chmod 600 app.env`.
   Set `TLNM_SQLITE_PATH` to `~/tlnm/data/tlnm.sqlite`, or fill the optional
   `MYSQL_*` values to use Host Europe MySQL. Add `STRIPE_SECRET_KEY` and
   `STRIPE_WEBHOOK_SECRET` before USD card/ACH checkout can start.
   Mail defaults to SMTP: `MAIL_TRANSPORT=smtp`, `SMTP_HOST` (or
   `CONTACT_SMTP_HOST`), `SMTP_PORT=465`, `SMTP_USER` (or `CONTACT_SMTP_USER`),
   `SMTP_PASSWORD` (or `CONTACT_SMTP_PASSWORD`), and `MAIL_FROM`.
   Optional: `MAIL_TRANSPORT=resend` with `RESEND_API_KEY`, or
   `MAIL_TRANSPORT=mailgun` with `MAILGUN_API_KEY` and `MAILGUN_DOMAIN`.
   Set `ADMIN_NOTIFY_EMAIL` for registration, lead, report and checkout alerts.
   `CONTACT_TO_EMAIL` remains accepted. `MAIL_DRY_RUN=1` logs mail instead of sending.
4. `chmod 700 deploy.sh watchdog.sh && ./deploy.sh tlnm-site.tar.gz`
5. Add the cron job (every minute), with your real paths:
   `* * * * * NODE_BIN=/full/path/to/node /bin/bash /home/USER/tlnm/watchdog.sh`
6. Check on the server: `curl -sI http://127.0.0.1:3201/` returns 200.
7. Back up the domain's `.htaccess`, then add the lines from `htaccess.txt` at the top.
8. Check https://trustedlocksmithnearme.com/nyc and send one test message from /contact.

## Update
Build a new package, upload it, run `./deploy.sh tlnm-site.tar.gz`. The site is
down for up to a minute while cron restarts it.

## Roll back
`ln -sfn ~/tlnm/releases/OLDER ~/tlnm/current && kill $(cat ~/tlnm/run/pid)`
To take the site off the proxy, restore the `.htaccess` backup.

## Scheduled job
The provider outreach email ran as a Vercel cron. It is off unless
`PROVIDER_OUTREACH_ENABLED` is set. If you switch it on, add `CRON_SECRET` to
`app.env` and this cron (weekdays 15:00 UTC; convert to the server's time zone):
`0 15 * * 1-5 curl -fsS -H "Authorization: Bearer $(grep ^CRON_SECRET= $HOME/tlnm/app.env | cut -d= -f2-)" http://127.0.0.1:3201/api/provider-outreach/run >/dev/null`

## Logs
`~/tlnm/run/app.log`
