# How Needs List works

General guides, such as branches, versions, publishing and recovery, are in [PWA-Template](https://github.com/jimperry-panda2770/PWA-Template/tree/main/docs). This page covers only what is particular to this app.

## What is saved, and where

Everything is in this device's `localStorage`. There are no accounts and no copy anywhere else. **Only a backup file survives clearing the browser's data.**

| Name | Holds |
| --- | --- |
| `needs-list.data` | Everything people enter: people, lists, places, the week, checks, things to bring home, settings |
| `needs-list.damaged` | A copy of information that couldn't be read, so it isn't lost |
| `needs-list.version` | The version last opened, to say "Updated to version X" once |
| `needs-list.stars`, `needs-list.phone`, `needs-list.outbox` | The last rating, a random number for this device, and feedback waiting to be sent |
| `needs-list.voter`, `needs-list.votes`, `needs-list.votes.draft`, `needs-list.votes.wait`, `needs-list.ideas` | Voting: the random number that counts each phone once, votes sent, votes not sent yet, votes waiting for a signal, and the last list of ideas |
| `needs-list.sky` | The last weather answer. No location is kept |

Never rename any of these. All our apps share one web address and one storage area, so the `needs-list.` at the start is what keeps them apart.

### The shape

```
{ v: 1, me, people: [ { id, name, hue, lists, outings, week, temps, days, home, low } ], seen, settings }
```

- `week` has one entry for each day, Sunday first. Each says where, when to leave, and extra things.
- `days` holds what was checked on one date: `1` is done, `2` is not needed.
- `v` has always been 1. Nothing reads it yet.

### Changing it is high risk

There are no upgrade steps. Each time the app opens, `tidy()` in `app.js` goes through everything, fills in what is missing and **leaves out anything it doesn't know**. That makes damaged or edited files harmless, but it also means that a renamed part disappears the next time something is saved. Before any change here:

1. Add a test that opens information saved by the published version, and see it fail.
2. Teach `tidy()` the new part. Keep reading the old one.
3. Compare every list, place and check afterward, not just how many there are.

## What leaves the device

| To | When | What is sent |
| --- | --- | --- |
| Open-Meteo | Only after someone turns the weather on | A location rounded to one decimal, about 7 miles |
| The App Feedback script (Google) | When someone presses Send | Stars, kind, comment, the app's version, a random number for the device, and a random number for the message. Unless unticked, the screen and the look, weather, motion and sound settings. Only when ticked, a picture of the screen with words and photos covered |
| The App Feedback script (Google) | When someone opens or sends Vote on ideas | To open it, only the app's name. To vote, the thumbs, the same random number for the device, and a random number for the message |
| Google Calendar or another calendar | When someone adds a reminder | The place's name and time |

The tests check the first three: what is sent, and that names and lists aren't. A new address needs Jim's approval, and goes in both `hosts` in `scripts/app-facts.js` and the policy in `index.html`.

Backup and setup files hold names and schedules. Keep them out of this repository.

## Offline use and updates

`sw.js` keeps a copy of every file under the app's version. A new version downloads in the background and waits for **Update now**. If the app is fully closed first, the update may finish then, and the app says so. A download that fails is dropped, and the old version keeps working.

Any change to a file people download needs a higher version. Otherwise it never reaches their devices.

## How it differs from the template

- Its own saving code, in place of `data.js` and `model.js`.
- No shared `kit.js` yet, only `working.js`, `working.css`, `saves.js`, `vote.js`, `vote.css`, `back.js`, `back.css` and `snapshot.js`.
- The security policy allows inline styles, because the app sets a few.
- `icon-maskable-512.png` isn't in the offline copy. Only installing uses it, and that needs a signal.
