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

// Google Analytics, in the same Firebase project as the apps.
// Firebase console > Project settings > Your apps > Web app > measurementId.
// While this is empty, the site loads no analytics and shows no cookie banner.
const MEASUREMENT_ID = 'G-PRZTSMS845';
const CONSENT_KEY = 'analytics-consent';

if (MEASUREMENT_ID) {
  const readChoice = () => {
    try { return localStorage.getItem(CONSENT_KEY); } catch { return null; }
  };
  const saveChoice = (choice) => {
    try { localStorage.setItem(CONSENT_KEY, choice); } catch { /* Ask again next time. */ }
  };

  let isLoaded = false;
  window.dataLayer = window.dataLayer || [];
  const gtag = function () { window.dataLayer.push(arguments); };

  // Nothing is requested from Google until the visitor allows it.
  const startAnalytics = () => {
    window[`ga-disable-${MEASUREMENT_ID}`] = false;
    if (isLoaded) return;
    isLoaded = true;
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    gtag('js', new Date());
    gtag('config', MEASUREMENT_ID, { allow_google_signals: false });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
    document.head.append(script);
  };

  const stopAnalytics = () => {
    window[`ga-disable-${MEASUREMENT_ID}`] = true;
    document.cookie.split('; ').map((c) => c.split('=')[0])
      .filter((name) => name.startsWith('_ga'))
      .forEach((name) => {
        ['', `; domain=${location.hostname}`, `; domain=.${location.hostname}`].forEach((domain) => {
          document.cookie = `${name}=; max-age=0; path=/${domain}`;
        });
      });
  };

  const banner = document.createElement('section');
  banner.className = 'consent';
  banner.setAttribute('aria-label', 'Cookie settings');
  banner.hidden = true;
  banner.innerHTML = `<p>Can we count visits and button clicks with Google Analytics? It uses cookies. <a href="/privacyPolicy.html#site">Learn more</a></p>
    <div><button class="btn" type="button" data-choice="denied">Decline</button><button class="btn" type="button" data-choice="granted">Allow</button></div>`;
  document.body.append(banner);
  banner.addEventListener('click', (e) => {
    const choice = e.target.dataset.choice;
    if (!choice) return;
    saveChoice(choice);
    banner.hidden = true;
    if (choice === 'granted') startAnalytics(); else stopAnalytics();
  });

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'linklike';
  settings.textContent = 'Cookie settings';
  settings.addEventListener('click', () => {
    banner.hidden = false;
    banner.querySelector('button').focus();
  });
  document.querySelector('footer nav').append(settings);

  const choice = readChoice();
  if (choice === 'granted') startAnalytics();
  else if (choice !== 'denied') banner.hidden = false;

  document.addEventListener('click', (e) => {
    const link = e.target.closest('.get a');
    if (!link || !isLoaded || window[`ga-disable-${MEASUREMENT_ID}`]) return;
    gtag('event', 'get_app_click', {
      platform: link.hasAttribute('data-android') ? 'android' : 'ios',
      placement: link.closest('.hero') ? 'top' : 'bottom',
    });
  });
}
