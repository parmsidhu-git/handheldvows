# Going live: setup guide

This takes about an hour. You'll need:

- Admin access to the amarifilms.com Google Workspace
- The Route 53 hosted zone for handheldvows.com

It adds no new paid Google account. Handheld Vows mail gets its own label inside the existing Amari mailbox.

Work through the steps in order. Some steps wait on DNS changes, which can take up to an hour to take effect.

---

## 1. Add handheldvows.com to Google Workspace (free)

1. Sign in to the Google Admin console (admin.google.com) as the amarifilms.com admin.
2. Go to **Account → Domains → Manage domains → Add a domain**.
3. Enter `handheldvows.com`.
4. Choose **Secondary domain**. Don't choose "User alias domain", which would mirror every Amari address.
5. Google shows a TXT verification record. Keep that tab open and do step 2 below.
6. Once the record is in Route 53, come back and click **Verify**.

Secondary domains are included in your current Workspace plan at no extra cost.

## 2. Route 53 DNS records

Open Route 53 → Hosted zones → handheldvows.com → **Create record** for each row below.

| Name | Type | Value | Why |
|---|---|---|---|
| (blank) | TXT | `google-site-verification=…` (from step 1) | Proves to Google you own the domain |
| (blank) | MX | `1 smtp.google.com` | Delivers @handheldvows.com mail to Workspace |
| (blank) | TXT | `v=spf1 include:_spf.google.com ~all` | Lets Gmail send as @handheldvows.com |
| `google._domainkey` | TXT | the DKIM key from Admin → Apps → Gmail → Authenticate email (select handheldvows.com) | Signs outgoing mail so it doesn't land in spam |
| `_dmarc` | TXT | `v=DMARC1; p=none; rua=mailto:contact@handheldvows.com` | Reports on spoofing; tighten to `p=quarantine` after a month |
| (blank) | A | `75.2.60.5` | Points the site at Netlify (step 6) |
| `www` | CNAME | `<your-site>.netlify.app` | www goes to Netlify, which redirects to the bare domain |

Some notes on these records:

- **Root TXT values:** Route 53 allows only one TXT record set at the root. Put both root TXT values (verification and SPF) in the same record, one value per line.
- **DKIM:** after adding the DKIM record, go back to Admin → Gmail → Authenticate email and click **Start authentication**.
- **Netlify:** if Netlify shows a different load-balancer IP when you add the domain, use the one Netlify shows.

## 3. Create contact@handheldvows.com as an alias (free)

1. In the Admin console go to **Directory → Users**.
2. Click the Amari user who should receive Handheld Vows mail.
3. Open **User information → Alternate email addresses (email aliases)**.
4. Add `contact` @ `handheldvows.com`.

Mail to contact@handheldvows.com now arrives in that person's inbox, with no new licence.

## 4. Give it its own inbox inside Gmail

Signed in as that Amari user:

1. **Make a label for Handheld Vows mail.**
   1. Go to Gmail → Settings → **Filters and blocked addresses → Create a new filter**.
   2. In **To**, enter `contact@handheldvows.com`, then click **Create filter**.
   3. Tick **Skip the Inbox**, **Apply the label** (new label: `Handheld Vows`), and **Never send it to Spam**.
   4. Create the filter.
2. **Reply as Handheld Vows.**
   1. Go to Settings → **Accounts → Send mail as → Add another email address**.
   2. Name: `Handheld Vows`. Address: `contact@handheldvows.com`.
   3. Leave "Treat as an alias" ticked.
   4. Also set **When replying to a message: Reply from the same address the message was sent to**.
3. **Optional, recommended: a separate inbox view.** Settings → Inbox → Inbox type: **Multiple inboxes**, with section 1 set to `label:handheld-vows`. Handheld Vows mail then sits in its own panel.

## 5. Booking backend (Google Sheet + Apps Script)

Do this signed in as the same Amari user, so the auto-reply can send from the alias.

1. **Create the Sheet and set up the script.**
   1. Create a Google Sheet named **Handheld Vows bookings**.
   2. Open **Extensions → Apps Script**.
   3. Delete the sample code and paste in all of [`backend/Code.gs`](../backend/Code.gs).
   4. At the top, set `inventory` to the number of camcorders you own.
   5. Click **Save**.
   6. Choose the `setup` function in the toolbar and click **Run**.
   7. Approve the permissions. It asks for Sheets, Gmail send and Mail access, all for your own account.
   8. Check the run log. It lists your send-as aliases, and `contact@handheldvows.com` must be among them; if it isn't, finish step 4 first.
2. **Deploy it.**
   1. Click **Deploy → New deployment**, choose the type **Web app**, and set:
      - Execute as: **Me**
      - Who has access: **Anyone**
   2. Click **Deploy** and copy the URL that ends in `/exec`.
3. **Connect the site.** In `index.html`, find `const C={` near the top of the script and paste the URL into `endpoint:''`. Commit and push.
4. **Test it.** Book a date on the live site using your own email. You should get:
   - A new row in the **Bookings** sheet
   - An email at contact@handheldvows.com (under the label)
   - A confirmation email sent as Handheld Vows

### Running bookings day to day

- Each request lands in **Bookings** with Status `requested`. It does **not** block the calendar yet.
- When you accept a request, set Status to `held` (or `confirmed` or `paid`). The calendar on the site now greys out those days for one camera, or two for the Double Take.
- Use `returned` once the kit is back. Use `cancelled` or `declined` to free the dates.
- To block days for maintenance or your own use, add a row with a name like "Maintenance", Status `held`, Cameras, and the dates.
- **If you change the script later:** Deploy → Manage deployments → edit → Version: **New version**. This keeps the same URL.

## 6. Hosting on Netlify (free tier)

1. Create a Netlify account and choose **Add new site → Import an existing project → GitHub**.
2. Authorize Netlify for the `parmsidhu-git/handheldvows` repo only.
3. Leave the build command empty and set the publish directory to `.` (the included `netlify.toml` already sets this).
4. In **Domain management**, add `handheldvows.com` and `www.handheldvows.com`, then create the Route 53 A and CNAME records from step 2.
5. Netlify issues the HTTPS certificate on its own once DNS resolves.

Every push to `main` now deploys the site.

## 7. Payments (Stripe Payment Links): done

The **Handheld Vows** Stripe account (separate from Amari Films, same login) has these products, all CAD with prices before tax:

| Product | Price |
|---|---|
| The Single Take | C$1,039 |
| The Double Take | C$1,409 |
| Second event | C$370 |
| Add-on: Digital camera | C$105 |
| Add-on: Tall tripod | C$45 |
| Add-on: Mini microphone | C$70 |
| Extra rental day | C$35 (1 to 4) |

Payment links:

- **The Single Take:** https://buy.stripe.com/9B64gyabscZD1SiaBmfMA00
- **The Double Take:** https://buy.stripe.com/5kQ00i3N49Nr7cCcJufMA01

Each link asks for a Canadian shipping address, a phone number and the wedding date. The couple can tick the second event, add-ons and extra days on the checkout page, so one link per package covers every combination.

**For each confirmed booking:**

1. Send the link for their package in the "date confirmed" email.
2. Stripe emails you when they pay. Set the Bookings row to `paid`.
3. Check that the extras they paid for match their request.

**Still to do in the Stripe dashboard:**

- **Branding:** Settings → Branding. Add the logo, set the colour to marigold #ffb627, and set the public business name to Handheld Vows.
- **Card statement name:** Settings → Public details. Set the statement descriptor to `HANDHELD VOWS`.
- **Tax:** Settings → Tax. Add your GST/HST registration and turn on Stripe Tax. Then edit each payment link and turn on **Collect tax automatically**. Until then, the links charge prices without tax.

## 8. Analytics (PostHog, optional)

1. Create a PostHog project (Cloud US or EU) and copy its **Project API key** (starts `phc_`).
2. Paste it into `posthogKey:''` in `index.html`. If you chose EU, set `posthogHost` to `https://eu.i.posthog.com`.
3. The site runs PostHog without cookies (`persistence:'memory'`) and sends only these events:
   - `date_selected`
   - `package_selected`
   - `request_submitted`
   - `request_failed`
   - `reminder_signup`
   - page views
4. Build a funnel from page view → date_selected → request_submitted to see where couples drop off.

## 9. Before you announce it

- [ ] A lawyer has reviewed `privacy.html` and the rental terms on the page.
- [ ] Decide whether you ship to Quebec. If yes, the site needs French and Law 25 privacy updates.
- [ ] Replace the drawn camcorder with real photos of the kit, and add a real sample film when you have one.
- [ ] Add real reviews once the founding couples send them (never placeholder quotes).
- [ ] Do one full test booking end to end, including a Stripe test payment.
