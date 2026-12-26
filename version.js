// The ONE file to change for every update: raise "version" and add a note at the TOP of the list.
// "main" is the one line people see when an update is ready. "items" is the full list, shown under What's new.
self.APP = {
  id: 'needs-list',
  name: 'Needs List',
  version: '1.0.1',
  url: 'https://jimperry-panda2770.github.io/needs-list/',
  // The address that receives feedback. It can only add feedback, never show it.
  inbox: 'https://script.google.com/macros/s/AKfycbxWFeZYZ_jLXmRfDBljal0DpfrA0Yle0DkfC4VlBH9cVe7kCep90bylw1IdiAhgvQhCvg/exec',
  // The page that lists all the apps. Credits links to it.
  more: 'https://jimperry-panda2770.github.io/app-list/',
  notes: [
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
