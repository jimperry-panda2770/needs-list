# Needs List

What do I need today? Daily lists for getting ready, made to help with executive function. See only what today calls for, check it off, and do one last check before you leave. Checks clear by themselves overnight.

**Open it:** https://jimperry-panda2770.github.io/needs-list/

## Install it

- **Android:** open the link in Chrome, tap the three dots, then **Add to Home screen** or **Install app**.
- **iPhone or iPad:** open the link in Safari, tap Share, then **Add to Home Screen**.
- **Computer:** open it in Chrome or Edge and click the install icon in the address bar.

## Privacy

Names, lists and checks stay on each phone. There are no accounts. The weather is off until someone turns it on, and sends only a general area, rounded to about 7 miles, to Open-Meteo. Adding a reminder sends the outing's name and time to the calendar the person chooses. Feedback sends stars, a comment, the app's version and a random number for that phone, never a name or email. Clearing the browser's data erases everything, so save a backup in Settings now and then.

Keep setup and backup files out of this repository. They hold people's names and schedules.

## Updating it

Raise `version` and add a note at the top of the list in `version.js`. Phones then show the old and new version with the main change, and people choose when to install it. Add the same version to `CHANGELOG.md`.

Every change goes on its own branch and through a pull request. Merging into `main` publishes the app.

## Checking it

With [Node.js](https://nodejs.org) 22 or newer: `npm ci`, then `npm run checks` for the quick checks, or `npm test` for everything. `npm start` opens it on your computer. See [Testing](docs/testing.md), [How it works](docs/how-it-works.md) and, for Claude, [CLAUDE.md](CLAUDE.md).

## Files

- `index.html`, `styles.css`, `app.js`: the app
- `version.js`: the version number, the What's new notes and the addresses the app uses
- `starter.js`: the ready-made lists and example places
- `saves.js`: warns when what was saved is damaged, and keeps a copy. The same in every app that has it
- `vote.js`, `vote.css`: vote on ideas. The list comes from the App Feedback script. The same in every app that has it
- `sw.js`: opens the app without a signal and handles updates
- `manifest.webmanifest`, the `icon-` files, `qr.svg`: installing and sharing
- `scripts/`, `tests/`, `docs/`, `.github/`, `.claude/`: checks and guides for the people working on it. The app never downloads them

## Credits

Made by Jim Perry and Claude, an AI made by Anthropic.

Weather: Open-Meteo, under CC BY 4.0. Its free service is for non-commercial use. Lettering: Atkinson Hyperlegible and Lexend, under the SIL Open Font License (`fonts-license.txt`).
