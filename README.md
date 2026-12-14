# Handheld Vows

Landing page for Handheld Vows: camcorder rental and wedding film editing for couples across Canada.

`index.html` is a single self-contained page (HTML, CSS and JavaScript inline; fonts from Google Fonts). Open it in a browser to view it.

Draft status: contact details are placeholders, gift cards and add-on prices are proposals, and the booking form is not connected to anything yet.

## Going live

- `index.html`: the site. Fill in `endpoint` (and optionally `posthogKey`) in the `const C={` block near the top of the script.
- `backend/Code.gs`: Google Apps Script backend. It handles availability, booking requests, reminder sign-ups and emails.
- `docs/SETUP.md`: step-by-step setup for Workspace, Route 53, Netlify, Stripe and PostHog.
- `docs/emails.md`: lifecycle email templates.
- `privacy.html`, `robots.txt`, `sitemap.xml`, `netlify.toml`: the site's supporting files.

Until `endpoint` is set, the booking form says plainly that nothing was sent.
