# Genuine Travel and Tours

A travel-agency landing page with domestic and international destinations, browser-saved favorites, AI-assisted destination search, and an OpenRouter free-model travel chat assistant. The existing account registration and login screens remain local demo authentication.

## Files

- `index.html`, `site.css`, and `site.js` create the responsive hero, rotating Nepal photos, and domestic/international destination sections.
- `server.js` serves the site and proxies chat and destination-search requests to OpenRouter so the API key is never sent to the browser.
- `auth.html`, `styles.css`, and `app.js` preserve the account screens and local demo authentication.
- Destination photos include visible photographer and license credits.

## Run locally

Create a [Tavily API key](https://app.tavily.com/) and run the site with Node.js 18 or newer. Destination search uses Tavily directly and does not need the chatbot API key. The OpenRouter-powered chatbot is optional. Stop any existing server using port 4173 first (for example, press Ctrl+C in the terminal running `python3 -m http.server 4173`). From this folder, enter your Tavily key at the hidden prompt and start the server:

```sh
read -rs 'TAVILY_API_KEY?Paste your key at this hidden prompt: '
export TAVILY_API_KEY
node server.js
```

Paste the key only after the prompt appears and press Enter; do not put it in commands or browser files.

Open `http://127.0.0.1:4173/`. Destination search first checks the 16 destinations listed on the site; if none match, Tavily creates one destination-style card with a short overview and a Commons photo when a suitable licensed image is available. A favorite heart saves the searched destination in this browser. Verify changing travel details with official sources. The floating Ask AI button opens the optional OpenRouter chatbot. Chat messages require `OPENROUTER_API_KEY`; chat history stays in the current page and is not saved by this site.

Keep API keys in the server environment—never add them to HTML or JavaScript, and never commit them. The local server limits each IP address to 12 assistant requests per minute. Before exposing this demo publicly, deploy the Node server with managed secrets, set `HOST=0.0.0.0` if required by the host, and add production-grade abuse controls and monitoring.

Search filters the destinations shown on the site, and heart buttons save favorites in the current browser; View favorite destinations displays saved cards from the domestic and international collections. Book Flights opens an on-page form with compact, searchable airport suggestions. Domestic mode lists Nepal airports marked as having scheduled service; International mode searches the worldwide airport dataset. Focusing or entering a passenger count reveals inquiry fields for each passenger: every name is required, while only Passenger 1's phone number and email are required. The Contact link in the header opens the contact section, where visitors can email `genuinetravelgtt@gmail.com`. The local airport snapshots in `data/` come from [OurAirports](https://ourairports.com/data/) and are public domain. Live flight schedules, fares, inquiry delivery, and ticket booking are not connected yet. Profile opens Login for guests and saved profile details for signed-in users.