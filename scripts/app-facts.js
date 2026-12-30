'use strict';
/* What is different about Needs List, so the shared checks fit it. Each line is a decision, with its reason.
   Changing one changes what the checks allow, so say why in the pull request. */
module.exports = {
  // Every outside address the app may contact. It must match the policy in index.html exactly.
  // The weather (off until someone turns it on), and feedback, which Apps Script answers from a second address.
  hosts: ['https://api.open-meteo.com', 'https://script.google.com', 'https://script.googleusercontent.com'],
  // The app sets colors with style="…", such as the confetti and each theme's sample. Scripts are still never allowed inline.
  inlineStyles: true,
  // Used by the phone only while installing, when there is a signal.
  notOffline: ['icon-maskable-512.png']
};
