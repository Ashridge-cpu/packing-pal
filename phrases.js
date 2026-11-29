/* Packing Pal — everything the assistant says. Each line is pre-recorded in the Grok voice (tools/make_voice.py).
   If you change a line here, re-run the voice script so it gets a recording (otherwise the phone voice reads it). */
window.PP_PHRASES = {
  greet: [
    "Hello! Right, let's get you packed.",
    "Hi there. Let's make sure you've got everything.",
    "Okay, let's get you sorted.",
    "Hello again. Let's run through the list."
  ],
  howto: [
    "I'll read each thing out. Just say got it, skip, or go back.",
    "Say got it when you've got it, or skip if you don't need it."
  ],
  resume: [
    "Welcome back. Let's carry on where we left off.",
    "Right, picking up where we left off."
  ],
  first: ["First up,", "Let's start with"],
  lead: ["Next,", "Okay, next,", "Now,", "Right,", "And"],
  ack: ["Lovely.", "Got it.", "Great.", "Perfect.", "Brilliant.", "Okay."],
  encourage: [
    "You're doing well.",
    "Good going.",
    "That's coming along nicely."
  ],
  halfway: ["That's halfway.", "Halfway there."],
  nearly: ["Nearly done.", "Not many left now."],
  skip: ["Okay, skipping that one.", "No problem, we'll leave that.", "Fine, not this time."],
  later: ["I'll come back to that one.", "Okay, we'll come back to it."],
  back: ["Going back one.", "Okay, back one."],
  atStart: ["That's the first one, we can't go back any further."],
  added: ["Okay, I've added", "Right, I've put on the list"],
  repeat: ["Again,"],
  laterIntro: ["Just the ones we left for later.", "Now the ones we came back to."],
  notCaught: [
    "Sorry, I didn't catch that. Say got it, skip, or go back.",
    "Sorry, say that again?"
  ],
  pause: ["No problem, I'll pause here. Tap the button when you're ready."],
  nothing: ["There's nothing on this list yet. Add a few things and we'll go through them."],
  allLeft: ["Here's what's left:"],
  carryOn: ["Shall we carry on?"],
  wrap: [
    "That's everything. Have a lovely day!",
    "All done. You're good to go.",
    "That's you all packed. Enjoy your day."
  ],
  wrapSkipped: ["All done, apart from the ones you skipped."],
  // Seeded occasions get their own hello and goodbye (keyed by the seed id; renamed lists fall back to the general ones)
  intro: {
    shopping: "Shopping day. Let's go.",
    max: "Max is coming over. Let's get ready.",
    billy: "Billy's coming over. Let's get ready.",
    both: "Max and Billy are coming. Let's get ready for both of them.",
    sues: "A couple of days at Sue's. Let's get packed."
  },
  bye: {
    shopping: "That's everything for the shopping. Enjoy your day out!",
    max: "That's everything for Max. Have a lovely day!",
    billy: "That's everything for Billy. Have a lovely day!",
    both: "That's both boys sorted. Have a lovely day!",
    sues: "That's you packed for Sue's. Have a lovely time."
  },
  left1: "Just one thing left.",
  leftN: "You've got {n} things left."   // recorded for 2 to 40
};
