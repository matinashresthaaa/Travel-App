# Genuine Travel and Tours

A travel-agency landing page with domestic and international destination sections, plus the existing account registration and login screens.

## Files

- `index.html`, `site.css`, and `site.js` create the responsive hero, rotating Nepal photos, and domestic/international destination sections.
- `auth.html`, `styles.css`, and `app.js` preserve the account screens and local demo authentication.
- Destination photos include visible photographer and license credits.

## Run locally

Start a local web server in this folder:

```sh
python3 -m http.server 4173
```

Open `http://localhost:4173/` and select Explore Destinations to browse the destination sections. Search filters the destinations shown on the site, and heart buttons save favorites in the current browser; View favorite destinations displays saved cards from the domestic and international collections. Book Flights opens an on-page form with compact, searchable airport suggestions. Domestic mode lists Nepal airports marked as having scheduled service; International mode searches the worldwide airport dataset. Focusing or entering a passenger count reveals inquiry fields for each passenger: every name is required, while only Passenger 1's phone number and email are required. The Contact link in the header opens the contact section, where visitors can email `matina@gmail.com`. The local airport snapshots in `data/` come from [OurAirports](https://ourairports.com/data/) and are public domain. Live flight schedules, fares, inquiry delivery, and ticket booking are not connected yet. Profile opens Login for guests and saved profile details for signed-in users.