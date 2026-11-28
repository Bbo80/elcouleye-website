# El Couleye – website

Website for vakantiewoning El Couleye, Heyd (Durbuy): https://www.elcouleye.be

A single `index.html` (HTML, CSS and JavaScript only). There is no build step and nothing needs to be installed.

## Features
- Single-page site: the house, layout, photos, prices, surroundings, FAQ, contact
- Booking module with four stay types (weekend, midweek, week, long weekend)
- Live availability from Google Calendar (free/busy only, guest details stay private)
- Automatic price calculation: season/holiday rate, cleaning, energy, tourist tax, deposit
- Booking request by e-mail or via Formspree
- All 77 existing photos in a filterable gallery (outside, living area, bedrooms, wellness, evening, winter) with a full-screen viewer, plus photos in the hero, highlight cards, floor-plan rows and contact section

## Setup
All settings are at the bottom of `index.html`, in the `<script>`:

| Setting | What it does |
|---|---|
| `CONFIG.API_KEY` | Google Calendar API key (empty = demo mode with made-up bookings) |
| `CONFIG.CAL_ID` | ID of the Google Calendar to read |
| `CONFIG.FORM_ENDPOINT` | Formspree URL (empty = opens the visitor's e-mail app) |
| `RATES` | Prices per season / holiday |
| `PERIODS` | Holiday dates that set the price (update every year) |
| `LONGWE` | Long weekends: arrival day, number of nights, price |
| `PHOTOS` | Gallery photos: file name, category, caption |

1. Google Calendar → Settings → "Access permissions for events" → Make available to public → **"See only free/busy (hide details)"**.
2. Google Cloud Console → enable *Google Calendar API* → create an API key → restrict it to `https://www.elcouleye.be/*`.
3. Fill in `API_KEY` and upload `index.html` to your hosting.

Enter bookings in your calendar with the real arrival and departure times (e.g. Fri 16:00 → Sun 19:00), not as all-day events.

## Photos
Photos are loaded from `https://www.elcouleye.be/gallery_gen/` (the existing folder on your web server). Keep that folder on the server when you replace the old site, or copy it into this repository and change `IMG` in the script and the image URLs in the HTML to `gallery_gen/`.
