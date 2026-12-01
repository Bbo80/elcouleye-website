/**
 * El Couleye – boekingsaanvragen van de website
 *
 * Wat dit script doet bij elke aanvraag via het formulier op www.elcouleye.be:
 *   1. stuurt een e-mail naar info@elcouleye.be (antwoorden gaat rechtstreeks naar de gast)
 *   2. zet een afspraak "Aanvraag website – <naam>" in de Google Agenda op de gevraagde data
 *
 * Installatie: zie README.md in deze repository (sectie "Formulier: e-mail + agenda").
 */
const SETTINGS = {
  TO: 'info@elcouleye.be',                 // ontvanger van de aanvraag
  CALENDAR_ID: 'infoelcouleyebe@gmail.com',// agenda waarin de aanvraag komt
  BLOCK_DATES: false,  // false = aanvraag blokkeert de data NIET op de website (pas bij bevestiging)
                       // true  = data tonen meteen als bezet zodra er een aanvraag is
  COLOR_ID: '5',       // 5 = geel in Google Agenda, zodat aanvragen opvallen
  TZ: 'Europe/Brussels',
  MAX_PER_HOUR: 20     // eenvoudige bescherming tegen spam
};

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return out_({ ok: true });            // honeypot: robots vullen dit veld in
    if (d.soort === 'contact') {                          // vraag via het contactformulier: enkel e-mail
      if (!/^\S+@\S+\.\S+$/.test(String(d.email || ''))) return out_({ ok: false, error: 'Ongeldig e-mailadres' });
      if (!rateOk_()) return out_({ ok: false, error: 'Te veel aanvragen, probeer later opnieuw.' });
      sendQuestion_(d);
      return out_({ ok: true });
    }
    const err = validate_(d);
    if (err) return out_({ ok: false, error: err });
    if (!rateOk_()) return out_({ ok: false, error: 'Te veel aanvragen, probeer later opnieuw.' });

    sendMail_(d);
    addEvent_(d);
    return out_({ ok: true });
  } catch (x) {
    console.error(x);
    return out_({ ok: false, error: 'Serverfout' });
  }
}

function doGet() { return out_({ ok: true, service: 'El Couleye boekingsaanvragen' }); }

/* ---------- hulpfuncties ---------- */
const FIELDS = [
  ['naam', 'Naam'], ['email', 'E-mail'], ['telefoon', 'Telefoon'], ['type', 'Soort verblijf'],
  ['aankomst', 'Aankomst'], ['vertrek', 'Vertrek'], ['nachten', 'Nachten'],
  ['volwassenen', 'Volwassenen'], ['kinderen', 'Kinderen'], ['periode', 'Periode/tarief'],
  ['huurprijs', 'Huurprijs'], ['totaal_indicatief', 'Totaal (indicatief)'], ['bericht', 'Bericht'], ['taal', 'Taal website']
];

function validate_(d) {
  const s = k => String(d[k] == null ? '' : d[k]);
  if (!s('naam').trim() || s('naam').length > 100) return 'Naam ontbreekt';
  if (!/^\S+@\S+\.\S+$/.test(s('email')) || s('email').length > 150) return 'Ongeldig e-mailadres';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s('aankomst_iso')) || !/^\d{4}-\d{2}-\d{2}$/.test(s('vertrek_iso'))) return 'Ongeldige data';
  if (!/^\d{2}:\d{2}$/.test(s('in_tijd')) || !/^\d{2}:\d{2}$/.test(s('uit_tijd'))) return 'Ongeldige uren';
  if (s('bericht').length > 3000) return 'Bericht te lang';
  const p = (+d.volwassenen || 0) + (+d.kinderen || 0);
  if (p < 1 || p > 14) return 'Aantal personen moet tussen 1 en 14 liggen';
  return '';
}

function rateOk_() {
  const c = CacheService.getScriptCache(), k = 'n' + Utilities.formatDate(new Date(), SETTINGS.TZ, 'yyyyMMddHH');
  const n = +(c.get(k) || 0);
  if (n >= SETTINGS.MAX_PER_HOUR) return false;
  c.put(k, String(n + 1), 3700);
  return true;
}

const esc_ = v => String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const fmtVal_ = (k, v) => (k === 'huurprijs' || k === 'totaal_indicatief') && typeof v === 'number' ? '€ ' + v.toFixed(2).replace('.', ',') : String(v == null ? '' : v);

function text_(d) {
  return FIELDS.map(([k, l]) => l + ': ' + fmtVal_(k, d[k])).join('\n');
}

function sendMail_(d) {
  const rows = FIELDS.map(([k, l]) => `<tr><td style="padding:4px 12px 4px 0;color:#56655c">${l}</td><td style="padding:4px 0"><b>${esc_(fmtVal_(k, d[k])).replace(/\n/g, '<br>')}</b></td></tr>`).join('');
  MailApp.sendEmail({
    to: SETTINGS.TO,
    replyTo: String(d.email),
    name: 'Website El Couleye',
    subject: `Boekingsaanvraag ${d.type}: ${d.aankomst} – ${d.naam}`,
    body: 'Nieuwe boekingsaanvraag via de website\n\n' + text_(d) + '\n\nAntwoord op deze e-mail om de gast te contacteren.',
    htmlBody: `<p>Nieuwe boekingsaanvraag via de website:</p><table style="font:14px Arial,sans-serif;border-collapse:collapse">${rows}</table>
      <p style="font:13px Arial,sans-serif;color:#56655c">Antwoord op deze e-mail om de gast rechtstreeks te contacteren. De aanvraag staat ook in uw Google Agenda (geel).</p>`
  });
}

function sendQuestion_(d) {
  const v = k => String(d[k] == null ? '' : d[k]);
  const rows = [['Naam', v('naam')], ['E-mail', v('email')], ['Telefoon', v('telefoon')], ['Taal website', v('taal')]];
  MailApp.sendEmail({
    to: SETTINGS.TO,
    replyTo: v('email'),
    name: 'Website El Couleye',
    subject: 'Vraag via website – ' + (v('naam') || v('email')),
    body: rows.map(r => r[0] + ': ' + r[1]).join('\n') + '\n\nVraag:\n' + v('bericht'),
    htmlBody: '<table style="font:14px Arial,sans-serif">' + rows.map(r => `<tr><td style="padding:4px 12px 4px 0;color:#56655c">${r[0]}</td><td><b>${esc_(r[1])}</b></td></tr>`).join('') +
      '</table><p style="font:14px Arial,sans-serif;white-space:pre-wrap">' + esc_(v('bericht')) + '</p><p style="font:13px Arial,sans-serif;color:#56655c">Antwoord op deze e-mail om rechtstreeks te reageren.</p>'
  });
}

function addEvent_(d) {
  const parse = (day, time) => Utilities.parseDate(day + ' ' + time, SETTINGS.TZ, 'yyyy-MM-dd HH:mm');
  const start = parse(d.aankomst_iso, d.in_tijd), end = parse(d.vertrek_iso, d.uit_tijd);
  const title = 'Aanvraag website – ' + d.naam;

  // Manier 1: met de dienst "Google Calendar API" (Services) -> afspraak in de hoofdagenda, als "Beschikbaar".
  if (typeof Calendar !== 'undefined') {
    const iso = dt => Utilities.formatDate(dt, SETTINGS.TZ, "yyyy-MM-dd'T'HH:mm:ssXXX");
    Calendar.Events.insert({
      summary: title, description: text_(d),
      start: { dateTime: iso(start), timeZone: SETTINGS.TZ },
      end: { dateTime: iso(end), timeZone: SETTINGS.TZ },
      transparency: SETTINGS.BLOCK_DATES ? 'opaque' : 'transparent',
      colorId: SETTINGS.COLOR_ID
    }, SETTINGS.CALENDAR_ID);
    return;
  }

  // Manier 2 (zonder extra dienst): aparte agenda "Aanvragen website" in hetzelfde Google-account.
  // Die verschijnt gewoon mee in Google Agenda, maar blokkeert de data op de website niet.
  // Met BLOCK_DATES: true komt de aanvraag wel in de hoofdagenda (en blokkeert ze de data).
  const cal = SETTINGS.BLOCK_DATES ? CalendarApp.getCalendarById(SETTINGS.CALENDAR_ID) : requestsCalendar_();
  const ev = cal.createEvent(title, start, end, { description: text_(d) });
  try { ev.setColor(CalendarApp.EventColor.YELLOW); } catch (x) {}
}

function requestsCalendar_() {
  const name = 'Aanvragen website';
  const found = CalendarApp.getCalendarsByName(name);
  if (found.length) return found[0];
  const cal = CalendarApp.createCalendar(name, { color: CalendarApp.Color.YELLOW });
  return cal;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Eén keer uitvoeren in de editor: geeft toestemming en test e-mail + agenda. */
function test() {
  const r = doPost({ postData: { contents: JSON.stringify({
    naam: 'Test Website', email: 'info@elcouleye.be', telefoon: '', type: 'Weekend',
    aankomst: 'vrijdag 1 januari 2027', vertrek: 'zondag 3 januari 2027', nachten: 2,
    aankomst_iso: '2027-01-01', vertrek_iso: '2027-01-03', in_tijd: '16:00', uit_tijd: '19:00',
    volwassenen: 2, kinderen: 0, periode: 'Test', huurprijs: 0, totaal_indicatief: 0, bericht: 'Dit is een test. Mag verwijderd worden.'
  }) } });
  console.log(r.getContent());
}
