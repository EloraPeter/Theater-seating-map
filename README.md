# Theater Seating Map

A small, browser-only theater seat map built with HTML, CSS, and JavaScript. Open `index.html` to try the prototype.

## What it does

- Draws a 10 × 10 seat map and marks unavailable seats.
- Lets a visitor select one available seat and reserve it in the current page session.
- On narrow screens, groups seats into four areas that can be opened separately.
- Includes movie, date, and time selectors in the interface.

## Run locally

No build step or package installation is required. Open `index.html` in a modern browser. If your browser restricts local files, serve the repository with any static file server.

## Current limitations

This is a front-end demonstration, not a live ticketing service. The initial unavailable seats are randomized on each page load; reservations are held only in memory and are lost on refresh. The movie and showtime controls are visual inputs and are not connected to seat availability. There is no payment processing or server-side booking.

## Files

- `index.html` — booking form and page structure
- `style.css` — layout and responsive styling
- `app.js` — seat generation, selection, and reservation behavior
