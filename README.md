# Genuine Travel and Tours

A travel-agency landing page with domestic and international destinations, browser-saved favorites, Tavily destination search, and a Gemini travel chatbot. Account details and destination inquiries are saved in MongoDB.

## Files

- `index.html`, `site.css`, and `site.js` build the responsive site and destination features.
- `auth.html`, `styles.css`, and `app.js` provide registration, login, and account profile screens.
- `server.js` serves the site and handles destination search, chatbot requests, account sessions, and inquiry submissions.
- Destination photos include visible photographer and license credits.

## Configure MongoDB and run locally

1. Install Node.js 18.20.1 or newer.
2. In MongoDB Atlas, create a cluster, add a database user, and allow your current IP in **Network Access**.
3. In Atlas, choose **Connect > Drivers > Node.js** and copy the connection string.
4. In this folder, copy `.env.example` to `.env`. Put the Atlas connection string in `MONGODB_URI` and keep `MONGODB_DATABASE=genuine_travel`. Replace the URI's username, password, and cluster host with your own values. URL-encode special characters in the username or password.
5. Add API keys to `.env` only for features you use:
   - `TAVILY_API_KEY=your-tavily-key` enables worldwide destination search.
   - `GEMINI_API_KEY=your-gemini-key` enables the **Ask AI** chatbot.
   - `GEMINI_MODEL` is optional; it defaults to `gemini-3.5-flash-lite` for faster, lower-cost replies.
6. Run:

   ```sh
   npm install
   npm start
   ```

7. Open `http://127.0.0.1:4173/`.

If the server is already running when you add or change an API key, stop it with `Ctrl+C` and run `npm start` again. Keep `.env` private; never paste API keys into chat or add them to browser code.

The server creates the `accounts`, `sessions`, and `inquiries` collections and their indexes when the database is first used. Passwords are stored as salted hashes; login sessions use an HttpOnly cookie. Registration and login require MongoDB to be configured. If MongoDB is unavailable, the site reports a configuration/connection error rather than saving account data in the browser.

The previous demo stored accounts in this browser's local storage. Those accounts are not automatically imported into MongoDB; users need to register again. Destination favorites remain saved in the current browser. Destination inquiries require a name and phone number, with optional email; signed-in users submit using their saved account details without being asked to fill out the form. Flight passenger inquiries are still a demo and are not submitted or saved.

Keep `.env` private: it is excluded from Git. Never put database credentials or API keys in HTML or browser JavaScript, commit them, or paste them into chat. Do not expose a development database to all IP addresses. Before deploying publicly, configure managed secrets, production HTTPS, and production-grade abuse controls and monitoring.

## Site features

Destination search checks the 16 destinations listed on the site first; if none match, Tavily creates one destination-style card with a short overview and, when available, a Commons photo. Verify important travel details with official sources. The floating Ask AI button opens the optional chatbot; chat history stays in the current page and is not saved by this site.

Search filters the destinations shown on the site, and heart buttons save favorites in the current browser; **View favorite destinations** displays saved cards from the domestic and international collections. **Book Flights** opens an on-page form with searchable airport suggestions. Domestic mode lists Nepal airports marked as having scheduled service; International mode searches the worldwide airport dataset. Passenger 1's phone number is required, and all passenger email addresses are optional. Live flight schedules, fares, and ticket booking are not connected yet.

The Contact link opens the contact section, where visitors can email `genuinetravelgtt@gmail.com`. The local airport snapshots in `data/` come from [OurAirports](https://ourairports.com/data/) and are public domain.
