# Changelog

What changed in each version, for developers. People using the app see the notes in `version.js` instead.
The newest version is first, and must match `version` in `version.js`. The checks fail if it doesn't.

Use these headings when they apply: Added, Changed, Fixed, Removed, Security, **Saved data** (any change to what is stored, and how it is upgraded).

Versions up to 1.3.0 were copied from `version.js` when this file was started.

## [1.6.0] - 2027-01-01

### Added
- Short messages close with a tap or Escape, and can be read aloud.
- `npm run check:standards`, with this app's answers in `scripts/standards-here.json`. It only warns. The workflow and skills use it.

### Changed
- The walkthrough still points at the real parts of the screen. Its box keeps one height, with Back, the step number and Next at the bottom, and read aloud, Feedback and an X at the top.
- `back.js`, `back.css` and `snapshot.js` are the ones from shared kit 2.3.1.

### Fixed
- With the largest text, short messages covered One thing at a time and the cards on Today. `place()` in `app.js` now looks for a place without buttons, also for "Press back again to leave".

### Saved data
- No change.

## [1.5.0] - 2026-12-30

### Added
- **Move to another day**, for one outing on one date, with Undo. It asks before adding a place to a day that already has it.
- Tests for moving, undoing, moving back, and harmful words on the new screens.

### Saved data
- No new parts. A move writes the same one-date `swap` as **Just this date**, on both dates. A date that ends up the same as the usual week loses its `swap`.

## [1.4.0] - 2026-12-30

### Added
- `back.js` and `back.css` from the shared kit. Today is the first screen, and `trail` in `app.js` keeps the screens passed on the way.
- `snapshot.js` from the shared kit, for a picture of the screen with feedback. Everything in it is covered, except parts marked `data-safe`.
- Feedback sends `details`: the screen, colors, text, weather, motion and sound settings. People see it and can untick it.
- Tests for Back, Feedback, and the picture with made-up private details.

### Changed
- Feedback has its own window, `#kfeed`, on top of any other, with **Send another**.
- "Like my phone" is now "System". The saved value is still `phone`.
- The rating stars never wrap.
- The weather temperatures are saved while they're typed, not only after leaving the box.
- `scripts/check-kit.js` also checks `back`, `vote` and `snapshot` files in an app without `kit.js`.

### Fixed
- Closing a place during setup went out of setup. It goes back to the places now.
- On small phones with the largest text, the words in the bottom buttons ran over the edge.

### Saved data
- No change.

## [1.3.0] - 2026-12-30

### Added
- Vote on ideas, under More: give a thumbs up or a thumbs down to ideas for the app. You have only a few thumbs up, so pick the ones you want most.
- The same screen shows what’s planned and what’s already here. The list can change every Sunday.
- Rules, automatic checks and tests for the people and tools that work on this app. Nothing that phones download changed for this.

### Security
- Votes send your thumbs and a random number for your phone, so each phone counts once. No name or email.

## [1.2.0] - 2026-12-29

### Changed
- Under Feedback, choose Comment when it isn’t an idea, a problem or a question.

## [1.1.1] - 2026-12-29

- If a save is ever damaged, a copy is put aside and a message tells you.
- The feedback screen and Help now say that feedback includes a random number for your phone. It always did, and it isn’t your name or email.

## [1.1.0] - 2026-12-26

- Checking the weather, sending feedback and checking for updates show a message until they’re finished.
- A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.

## [1.0.4] - 2026-12-26

- More of our apps is now its own choice in the menu. It opens the list of all our apps.
- Credits is now called About this app. It still shows who made it.

## [1.0.3] - 2026-12-26

- The example places are now Grandma, Day program and Social club.
- The everyday water cup and the store refill cup have their own names.
- Places and lists you already have stay just as they are.

## [1.0.2] - 2026-12-26

- Setup shows all your places in one list. Add, edit or remove each one, with its days, time and extra things.
- Example lists and places come built in. Keep them, clear them all, or take off just one. To get them in a list you already have, open Settings, then Examples.
- You can add a place from Lists too.
- Setup no longer asks for a file.
- The controls for sharing one phone are gone, because each person has the app on their own phone. If you already added someone, they stay.

## [1.0.1] - 2026-12-26

- The read aloud button is now a letter A with sound waves, so it doesn’t look like a volume switch.

## [1.0.0] - 2026-12-26

- Today shows only the lists you need, with a red to green switch on each card.
- Checks clear by themselves at 4 AM.
- One thing at a time shows a single thing, then the next.
- Put outings on days of the week, each with its own lists and extra things. Change just one day when plans change.
- Pack tomorrow’s things the night before.
- A countdown to when you leave, and a separate last check right before you go.
- Bring home keeps track of what has to come back, and Running low of what to restock.
- The weather can choose shorts, a sweater, gloves or an umbrella.
- Several people on one phone, and a way to send a setup to another phone.
- Six color themes, including Fantastic, with light, dark and high contrast.
