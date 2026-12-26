// Each game's introduction and its "Remember" box, as on the legacy island pages. Used by the
// simple version's pages and by the adventure's game cards. The words are frozen: the golden
// page texts (tests/golden/shell.spec.ts) fail if one changes.

export interface GameIntro {
  intro: string;
  /** The "Remember: …" box: its title and its words */
  remember: string;
  idea: string;
}

export const INTROS = {
  chat: {
    intro: 'Messages are popping up while you play. Is each one fine to answer, or is it time to stop and tell?',
    remember: 'Remember: stop, block, tell',
    idea: "You never have to answer. If a message feels wrong, don't reply. Take a screenshot, block and report the player, then tell a grown-up you trust.",
  },
  names: {
    intro: 'These player names tell strangers too much. Tap each part that gives away something real, and Tuk will swap it.',
    remember: 'Remember: your player name is public',
    idea: 'Everyone in the game can see it. Leave out your real name, age, birthday, school, town and phone number. Silly names are the safest!',
  },
  vault: {
    intro: 'Build a password wall with four blocks. Then the Guess-o-bot will try to smash it.',
    remember: 'Remember: long, random and secret',
    idea: 'Several random words are hard to guess and easy to remember. Use a different password for each account. Only share it with your parent or carer, never with friends or players.',
  },
  trick: {
    intro: "This advert popped up in the middle of a game. Tap the five clues that show it's a trick.",
    remember: 'Remember: free gems are bait',
    idea: 'Tricksters promise free coins, skins or gems to steal accounts or put harmful programs on your device. Only get game items inside the real game, and ask a grown-up first.',
  },
  switches: {
    intro: "This player's settings are wide open. Flip all six switches to power up the shield.",
    remember: 'Remember: set it up together',
    idea: 'Real games have settings like these too. Sit down with a grown-up and check them before you play.',
  },
  secret: {
    intro: "You've played with Nova_77 for a week. You have never met in real life. What will you do?",
    remember: "Remember: it's never your fault",
    idea: "Some people online pretend to be children or act extra kind to trick you. If something went wrong, even if you broke a rule, you can still tell. It's never too late.",
  },
  fake: {
    intro: 'Computers can now make pictures, videos and voices that look and sound real. Do at least two checks, then decide.',
    remember: 'Remember: check before you share',
    idea: "Looking hard isn't always enough, because good fakes can fool anyone. Find out who posted it and whether people you trust say the same thing.",
  },
  photo: {
    intro:
      'Ari wants to post this photo. Tap the five things that tell strangers who Ari is or where to find him. Koki will cover each one with a sticker.',
    remember: 'Remember: check the background',
    idea: 'A photo can show your name, school and home. Ask a grown-up before you post, and ask your friends before you share a photo of them.',
  },
  kind: {
    intro: 'Mia is being picked on in a group chat, and you can see it happening. Your choices change how Mia feels.',
    remember: 'Remember: you can help safely',
    idea: "You don't have to fight a bully. Check on your friend, don't join in, and tell a grown-up. If you are being bullied, it isn't your fault.",
  },
  pond: {
    intro: 'Each fish carries a message. Hook the scams and let the safe ones swim by.',
    remember: 'Remember: scams rush, scare or tempt you',
    idea: "These tricks are called phishing. If you aren't sure, don't tap the link. Ask the person face to face, or on a number you already have.",
  },
  apps: {
    intro: 'New apps ask to use parts of your device. Allow only what each app needs to do its job.',
    remember: 'Remember: ask why',
    idea: "If an app wants something it doesn't need, say no. Ask a grown-up before you install anything new.",
  },
  trail: {
    intro:
      'Everything you post leaves a footprint. Snoop the robot follows the trail and collects clues about you. Post the fun things and keep the clues to yourself.',
    remember: 'Remember: posts can last a long time',
    idea: 'Even if you delete something, someone may have saved it. Small clues add up, so think about what a stranger could learn.',
  },
  rumour: {
    intro:
      'A false story is spreading! Each turn, give the facts to two people. Then everyone who believes the rumour tells the people next to them. Block its path!',
    remember: "Remember: don't pass it on",
    idea: "Ask who said it, how they know and whether anyone has checked. If you can't tell, don't share it. One careful person can stop a rumour.",
  },
  circles: {
    intro: 'Some things are fine to tell everyone. Some are only for the people closest to you. How far can each one safely go?',
    remember: 'Remember: online-only friends are the outer circle',
    idea: 'Someone can be fun to play with and still be a stranger. If anyone in any circle makes you feel unsafe, tell a different grown-up you trust.',
  },
  balance: {
    intro:
      "It's Saturday! Fill six parts of the day. Meals are already taken care of. Can you fit in gaming and still feel great at bedtime?",
    remember: "Remember: you're in charge, not the game",
    idea: 'Daily prizes, streaks and "one more round" are made to keep you playing. It\'s OK to stop. Families have different rules, so make a plan together.',
  },
  bugs: {
    intro:
      'Bugs are crawling into the tablet! Tap the bugs, but leave the helpers alone. The helpers are the padlock and the update arrows.',
    remember: 'Remember: keep your device healthy',
    idea: "Install updates, lock the screen and only get apps from the official store. If a pop-up says you have a virus, don't tap it. Show a grown-up.",
  },
} satisfies Record<string, GameIntro>;
