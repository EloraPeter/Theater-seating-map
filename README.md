# Theater Seating Map

A responsive, browser-only theatre seat booking prototype built with HTML, CSS, and JavaScript.

## What it does

- Shows a stable 10 × 10 demo seat map with unavailable seats.
- Lets a visitor select seats, see the estimated total in Nigerian naira, and save a screening-specific booking summary.
- Stores the selected seats in local browser storage so they remain unavailable after a refresh on the same device.
- Provides a local booking reference, print summary, and cancellation controls.
- On narrow screens, groups seats into four areas that can be opened separately.
- Includes movie, date, and showtime selectors; different screenings have separate seat availability.

## Run locally

No runtime dependencies or build step are required. Serve the repository with any static file server and open the local URL. Run the checks with `npm test` (Node.js 18 or later).

## Current limitations

This is a front-end demonstration, not a live ticketing service. Sample unavailable seats use a stable layout. Saved bookings exist only in the current browser profile: they are not shared with a cinema, another visitor, or another device. The local reference is not a real ticket, and the app takes no payment. Movies and prices are configured in `app.js`; this demo does not provide an admin panel or cloud-managed theatres.

## Files

- `index.html` — booking form and page structure
- `style.css` — layout and responsive styling
- `app.js` — seat generation, selection, and reservation behavior
- `booking-store.js` — screening keys and local reservation storage
- `test/booking-store.test.cjs` — booking storage and page smoke tests

## Customize the demo

Edit the movie list and `seatPrices` in `app.js`. The seat layout, sample unavailable seats, and showtimes are demonstration data; a cinema should connect a server-side inventory and payment provider before selling tickets.
