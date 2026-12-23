// Based City shown inside the window on the home page.
// While it sits in the window it draws no interface, takes no input and runs at a reduced frame rate.
// The home page sends "city:arrive" when the visitor has flown in, and "city:window" when they go back.
const framed = window.name === 'city-window' && window.parent !== window;
let inWindow = framed, asleep = false, n = 0;
const every = matchMedia('(pointer: coarse)').matches ? 3 : 2;
document.body.classList.toggle('in-window', inWindow);
if (framed) {
  addEventListener('message', (e) => {
    if (e.source !== window.parent) return;
    if (e.data === 'city:sleep' || e.data === 'city:wake') { asleep = e.data === 'city:sleep'; return; }
    if (e.data === 'city:arrive') inWindow = asleep = false; else if (e.data === 'city:window') inWindow = true; else return;
    document.body.classList.toggle('in-window', inWindow);
  });
  document.querySelector('.exit').addEventListener('click', (e) => { e.preventDefault(); window.parent.postMessage('city:exit', '*'); });
}
export const windowed = () => inWindow;
export const skipFrame = () => inWindow && (asleep || ++n % every !== 0);
