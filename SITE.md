# HYELZOR website

Run the Next.js app with Node.js 22.13 or later and npm. The server uses Node’s built-in SQLite module. No API keys are required.

## Local development

Run `npm ci`, then `npm run dev`. Open [localhost:3000](http://localhost:3000).

## Production

Run `npm run build`, then `npm start`. If your shell sets `NODE_ENV=development`, set it to `production` for both commands. The forms and forum need a running Node server, not a static export.

Use a single app instance with a private, writable, persistent volume. Set `HYELZOR_DATA_DIR` to the path of that volume before starting the app. It defaults to `./data`. Keep this directory outside `public`, restrict access to the service account, and back it up. An ephemeral deployment will lose submissions.

The app creates `hyelzor.sqlite` on first use. Use a private SQLite client to review the following tables:

- `beta` stores one entry per email address, ignoring case. The site does not send invites or email.
- `contact` stores email addresses and private messages. It does not forward them to a mailbox.
- `posts` stores public forum posts. The latest 30 appear in the forum. Call signs are not authenticated identities. Plan moderation and request limits before opening the guest forum to public traffic.

The footer shares the current page without query parameters. The other games panel links to external Steam listings.

## Checks

Run `npm run lint`, `npm run typecheck`, and `npm run build`. For browser tests, install Chromium with `npx playwright install chromium --only-shell`, then run `npm test`. The tests start their own server on port 3210 and use a temporary database.

## Artwork

The character, matching poster, city, and logo are served locally from `public/art`. Keep the 720 × 720 VP9 alpha clip and WebP poster aligned. The upper-left pixel of the video must stay transparent for the browser playback check. Other footage and raw green-screen files are not needed.
