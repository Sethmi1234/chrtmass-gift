// ============================================================================
// EDITABLE CONFIGURATION
// Change names, messages, timings, or mystery activities here.
// Use {HIS_NAME}, {MY_NAME}, and {ACTIVITY} as placeholders in text.
// ============================================================================

const CONFIG = {
  // Names shown throughout the Christmas surprise
  HIS_NAME: "Madhawa",
  MY_NAME: "Sethmi",

  // Page title shown in the browser tab
  PAGE_TITLE: "A Christmas Surprise for {HIS_NAME} ✨",

  // Screen 1: Invitation
  INVITATION: {
    badge: "North Pole Special Delivery",
    message:
      "Hey {HIS_NAME}, Santa left something with your name on it. Do you want to open your Christmas gift?",
    yesButton: "Yes",
    noButton: "No",
    // Cute messages shown one by one each time he taps "No" (3 taps total)
    pleadingMessages: [
      "Are you sure? Even Santa's reindeer are waiting for you... 🥺",
      "Pretty please, {HIS_NAME}? It's wrapped with extra love just for you! 🎄✨",
      "Okay, no more saying no! Your Christmas surprise is too sweet to miss ❤️",
    ],
  },

  // Screen 2: Gift Box
  GIFT_BOX: {
    eyebrow: "Wrapped With Love",
    tagText: "For {HIS_NAME}",
    prompt: "Tap to open",
    soundHint: "Turn your sound on for a tiny concert",
  },

  // Screen 3: Singing Cats (plays real Jingle Bells song audio, ~11 seconds)
  // Want a different song or vocal cover? Replace audio/jingle-bells.mp3
  // (or change audioSrc, audioStartSec, and audioDurationSec below).
  SINGING_CATS: {
    title: "A Little Christmas Song for You",
    audioSrc: "audio/jingle-bells.mp3",
    audioStartSec: 0,
    audioDurationSec: 11.1,
    // Each lyric line shows at its startSec (in seconds from the start of the clip)
    lyrics: [
      { startSec: 0.0, text: "Jingle bells, jingle bells," },
      { startSec: 2.8, text: "Jingle all the way!" },
      { startSec: 5.5, text: "Oh, what fun it is to ride" },
      { startSec: 8.3, text: "In a one-horse open sleigh! 🛷" },
    ],
  },

  // Screen 4: Secret Message (appears line by line)
  SECRET_MESSAGE: {
    eyebrow: "Just Between Us",
    lines: [
      "Psst... the cats have gone quiet, because this part is only for you.",
      "Of all the gifts in the world, I got lucky and found you.",
      "You make ordinary days feel like Christmas.",
      "I love you, today and every day after.",
    ],
    lineDelayMs: 1450,
    nextButton: "Next",
  },

  // Screen 5: Real Gift Question
  REAL_GIFT: {
    eyebrow: "Wait... There's More",
    question:
      "That was only words. Do you want a REAL gift that you'll love as much as this message?",
    button: "Take me there",
  },

  // Screen 6 & 7: Mystery Cards & Reveal
  MYSTERY_CARDS: {
    intro:
      "Four cards. Four secrets. One Christmas wish. Choose with your heart, because whatever you pick, we are really going to do it!",
    chooseHint: "Tap one card to seal your Christmas wish",
    pickedLabel: "Your Pick ✨",
    othersFadeText: "The others might come true later 😉",
    // Exact reveal timings in milliseconds
    revealAllDurationMs: 2000,
    othersMessageDurationMs: 3000,
    // The four secret activities (shuffled behind numbers 1 to 4 every time)
    activities: [
      {
        text: "Watch a movie you like, together 🎬",
        icon: "🎬",
        shortLabel: "Watch a movie you like, together",
      },
      {
        text: "Play games together 🎮",
        icon: "🎮",
        shortLabel: "Play games together",
      },
      {
        text: "A deep talk with me 💬",
        icon: "💬",
        shortLabel: "A deep talk with me",
      },
      {
        text: "Solve a puzzle together 🧩",
        icon: "🧩",
        shortLabel: "Solve a puzzle together",
      },
    ],
  },

  // Screen 8: His Gift (Full Screen Celebration)
  HIS_GIFT: {
    eyebrow: "Your Christmas Wish",
    chosenPrefix: "On Christmas night, you chose:",
    chosenTemplate: "On Christmas night, you chose: {ACTIVITY}",
    promise: "It's a promise. No take-backs!",
    nextButton: "Next",
  },

  // Screen 9: Ending
  ENDING: {
    headline: "Merry Christmas, {HIS_NAME}. My favourite gift is you.",
    signoff: "With all my love, {MY_NAME} ❤️",
    keepsakeLabel: "Our Christmas Promise",
    screenshotNote: "Screenshot your choice and send it to me 📸",
  },
};
