# Campfire.town

A cozy lo-fi focus town. Emberlight art direction: rounded, organic, warm — one glowing heart per place.

## Stack
- Phaser 3 (CDN, ES modules — no build step)
- Vanilla JS systems: pomodoro, tasks, audio mixer, Supabase Realtime multiplayer stub, study-buddy proxy stub
- Assets by hand in `assets/` (sprites, Tiled maps, audio)

## Run
Open the site (GitHub Pages) or `npx serve .` locally.

## Configure
Fill `src/config.js`: Supabase URL + anon key for multiplayer, Cloudflare Worker URL for the study buddy.
