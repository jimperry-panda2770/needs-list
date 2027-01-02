# Testing

## The commands

| Command | What it checks | Time |
| --- | --- | --- |
| `npm run check:syntax` | Every JavaScript and JSON file can be read | Seconds |
| `npm run lint` | Common code mistakes and unsafe habits (ESLint) | Seconds |
| `npm run check:pwa` | Manifest, icons, offline list, links, version, security policy | Seconds |
| `npm run check:kit` | The shared files here are the same as in PWA-Template | Seconds |
| `npm run check:standards` | Which of our standards this app doesn't have yet. It only warns. See [Standards](https://github.com/jimperry-panda2770/PWA-Template/blob/main/docs/standards.md) | Seconds |
| `npm run check:production` | Secrets, leftovers and size | Seconds |
| `npm run test:unit` | The starter lists, and that the checks themselves work | Seconds |
| `npm run checks` | All of the above | About ten seconds |
| `npm run test:browser` | Browser tests in Chromium, at computer and phone sizes | A few minutes |
| `npm test` | Everything | A few minutes |

Run one file with `npx playwright test data`. Watch it happen with `npx playwright test data --headed --project=chromium`. After a failure, `npx playwright show-report` shows pictures and steps if you ran it with `--reporter=html`.

There is no build, so "production build" means: serve the real files in a folder the way GitHub Pages does, open the app, then open it again without a signal. Every browser test runs that way, at an address like `/needs-list/`. Nothing is served at the top address, so an app that only works there fails.

## What the browser tests cover

| File | Covers |
| --- | --- |
| `today.spec.js` | Checking things off, one thing at a time, leaving, bringing home, clearing at 4 AM, keyboard, touch |
| `planning.spec.js` | Setup on a new phone, lists, places, the week, reminders, colors, Help |
| `data.spec.js` | Saved information, damage, backups, setup files, two windows, full storage |
| `services.spec.js` | Weather and feedback, with pretend answers, and exactly what is sent |
| `vote.spec.js` | Voting on ideas, with a pretend list: the limit, what is sent, no signal, refusals, bad answers |
| `walk.spec.js` | The walkthrough's buttons stay put, its title is on one line, and short messages cover no button |
| `standards.spec.js` | The Back button, Feedback on every screen, and the picture with made-up private details |
| `injection.spec.js` | Harmful code in names, setup files, weather answers, voting messages and the address, on every main screen. Also that the security policy blocks code that gets through |
| `offline.spec.js` | Offline files, opening without a signal, whether it can be installed |
| `update.spec.js` | Updates that wait, fail, or meet other apps' files |
| `layout.spec.js` | Five screen sizes, largest text, accessibility in each theme, button size |

The tests never reach the real weather, feedback or voting services. Their dates and people are made up, in `tests/samples.js`. The clock is set to Wednesday, January 6, 2027, so the results don't depend on today.

`tests/browser/site.js` helps: `site.open()` starts the app with saved information, `site.publish('99.1.0')` releases a pretend update, and `site.broken.add('app.js')` makes a download fail.

A new screen that shows words from people, files or a service belongs in `everyScreen` in `injection.spec.js`. Nothing adds it by itself.

## Known and not fixed yet

The **All of** switch on each Today card is 39 pixels tall. Our goal is 44. `layout.spec.js` names it as the only exception.

On a 320-pixel screen with the largest text, **Check for updates** in What's new sticks out 4 pixels in DejaVu Sans, a wide font found on Linux computers. It fits in Roboto, the usual Android font, and in both letterings that come with the app. The size tests use those two, because **Standard** lettering uses whatever font the device has.

## Which browser

The tests run in **Chromium**, the engine inside Chrome and Edge. It is the only engine our apps support. Each test runs twice: at a computer's size (`chromium`) and at a phone's size with touch (`phone`).

Firefox and Safari aren't tested, so they may break without anyone noticing. That includes every iPhone and iPad. If someone in the family uses an app there, try it by hand before a release.

## What automatic tests can't show

Try these on a real phone after changing `sw.js`, the manifest or icons:

- [ ] Android, Chrome: install it, and open it from its icon in airplane mode
- [ ] Computer, Chrome or Edge: install it, and open it from its icon
- [ ] Optional, if anyone uses an iPhone (not supported): Safari, **Add to Home Screen**, and open it from its icon in airplane mode
- [ ] The icon isn't cut off, and the name fits under it
- [ ] Publish a small update: the message shows, **Later** and **Update now** both work, and saved information is still there
- [ ] Save a backup file, and bring it back on another phone
- [ ] Real weather, and a real location
- [ ] Read aloud, with TalkBack turned on as well
- [ ] The phone's own largest text size

A phone-sized window on a computer isn't a phone. Never write that installing was tested on Android or iPhone unless someone did it.

## Good habits

- Fixing a bug? First write a test that fails because of it.
- After writing a test, break the app on purpose and see it fail.
- Never loosen a test just to make it pass. If it is wrong, say why in the pull request.
- Write down what wasn't tested.
