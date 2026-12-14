/**
 * Handheld Vows booking backend (Google Apps Script, runs in your Google Workspace account).
 *
 * What it does:
 *   GET  ?action=availability  -> which days your camcorders are already out (read by the calendar)
 *   POST {type:'booking',...}  -> logs the request in the Bookings sheet, emails your inbox,
 *                                 and emails the couple a copy of their request
 *   POST {type:'reminder',...} -> logs a "remind me" sign-up in the Reminders sheet
 *
 * Setup is in docs/SETUP.md. In short: make a Google Sheet, open Extensions > Apps Script,
 * paste this file, run setup() once, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone) and paste the /exec URL into index.html.
 */

const SETTINGS = {
  inbox: 'contact@handheldvows.com',   // where new requests are emailed
  fromAlias: 'contact@handheldvows.com', // replies to couples come from this address if it is a Gmail "send as" alias
  fromName: 'Handheld Vows',
  inventory: 3,                      // how many camcorders you own. Change as you buy more.
  shipLead: 6,                       // keep in step with index.html: kit leaves this many days before the wedding
  returnTransit: 5,                  // keep in step with index.html: days from ship-back until the kit is ready again
  maxPerHour: 30,                    // most form submissions accepted per hour, site-wide
  blockingStatuses: ['held', 'confirmed', 'paid', 'shipped', 'out'] // statuses that take a camera off the calendar
};

const BOOKING_HEADERS = ['Received', 'Status', 'Name', 'Email', 'Package', 'Cameras', 'Wedding date',
  'Second event', 'Kit arrives', 'Ship back', 'Extra days', 'Add-ons', 'Postal code', 'Total (C$)',
  'Marketing consent', 'Page', 'Notes'];
const REMINDER_HEADERS = ['Received', 'Email', 'Consent', 'Page'];
const STATUSES = ['requested', 'held', 'confirmed', 'paid', 'shipped', 'out', 'returned', 'cancelled', 'declined'];

/** Run once from the Apps Script editor: creates the sheets, headers and the status dropdown. */
function setup() {
  const ss = SpreadsheetApp.getActive();
  const b = sheet_(ss, 'Bookings', BOOKING_HEADERS);
  sheet_(ss, 'Reminders', REMINDER_HEADERS);
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build();
  b.getRange(2, 2, b.getMaxRows() - 1, 1).setDataValidation(rule);
  b.getRange('G:J').setNumberFormat('yyyy-mm-dd');
  Logger.log('Sheets ready. Gmail aliases this account can send as: ' + GmailApp.getAliases().join(', '));
}

function doGet(e) {
  const action = e && e.parameter && e.parameter.action;
  if (action !== 'availability') return json_({ ok: false, error: 'unknown action' });
  return json_({ ok: true, inventory: SETTINGS.inventory, used: usedByDay_() });
}

function doPost(e) {
  if (!e || !e.postData || e.postData.contents.length > 8000) return json_({ ok: false, error: 'too large' });
  let data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad json' }); }
  if (!data || typeof data !== 'object') return json_({ ok: false, error: 'bad json' });
  // Honeypot: real people never fill the hidden "company" field. Pretend it worked and do nothing.
  if (data.company) return json_({ ok: true });
  // Site-wide cap so the form can't be used to spam inboxes with auto-replies.
  if (tooMany_('*all*', SETTINGS.maxPerHour)) return json_({ ok: false, error: 'busy' });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (data.type === 'booking') return json_(booking_(data));
    if (data.type === 'reminder') return json_(reminder_(data));
    return json_({ ok: false, error: 'unknown type' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server error' });
  } finally {
    lock.releaseLock();
  }
}

function booking_(d) {
  const email = clean_(d.email, 120);
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: 'email' };
  if (tooMany_(email)) return { ok: false, error: 'rate' };
  const wedding = date_(d.weddingDate);
  if (!wedding) return { ok: false, error: 'date' };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (wedding < addDays_(today, 2) || wedding > addDays_(today, 730)) return { ok: false, error: 'date' };
  const row = {
    'Received': new Date(), 'Status': 'requested', 'Name': clean_(d.name, 80), 'Email': email,
    'Package': clean_(d.package, 40), 'Cameras': Number(d.cameras) === 2 ? 2 : 1, 'Wedding date': wedding,
    'Second event': date_(d.secondDate) || '', 'Kit arrives': date_(d.kitArrives) || '', 'Ship back': date_(d.shipBack) || '',
    'Extra days': Math.max(0, Math.min(4, Number(d.extraDays) || 0)),
    'Add-ons': (Array.isArray(d.addons) ? d.addons : []).map(a => clean_(a, 40)).join(', '),
    'Postal code': clean_(d.postal, 7), 'Total (C$)': Number(d.total) || '', 'Marketing consent': d.marketing ? 'yes' : 'no',
    'Page': clean_(d.page, 200), 'Notes': ''
  };
  const sh = sheet_(SpreadsheetApp.getActive(), 'Bookings', BOOKING_HEADERS);
  sh.appendRow(BOOKING_HEADERS.map(h => row[h]));
  notifyInbox_(row);
  confirmToCouple_(row);
  return { ok: true };
}

function reminder_(d) {
  const email = clean_(d.email, 120);
  if (!/^\S+@\S+\.\S+$/.test(email) || d.consent !== true) return { ok: false, error: 'email' };
  if (tooMany_(email)) return { ok: false, error: 'rate' };
  sheet_(SpreadsheetApp.getActive(), 'Reminders', REMINDER_HEADERS).appendRow([new Date(), email, 'yes, express (website form)', clean_(d.page, 200)]);
  return { ok: true };
}

/** Days with cameras already out, from rows whose Status takes a camera off the calendar. */
function usedByDay_() {
  const sh = SpreadsheetApp.getActive().getSheetByName('Bookings');
  const used = {};
  if (!sh || sh.getLastRow() < 2) return used;
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, BOOKING_HEADERS.length).getValues();
  const col = name => BOOKING_HEADERS.indexOf(name);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  rows.forEach(r => {
    if (SETTINGS.blockingStatuses.indexOf(String(r[col('Status')]).toLowerCase()) < 0) return;
    const cams = Number(r[col('Cameras')]) || 1;
    const wedding = asDate_(r[col('Wedding date')]);
    if (wedding) {
      const back = asDate_(r[col('Ship back')]) || returnDate_(wedding, Number(r[col('Extra days')]) || 0);
      mark_(used, addDays_(wedding, -SETTINGS.shipLead), addDays_(back, SETTINGS.returnTransit), cams, today);
    }
    const second = asDate_(r[col('Second event')]);
    if (second) mark_(used, addDays_(second, -SETTINGS.shipLead), addDays_(returnDate_(second, 0), SETTINGS.returnTransit), cams, today);
  });
  return used;
}

function notifyInbox_(r) {
  const tz = Session.getScriptTimeZone();
  const f = d => d ? Utilities.formatDate(d, tz, 'EEE MMM d, yyyy') : 'none';
  const body = [
    'New booking request', '',
    'Name: ' + r['Name'], 'Email: ' + r['Email'], 'Package: ' + r['Package'],
    'Wedding: ' + f(r['Wedding date']), 'Second event: ' + f(r['Second event']),
    'Kit arrives: ' + f(r['Kit arrives']), 'Ship back: ' + f(r['Ship back']),
    'Extra days: ' + r['Extra days'], 'Add-ons: ' + (r['Add-ons'] || 'none'),
    'Postal code: ' + (r['Postal code'] || 'not given'), 'Total before tax: C$' + r['Total (C$)'],
    'Marketing consent: ' + r['Marketing consent'], '',
    'Next: check the calendar, set Status to "held" in the Bookings sheet, then reply with the checkout link.'
  ].join('\n');
  MailApp.sendEmail({ to: SETTINGS.inbox, replyTo: r['Email'], name: 'Handheld Vows website',
    subject: 'Booking request: ' + r['Name'] + ', ' + f(r['Wedding date']), body: body });
}

function confirmToCouple_(r) {
  const tz = Session.getScriptTimeZone();
  const first = (r['Name'] || '').split(' ')[0];
  const wedding = Utilities.formatDate(r['Wedding date'], tz, 'EEEE, MMMM d');
  const body = [
    'Hi' + (first ? ' ' + first : '') + ',', '',
    'Thanks for your request. Here is what you asked for:', '',
    'Package: ' + r['Package'], 'Wedding: ' + wedding,
    r['Add-ons'] ? 'Add-ons: ' + r['Add-ons'] : '', r['Extra days'] ? 'Extra days: ' + r['Extra days'] : '',
    'Total before tax: C$' + r['Total (C$)'], '',
    'We will check the calendar and reply within one business day to confirm your date. Our reply includes a secure checkout link. Nothing is charged until you use it.', '',
    'Questions? Just reply to this email.', '', 'Handheld Vows', 'https://handheldvows.com'
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
  const opts = { name: SETTINGS.fromName, replyTo: SETTINGS.inbox };
  if (GmailApp.getAliases().indexOf(SETTINGS.fromAlias) >= 0) opts.from = SETTINGS.fromAlias;
  GmailApp.sendEmail(r['Email'], 'We got your Handheld Vows request for ' + wedding, body, opts);
}

/* ---------- helpers ---------- */
function sheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) { sh.appendRow(headers); sh.setFrozenRows(1); sh.getRange(1, 1, 1, headers.length).setFontWeight('bold'); }
  return sh;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
/** Trim, cap length, and stop spreadsheet formula injection. */
function clean_(v, max) {
  // Strip control characters (incl. newlines, so nothing can break an email header), cap length,
  // and neutralise spreadsheet formula injection.
  let s = String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@|%]/.test(s)) s = "'" + s;
  return s;
}
function date_(v) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
function asDate_(v) { if (v instanceof Date && !isNaN(v)) { const d = new Date(v); d.setHours(0, 0, 0, 0); return d; } return date_(v); }
function addDays_(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
function returnDate_(d, extra) { let r = addDays_(d, 1 + extra); while (r.getDay() === 0 || r.getDay() === 6) r = addDays_(r, 1); return r; }
function key_(d) { return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
function mark_(used, a, b, cams, today) { for (let x = new Date(a); x <= b; x = addDays_(x, 1)) { if (x < today) continue; const k = key_(x); used[k] = (used[k] || 0) + cams; } }
/** At most 5 submissions per email address per hour. */
function tooMany_(email, limit) {
  const c = CacheService.getScriptCache(), k = 'n:' + email.toLowerCase(), n = Number(c.get(k) || 0);
  if (n >= (limit || 5)) return true; c.put(k, String(n + 1), 3600); return false;
}
