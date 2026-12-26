// The ready-made lists. "when" is out (with outings), daily (every day) or last (a second check before leaving).
// "start" lists are picked for new people. A thing can be just a name, or [name, weather, bring it home].
// Weather is warm, mild, cool, cold or wet.
self.READY_LISTS = [
  { key: 'daily', name: 'Daily Hygiene', icon: 'drop', when: 'daily', start: true, items: ['Use the bathroom', 'Brush teeth', 'Wash face', 'Deodorant'] },
  { key: 'clothes', name: 'Clothes', icon: 'shirt', when: 'daily', start: true, items: ['Clean underwear', 'Socks', 'Shirt', ['Shorts', 'warm'], ['Pants', 'mild']] },
  { key: 'gobag', name: 'Go Bag', icon: 'bag', when: 'out', start: true, items: ['Water', 'Snack', 'Phone', 'Headphones', 'Fidgets', 'Hat'] },
  { key: 'weather', name: 'Weather', icon: 'cloud', when: 'out', start: true, items: ['Look outside', ['Sweater', 'cool'], ['Winter gloves', 'cold'], ['Umbrella or raincoat', 'wet']] },
  { key: 'charge', name: 'Charge up', icon: 'phone', when: 'out', start: true, items: ['Phone charged', 'Headphones charged', 'Portable charger charged'] },
  { key: 'leaving', name: 'Leaving House', icon: 'door', when: 'last', start: true, items: ['Shoes', 'Bag', 'Phone', 'Water', 'Keys'] },
  { key: 'lunch', name: 'Lunch', icon: 'food', when: 'out', items: ['Lunch', 'Drink', 'Fork or spoon', 'Napkin', ['Lunch box', '', true]] },
  { key: 'school', name: 'School or class', icon: 'book', when: 'out', items: ['Homework', 'Books', 'Pencil case', 'Papers to sign'] },
  { key: 'swim', name: 'Swim bag', icon: 'swim', when: 'out', items: [['Swimsuit', '', true], ['Towel', '', true], ['Goggles', '', true], 'Dry clothes', 'Sunscreen'] },
  { key: 'calm', name: 'Comfort kit', icon: 'heart', when: 'out', items: ['Ear defenders', 'Sunglasses', 'Something soft', 'A list of people to call'] },
  { key: 'pet', name: 'Pet care', icon: 'paw', when: 'daily', items: ['Fresh water', 'Food', 'Walk or litter box'] },
  { key: 'bed', name: 'Bedtime', icon: 'moon', when: 'daily', items: ['Brush teeth', 'Pajamas', 'Plug in phone', 'Lights off'] }
];
