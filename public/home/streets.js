// "Pick a door" on the home page. Add a building or open a street here; nothing else needs to change.
//
// A building:  { pic, width, name, line, place }
//   pic    file in home/img/ without ".webp"
//   width  how wide it stands, in % of the street (all buildings of one street together: about 90)
//   place  its key in Based City (public/based-city), so a tap lands at its front door.
//          Leave it out for a project that is announced but not built yet, and use one of the blueprint
//          pictures: soon-0 to soon-8.
//   plot   true draws an empty plot that links to X
//
// Announce a partner first, then add it here. Do not put unannounced names in this file: anyone can read it.
window.STREETS = [
  { name: 'Main Square', buildings: [
    { pic: 'arcade', width: 13, name: 'Cashy Arcade', line: 'Play for the weekly top 3', place: 'arcade' },
    { pic: 'bank', width: 20, name: 'Based Bank', line: 'Turn dust into $CASHY', place: 'bank' },
    { pic: 'tower', width: 8, name: 'NVDA Tower', line: 'Home of Payday', place: 'tower' },
    { pic: 'bar', width: 18, name: 'Based Bar', line: 'Always open', place: 'bar' },
    { pic: 'feel', width: 12.5, name: 'Feel.cash', line: 'Where $CASHY trades', place: 'feel' },
    { pic: 'factory', width: 16, name: 'Chip Factory', line: 'Where the chips come from', place: 'factory' },
  ] },
  { name: 'Meme Street', buildings: [
    { pic: 'ipod', width: 17, name: 'iPod Store', line: 'First one on the street', place: 'ipod' },
    { plot: true, width: 74, sign: 'More neighbours are moving in', name: 'Empty plots', line: 'Given, not sold. Ask on X' },
  ] },
  { name: 'Builder Avenue', buildings: [
    { plot: true, width: 100, sign: 'Opening soon', name: 'Builder Avenue', line: 'Building on Base? Ask Cashy for a plot on X' },
  ] },
  { name: 'Market Boulevard', buildings: [
    { plot: true, width: 100, sign: 'Opening soon', name: 'Market Boulevard', line: 'Got a coin on Base? Ask Cashy for a plot on X' },
  ] },
];
