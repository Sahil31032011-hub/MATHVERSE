# MATHVERSE

MATHVERSE is an aesthetic, browser-based mathematics practice game for Classes 1–12.

## Current features

- 93 mathematics topics with six difficulty levels and accuracy-based unlocking.
- Dynamic question generation with multiple choice, fill-in-the-blank, true/false and matching questions.
- Step-by-step solutions and topic-based practice.
- Practice, Time Attack, Survival, Mixed, Daily Challenge, Exam and same-device 1v1 Battle modes.
- XP, coins, achievements, avatars, frames, themes, statistics and local leaderboards.
- Browser-local progress storage on ordinary hosting; CrazyGames SDK v3 Data module integration for guest and account-linked progress in the CrazyGames environment.
- Pastel glassmorphism interface, animated backgrounds, transitions, sound effects and reduced-motion settings.
- CrazyGames SDK v3 initialization with safe fallback when the SDK is unavailable; gameplay lifecycle and platform mute settings are respected.
- Installable Progressive Web App (PWA) shell with offline loading after the first successful visit.
- Responsive mobile layout and keyboard focus improvements.

## Run locally

Open `index.html` in a browser. The core game works without a build step.

For PWA installation and service-worker caching, serve the repository over HTTPS or localhost. Service workers do not run from a plain `file://` URL.

## Tests

The question engine lives in `src/engine.js`. Run the generator checks with:

```bash
node src/test.js
```

The test suite samples generated questions across topics, classes and difficulty levels.

## Important limitations

- Progress and the current leaderboard are stored locally in the browser.
- The existing 1v1 Battle mode is a pass-and-play mode on one device.
- Multiplayer now includes a playable computer opponent with Easy, Medium and Hard difficulty, plus same-device pass-and-play. Online friend invites and random-player matchmaking are shown as coming soon and are **not connected yet**. Real-time online multiplayer, friend rooms and global leaderboards still require a deployed backend. They require a deployed backend, room matchmaking and server-side score validation. In the CrazyGames environment, platform account identity and cross-device progress are provided by the CrazyGames SDK; the game does not create a separate login system. The UI must not present simulated data as real online players.

## Deployment

GitHub Pages can host the static game and PWA shell. The CrazyGames SDK is only active in its supported CrazyGames/local environments; on GitHub Pages the game falls back to browser-local saves. A separate hosted backend is still required for real-time multiplayer and game-wide leaderboards.
