# Christmas 2026 Games 🎄

A festive, local/LAN-ready Christmas party games web app built with **React + Vite** and **Node.js + Express + Socket.IO**.

- **Zero Login for Guests**: Players just scan the QR code or enter the 4-character Room Code and their name to jump right in.
- **Admin-Only Accounts**: Only hosts/admins sign in to access private **Answer Sheets**, manage **Categories**, and **Host Live Games**.
- **3 Synchronized Views** (starting with **Fastest Finger Buzzer**, structured so future modes like **Gimme 5** share the same category & room system):
  1. **Player / Button View (`/play/:code`)** — Giant tactile buzzer button (tap or Spacebar), automatically shows whatever game mode & category the admin set on the room.
  2. **Question / Stage View (`/stage/:code`)** — Big-screen TV/projector view with QR code, question display, live buzzer winner & millisecond queue, answer reveal, and scoreboard. Never receives hidden answers until revealed.
  3. **Admin Host View (`/admin/host/:code`)** — Private Answer Sheet, buzzer unlock/lock/clear, exact buzz order with millisecond deltas, live category switching, and both phone + host-driven manual team scoring.

## Quick Start

```bash
# Install all dependencies (root, server, client)
npm run install:all

# Run in development mode (server on :3001, client on :5173)
npm run dev
```

Or build & run as a single server (great for party night on LAN Wi-Fi):

```bash
npm run build
npm start
# Open http://localhost:3001 (or http://<your-LAN-IP>:3001 on phones!)
```

## Default Admin Account

- **Username:** `admin`
- **Password:** `christmas2026`

You can create additional co-host admin accounts inside **Admin Portal → Admin Accounts**.
Data is stored locally in `server/data/db.json`.
