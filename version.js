// The ONE file to change for every update: raise "version" and add a note at the TOP of the list.
// "main" is the one line people see when an update is ready. "items" is the full list, shown under What's new.
self.APP = {
  id: 'needs-list',
  name: 'Needs List',
  version: '1.6.0',
  url: 'https://jimperry-panda2770.github.io/needs-list/',
  // The address that receives feedback. It adds feedback and votes, and gives back only the ideas chosen for the voting list.
  inbox: 'https://script.google.com/macros/s/AKfycbxWFeZYZ_jLXmRfDBljal0DpfrA0Yle0DkfC4VlBH9cVe7kCep90bylw1IdiAhgvQhCvg/exec',
  // The page that lists all the apps. The menu and About this app link to it.
  more: 'https://jimperry-panda2770.github.io/app-list/',
  notes: [
    { version: '1.6.0', date: 'January 1, 2027', main: 'Short messages stay off the buttons, and the walkthrough is easier to follow.', items: [
      'Short messages now find a place where they don’t cover a button. Tap one to close it, or have it read aloud.',
      'In the walkthrough, Back and Next stay in the same place, and an X closes it.'
    ] },
    { version: '1.5.0', date: 'December 30, 2026', main: 'Move an outing to another day, just this once.', items: [
      'Open Week, tap a day, then Move to another day. The time and extra things go with it.',
      'Your usual week stays the same, and you can undo the move right away.'
    ] },
    { version: '1.4.0', date: 'December 30, 2026', main: 'Your phone’s Back button works, and Feedback is on every screen.', items: [
      'Your phone’s Back button closes what’s open, or goes back one screen. It asks first if you typed something. On Today, press it twice to leave.',
      'The Feedback speech bubble is on every screen and pop-up, even during setup. It opens on top, so nothing you typed is lost, and you can send another.',
      'Feedback can say which screen you were on, and include a picture of it. You see both first. Words and photos are covered in the picture.',
      'Light and dark is now System, Light or Dark. System follows your phone, the same as Like my phone did.',
      'During setup, closing a place takes you back to your places instead of ending setup.',
      'The five rating stars always stay on one row, and button words fit on small phones with the largest text.'
    ] },
    { version: '1.3.0', date: 'December 30, 2026', main: 'Vote on what comes next.', items: [
      'Vote on ideas, under More: give a thumbs up or a thumbs down to ideas for the app. You have only a few thumbs up, so pick the ones you want most.',
      'The same screen shows what’s planned and what’s already here. The list can change every Sunday.',
      'Votes send your thumbs and a random number for your phone, so each phone counts once. No name or email.'
    ] },
    { version: '1.2.0', date: 'December 29, 2026', main: 'Feedback has a plain Comment choice.', items: [
      'Under Feedback, choose Comment when it isn’t an idea, a problem or a question.'
    ] },
    { version: '1.1.1', date: 'December 29, 2026', main: 'A damaged save is no longer lost without a word.', items: [
      'If a save is ever damaged, a copy is put aside and a message tells you.',
      'The feedback screen and Help now say that feedback includes a random number for your phone. It always did, and it isn’t your name or email.'
    ] },
    { version: '1.1.0', date: 'December 26, 2026', main: 'A clear message shows while the app is working.', items: [
      'Checking the weather, sending feedback and checking for updates show a message until they’re finished.',
      'A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.'
    ] },
    { version: '1.0.4', date: 'December 26, 2026', main: 'Our other apps are easier to find.', items: [
      'More of our apps is now its own choice in the menu. It opens the list of all our apps.',
      'Credits is now called About this app. It still shows who made it.'
    ] },
    { version: '1.0.3', date: 'December 26, 2026', main: 'Simpler example names, and clearer names for the two cups.', items: [
      'The example places are now Grandma, Day program and Social club.',
      'The everyday water cup and the store refill cup have their own names.',
      'Places and lists you already have stay just as they are.'
    ] },
    { version: '1.0.2', date: 'December 26, 2026', main: 'Set up every place you go inside the app, with examples to start from.', items: [
      'Setup shows all your places in one list. Add, edit or remove each one, with its days, time and extra things.',
      'Example lists and places come built in. Keep them, clear them all, or take off just one. To get them in a list you already have, open Settings, then Examples.',
      'You can add a place from Lists too.',
      'Setup no longer asks for a file.',
      'The controls for sharing one phone are gone, because each person has the app on their own phone. If you already added someone, they stay.'
    ] },
    { version: '1.0.1', date: 'December 26, 2026', main: 'A clearer read aloud button.', items: [
      'The read aloud button is now a letter A with sound waves, so it doesn\u2019t look like a volume switch.'
    ] },
    { version: '1.0.0', date: 'December 26, 2026', main: 'The first version.', items: [
      'Today shows only the lists you need, with a red to green switch on each card.',
      'Checks clear by themselves at 4 AM.',
      'One thing at a time shows a single thing, then the next.',
      'Put outings on days of the week, each with its own lists and extra things. Change just one day when plans change.',
      'Pack tomorrow\u2019s things the night before.',
      'A countdown to when you leave, and a separate last check right before you go.',
      'Bring home keeps track of what has to come back, and Running low of what to restock.',
      'The weather can choose shorts, a sweater, gloves or an umbrella.',
      'Several people on one phone, and a way to send a setup to another phone.',
      'Six color themes, including Fantastic, with light, dark and high contrast.'
    ] }
  ]
};
