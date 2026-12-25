// "Pick a door" on the home page. Every street shows five places of the same size.
//
// A building:  { pic, name, line, place }
//   pic    file in home/img/ without ".webp". All pictures show the building on the same square plot, 640 px wide,
//          cropped to the plot, so the houses stand side by side at one scale.
//   place  its key in Based City (public/based-city), so a tap lands at its front door.
// An open plot:  { plot: true, name, line }  links to X. Fill a street up to five places with it.
//
// Announce a partner first, then add it here. Do not put unannounced names in this file: anyone can read it.
window.STREETS = [
  { name: 'Main Square', buildings: [
    { pic: 'arcade', name: 'Cashy Arcade', line: 'Play for the weekly top 3', place: 'arcade' },
    { pic: 'bank', name: 'Based Bank', line: 'Turn dust into $CASHY', place: 'bank' },
    { pic: 'tower', name: 'NVDA Tower', line: 'Home of Payday', place: 'tower' },
    { pic: 'feel', name: 'Feel.cash', line: 'Where $CASHY trades', place: 'feel' },
    { pic: 'ipod', name: 'iPod Store', line: 'Cashy’s neighbour', place: 'ipod' },
  ] },
  { name: 'Meme Quarter', buildings: [
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
  ] },
  { name: 'Builder Avenue', buildings: [
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
  ] },
  { name: 'Market Boulevard', buildings: [
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
    { plot: true, name: 'Open plot', line: 'Ask for it on X' },
  ] },
];
