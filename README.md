# Sinead & Leander – Wedding Invitation

A responsive wedding invitation website for the wedding of **Sinead Ignatius** and **Leander D'Mello**,
Thursday, 7 January 2027, St. Xavier's Church, Camp, Pune.

It is a static site: plain HTML, CSS and JavaScript, with no build step.

## Features

- Opening cover with the church sketch that splits open like doors when the guest taps the seal
- The SL monogram drawing itself in gold, with a moving shine
- Falling burgundy, sage and white petals, and a burst of petals on opening
- Soft music (Pachelbel's Canon in D, played in the browser) with a play/pause button
- The invitation card in the printed card's colours and fonts
- Two wordings: the Ignatius family's (`/`) and the D'Mello family's (`/#groom`)
- Live countdown to the Nuptial Mass
- Event details with map and "Add to calendar" links
- Link preview image for WhatsApp and social media
- Works on phones, tablets and laptops

## Project structure

```
.
├── index.html              Page content
├── assets/
│   ├── css/style.css       Styles and animations
│   ├── js/main.js          Music, opening animation, countdown, petals
│   └── img/                Logo, lily, church sketch, link-preview image
├── favicon.png             Browser tab icon
├── apple-touch-icon.png    Home-screen icon
└── vercel.json             Vercel settings (caching, clean URLs)
```

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. Go to <https://vercel.com/new>, sign in with GitHub and **Import** the repository.
3. Framework preset: **Other**. Leave Build Command and Output Directory empty.
4. Click **Deploy**. Every change pushed to GitHub redeploys the site automatically.

If the site's address is not `https://sinead-leander.vercel.app`, update the `og:url` and
`og:image` lines in `index.html` so link previews keep working.

## Preview locally

Open `index.html` in a browser, or run a small server from this folder:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.
