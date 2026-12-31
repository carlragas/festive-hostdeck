# Festive HostDeck 🎄

A self-hosted, LAN-ready multiplayer holiday party game platform with synchronized TV stage displays, zero-login QR mobile buzzers, and a live host control panel.

Built with **React 19 + Vite 6 + Tailwind CSS v4** and **Node.js + Express 4 + Socket.IO 4**.

---

## Highlights

- **Zero Login for Guests:** Players scan the on-screen QR code or enter the 4-character Room Code and pick a name & avatar (36 festive icons) to jump right in.
- **Admin-Only Host Control Deck:** JWT-authenticated hosts privately view Answer Sheets, manage categories & Jeopardy sets, switch TV stage screens live from a mobile-friendly control bar, and track progressive party-wide **Winnings (`₱`)** across every game.
- **100% Offline LAN Ready:** Runs directly from your laptop on local Wi-Fi (or a laptop hotspot / portable router) with `<15 ms` local buzzer latency and zero cloud dependencies.
- **Synchronized 3-View Architecture:**
  1. **Player View (`/play/:code`)** — Mobile-friendly buzzer button (tap or Spacebar), Pot Money guess entry, Hidden Treasures tracker, and live progressive Winnings HUD.
  2. **Stage / TV View (`/stage/:code`)** — Full-screen 16:9 TV/projector display with smooth crossfade transitions between the **Holiday Cover Page** (Animated Loop or Static + Snow) and all 4 live games. Never receives hidden answers or secret pot totals until revealed.
  3. **Admin Host View (`/admin/host/:code`)** — Mobile-first **Stage Screen Control**, private Answer Sheets, millisecond buzz order monitor, one-tap Winnings awards, and custom festive confirmation modals.

---

## Included Party Game Modes

1. **Guess the Pot Money (`pot-money`)** — Guests (via QR) or the host enter guesses for the secret party pot total. The host enters the actual amount privately and triggers a dramatic spotlight hover animation that lands on the closest winner and reveals the official total + 1st, 2nd, and 3rd placers.
2. **10 Hidden Treasures (`hidden-treasures`)** — Jeopardy-style live TV prize board tracking 10 hidden venue cards (`1× ₱500 Golden`, `3× ₱300`, `6× ₱100`) with a *"Maximum of 1 Card Per Person"* reminder and automatic Winnings credit when claimed.
3. **Classic Trivia (`buzzer-trivia`)** — Fastest Finger Buzzer trivia with 6 pre-seeded categories (44 questions), millisecond buzz deltas, hints, answer reveals, and persistent **Done** question tracking across category switches.
4. **Holiday Jeopardy (`holiday-jeopardy`)** — 5-category × 16-tile board (`₱50–₱200` + a single center **★ Golden `₱500` Jackpot**) with open-buzzer steals and 4 pre-seeded reusable party sets (64 questions total).

---

## Quick Start

```bash
# 1. Install all dependencies (root, server, client)
npm run install:all

# 2. Configure your local environment secrets
cp .env.example .env
# Edit .env to set your own JWT_SECRET and DEFAULT_ADMIN_PASSWORD

# 3. Run in development mode (server on :3001, client on :5173)
npm run dev
```

### Party-Night Production Mode (Single Port on LAN Wi-Fi)

```bash
npm run build
npm start
# Open http://localhost:3001 (or http://<your-LAN-IP>:3001 on phones!)
```

---

## Configuration & Custom Cover Art

- **Environment Variables:** Copy [`.env.example`](.env.example) to `.env` to configure `PORT`, `JWT_SECRET`, `DEFAULT_ADMIN_USERNAME`, and `DEFAULT_ADMIN_PASSWORD`.
- **Local Data:** Admin accounts, trivia categories, and Jeopardy sets are stored locally in `server/data/db.json` (gitignored). Additional co-host accounts can be created inside **Admin Portal → Admin Accounts**.
- **Custom Family / Event Cover Assets:** The public repo ships with a clean generic **Merry Christmas** cover (`client/public/`). To use private family/event-specific artwork, place your PNGs in `client/public/custom/` (automatically ignored by `.gitignore`).
