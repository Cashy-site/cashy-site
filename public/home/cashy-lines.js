// What Cashy says through the peephole on the first screen.
// Edit, add or remove lines freely. Keep them short (about 40 letters), dry and a bit smug.
// House rules: always write $CASHY and $NVDA, never promise returns, never name a partner before it is announced.
//
// A line is either plain text or { say, act }. What each act does:
//   lean    he pushes his face right up to the slot
//   look    he checks left and right before talking
//   leave   he walks off, the slot stays empty for a while, then he comes back and talks
//   shut    he slams the slot shut and talks from behind it
//   reopen  he opens it again (put it right after a "shut")

export const HELLO = ['Who’s there?', 'Nice face. Not nicer than mine.', 'Come on, scroll. I’ll let you in.'];

// Said in this order while nothing happens, then again from the start.
export const IDLE = [
  'Take your time. I’m only money.',
  { act: 'lean', say: 'You do know how scrolling works?' },
  'Behind me: a whole city. Behind you: a chair.',
  { act: 'leave', say: 'Still here? Okay. Respect.' },
  'Went for a coffee? Bring me one.',
  { act: 'look', say: 'Anyone follow you here?' },
  'Staring contest? I’ve got shades. You lose.',
  { act: 'shut', say: 'Closed for lunch.' },
  { act: 'reopen', say: 'That was lunch.' },
  'My neighbour is an iPod. True story.',
  { act: 'lean', say: 'What’s that on your screen? Oh. Me.' },
  '8453. That’s not a PIN. It’s my name.',
  { act: 'leave', say: 'Did you touch anything?' },
  'I could do this all day. I’m a banknote.',
  'The shades stay on. Don’t ask.',
  { act: 'look', say: 'Psst. The password is: scroll.' },
  'I’ve seen towers go up faster than this.',
  { act: 'shut', say: 'Nobody’s home.' },
  { act: 'reopen', say: 'Kidding. I live here.' },
  'I’d help, but I’ve got a coin to flip.',
  'The bar is open. Just saying.',
  { act: 'lean', say: 'Fakes copy the shades. Never the attitude.' },
  { act: 'leave', say: 'I came back for my coin. Not for you.' },
  'One of us has to scroll. It’s you.',
];

// Said once, when it happens.
export const BACK_TO_TAB = 'Oh, you’re back. I didn’t move.';       // the visitor returns from another tab
export const BACK_TO_TOP = 'Back already? Forgot something?';        // the visitor scrolls back up to the door
export const LATE = 'It’s late. The city never sleeps. You should.'; // between midnight and 5 a.m. where the visitor is
export const POKES = ['Hey. Fingers.', 'Knock first.', 'Fine. Come in.']; // taps on the slot; the last one lets them in
