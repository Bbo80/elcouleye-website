# El Couleye – website

Website for vakantiewoning El Couleye, Heyd (Durbuy): https://www.elcouleye.be

A single `index.html` (HTML, CSS and JavaScript only). There is no build step and nothing needs to be installed.

## Features
- Single-page site: the house, layout, photos, prices, surroundings, FAQ, contact
- Booking module: guests click a free arrival day (Friday or Monday), then a departure day. Friday: weekend (→ Sun 19:00), long weekend (→ Mon 10:00) or week (→ Fri). Monday: midweek (→ Fri) or week (→ Mon)
- Live availability from Google Calendar (free/busy only, guest details stay private)
- Automatic price calculation: season/holiday rate, cleaning, energy, tourist tax, deposit
- Booking request sent straight from the website: e-mail to info@elcouleye.be + yellow "Aanvraag website" event in Google Calendar (via `apps-script/Code.gs`)
- All 77 existing photos in a filterable gallery (outside, living area, bedrooms, wellness, evening, winter) with a full-screen viewer, plus photos in the hero, highlight cards, floor-plan rows and contact section

## Setup
All settings are at the bottom of `index.html`, in the `<script>`:

| Setting | What it does |
|---|---|
| `CONFIG.API_KEY` | Google Calendar API key (empty = demo mode with made-up bookings) |
| `CONFIG.CAL_ID` | ID of the Google Calendar to read |
| `CONFIG.FORM_ENDPOINT` | URL of the Google Apps Script web app (empty = opens the visitor's e-mail app) |
| `RATES` | Prices per season / holiday |
| `PERIODS` | Holiday dates that set the price (update every year) |
| `OPTS` | Stay options: arrival weekday(s), nights, departure time, energy cost |
| `EXTRA_NIGHT` | Long weekend price = weekend price + this, unless `RATES` gives its own `lang` price |
| `PHOTOS` | Gallery photos: file name, category, caption |

1. Google Calendar → Settings → "Access permissions for events" → Make available to public → **"See only free/busy (hide details)"**.
2. Google Cloud Console → enable *Google Calendar API* → create an API key → restrict it to `https://www.elcouleye.be/*`.
3. Fill in `API_KEY` and upload `index.html` to your hosting.

Enter bookings in your calendar with the real arrival and departure times (e.g. Fri 16:00 → Sun 19:00), not as all-day events.

## Photos
Photos are loaded from `https://www.elcouleye.be/gallery_gen/` (the existing folder on your web server). Keep that folder on the server when you replace the old site, or copy it into this repository and change `IMG` in the script and the image URLs in the HTML to `gallery_gen/`.

## Formulier: e-mail + agenda (Google Apps Script)
`apps-script/Code.gs` receives each booking request, e-mails it to info@elcouleye.be (reply goes straight to the guest) and adds a yellow event **"Aanvraag website – naam"** on the requested dates in the Google Calendar. Free, runs on your own Google account.

1. Sign in to Google as **infoelcouleyebe@gmail.com** and open https://script.google.com → **New project**. Name it "El Couleye boekingen".
2. Replace everything in `Code.gs` with the contents of `apps-script/Code.gs` from this repository.
3. *(Optional)* Left menu **Services (+)** → **Google Calendar API** → **Add**. Or: ⚙ **Project Settings** → tick **Show "appsscript.json" manifest file in editor** → open `appsscript.json` and replace its contents with `apps-script/appsscript.json`. With this service, requests go into your main calendar as "Free". Without it, the script creates a separate yellow calendar **"Aanvragen website"** in the same Google account (shown alongside your own calendar, does not block dates).
4. Choose the function **test** at the top and click **Run**. Allow the permissions (mail + calendar). You should get a test e-mail and a yellow test event on 1 January 2027 – delete it afterwards.
5. **Deploy → New deployment** → type **Web app** → *Execute as*: **Me** · *Who has access*: **Anyone** → **Deploy**. Copy the web app URL (`https://script.google.com/macros/s/…/exec`).
6. Paste that URL into `FORM_ENDPOINT` in `index.html`.

After changing `Code.gs` later: **Deploy → Manage deployments → Edit → Version: New version**, so the URL stays the same.

`BLOCK_DATES` in `Code.gs`: `false` (default) = a request does **not** block the dates on the website; it only blocks once you change/confirm the booking in your calendar. `true` = the dates show as busy as soon as a request comes in.

## Talen (NL / FR / EN / DE)
De site is in het Nederlands geschreven; de vertalingen staan in `TR` bovenaan het script (`"Nederlandse tekst":["Frans","Engels","Duits"]`).
- **Tekst wijzigen:** pas de Nederlandse tekst in de HTML aan **en** dezelfde sleutel in `TR` (anders valt die zin terug op Nederlands).
- Taalkeuze: knop met vlag rechtsboven. De site kiest automatisch de taal van de browser, onthoudt de keuze, en `?lang=fr` (of `en`, `de`, `nl`) in de link forceert een taal.
- Aanvragen komen altijd in het Nederlands binnen, met de taal van de bezoeker vermeld ("Taal website").

## Statistieken (AWStats)
AWStats leest de logbestanden van de server, dus het blijft gewoon werken. Laat de mappen `/awstats/`, `/gallery_gen/` en `/stats/` op de server staan.

Extra tellers zonder cookies: bij een actie vraagt de site een leeg bestand op uit `/stats/`, dat AWStats als pagina telt. Bekijk ze in AWStats onder **Pagina-URL's** (alles in `/stats/`):

| Bestand | Betekenis |
|---|---|
| `taal-nl/fr/en/de.html` | bezoek in die taal (1× per bezoek per taal) |
| `fotos-bekeken.html` | fotoviewer geopend (1× per bezoek) |
| `kalender-aankomst.html` | aankomstdag gekozen in de kalender (1× per bezoek) |
| `verblijf-weekend/lang/midweek/week.html` | verblijfsduur gekozen |
| `aanvraag-verstuurd.html` | boekingsaanvraag automatisch verstuurd |
| `vraag-verstuurd.html` | vraag via het contactformulier verstuurd |
| `aanvraag-via-mail.html` | aanvraag via de e-mailknop (automatisch versturen lukte niet) |

Uitzetten: `STATS:''` in `CONFIG`.

## Contactformulier
Het formulier "Stel uw vraag" bij Contact gebruikt hetzelfde Apps Script (`soort: 'contact'`): enkel een e-mail naar info@elcouleye.be (antwoorden gaat naar de vraagsteller), geen agenda-afspraak. Alleen het e-mailadres wordt gecontroleerd.
Na een wijziging aan `Code.gs`: **Implementeren → Implementaties beheren → bewerken → Nieuwe versie**, zodat de URL dezelfde blijft.

## Kopie voor de klant
Bij elke boekingsaanvraag en elke vraag krijgt de klant automatisch een kopie van de mail die naar info@elcouleye.be gaat, met een korte inleiding in de taal die hij op de website gebruikte (NL/FR/EN/DE). Antwoorden op die kopie komt bij info@elcouleye.be terecht. Uitzetten: `SEND_COPY: false` in `Code.gs`.

## Vertalingen controleren
`tools/check_vertalingen.py` controleert of **elke** Nederlandse tekst op de site (pagina, veelgestelde vragen, fotobijschriften, kalender, formulieren, tarieven) een Franse, Engelse en Duitse vertaling heeft in `TR`.
- Uitvoeren: `python3 tools/check_vertalingen.py` — toont welke zin(nen) nog geen vertaling hebben, of "OK".
- Automatisch: bij elke wijziging aan `index.html` op GitHub draait de controle (tabblad **Actions**, "Vertalingen controleren"). Ontbreekt er een vertaling, dan kleurt ze rood, stuurt GitHub u een e-mail, en toont de melding welke zin(nen) het zijn.

Nieuwe vraag bij Veelgestelde vragen? Voeg de vraag en het antwoord in het Nederlands toe in de HTML **en** als sleutel in `TR` met de drie vertalingen (of vraag het aan Claude).
