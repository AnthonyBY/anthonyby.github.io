// When the Android app is public on Google Play, change this to true.
const ANDROID_IS_LIVE = false;

if (ANDROID_IS_LIVE) {
  document.querySelectorAll('[data-android]').forEach((link) => {
    link.href = 'https://play.google.com/store/apps/details?id=com.idiom.catcher.android';
    link.textContent = 'Download for Android';
  });
  document.querySelectorAll('[data-android-note]').forEach((note) => note.remove());
}

const deck = document.getElementById('deck');
if (deck) {
  const reveal = document.getElementById('reveal');
  const next = document.getElementById('next');
  let busy = false;
  deck.classList.add('ready');
  document.querySelector('.ctl').hidden = false;

  const toggle = () => {
    const open = deck.firstElementChild.classList.toggle('open');
    reveal.textContent = open ? 'Hide the meaning' : 'Show the meaning';
  };
  const advance = () => {
    if (busy) return;
    busy = true;
    const card = deck.firstElementChild;
    card.classList.add('gone');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      deck.append(card);
      card.classList.remove('gone', 'open');
      card.inert = true;
      deck.firstElementChild.inert = false;
      reveal.textContent = 'Show the meaning';
      busy = false;
    }, still ? 0 : 260);
  };
  reveal.addEventListener('click', toggle);
  next.addEventListener('click', advance);

  // Swipe the card sideways, as in the app.
  let startX = null;
  deck.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  deck.addEventListener('pointerup', (e) => {
    if (startX !== null && Math.abs(e.clientX - startX) > 50) advance();
    startX = null;
  });
  deck.addEventListener('pointercancel', () => { startX = null; });
  deck.addEventListener('dragstart', (e) => e.preventDefault());
}
