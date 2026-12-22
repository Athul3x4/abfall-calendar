const I={de:{streetLabel:'Straße',streetHint:'Straße suchen …',noStreet:'Keine Straße gefunden.',today:'Heute',tmr:'Morgen',inDays:'In {n} Tagen',install:'Als App installieren: in Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.',title:'Ottobrunner Abfallkalender',sub:'Dezember 2026 – Juni 2027 · 60–240-Liter-Behälter',language:'Sprache',zoneLabel:'Abfuhrzone',nextTitle:'Nächste Abholung',calTitle:'Monatskalender',datesTitle:'Termine im Monat',remTitle:'Erinnerungen',remDesc:'Kalender-Erinnerung um 18 Uhr am Vortag herunterladen. Browser-Alarme funktionieren nur bei geöffneter App.',ics:'📅 Zum Kalender hinzufügen',alert:'🔔 Alarme aktivieren',foot:'Ottobrunner Termine Dez 2026 – Jun 2027. Bitte Termine vor Nutzung mit dem offiziellen Kalender abgleichen.',none:'Keine weiteren Termine.',empty:'Keine Termine in diesem Monat.',saved:'Kalender heruntergeladen. Bitte importieren und Erinnerungen aktivieren.',denied:'Browser-Alarme nicht verfügbar. Bitte Kalender verwenden.',granted:'Alarme bei geöffneter App aktiviert.',tomorrow:'Morgen Müllabfuhr'},en:{streetLabel:'Street',streetHint:'Search your street …',noStreet:'No street found.',today:'Today',tmr:'Tomorrow',inDays:'In {n} days',install:'Install as an app: in Safari tap Share, then “Add to Home Screen”.',title:'Ottobrunn Waste Calendar',sub:'December 2026 – June 2027 · 60–240 L bins',language:'Language',zoneLabel:'Collection zone',nextTitle:'Next collection',calTitle:'Monthly calendar',datesTitle:'Dates this month',remTitle:'Reminders',remDesc:'Download a calendar reminder for 18:00 the previous day. Browser alerts work only while this app is open.',ics:'📅 Add to calendar',alert:'🔔 Enable alerts',foot:'Ottobrunn dates, Dec 2026 – Jun 2027. Verify dates against the official municipal calendar.',none:'No further dates.',empty:'No collections this month.',saved:'Calendar downloaded. Import it and enable alerts.',denied:'Browser notifications unavailable. Use calendar reminders.',granted:'Alerts enabled while app is open.',tomorrow:'Bin collection tomorrow'},ml:{streetLabel:'തെരുവ്',streetHint:'തെരുവ് തിരയുക …',noStreet:'തെരുവ് കണ്ടെത്താനായില്ല.',today:'ഇന്ന്',tmr:'നാളെ',inDays:'{n} ദിവസത്തിനുള്ളിൽ',install:'ആപ്പ് ആയി ചേർക്കാൻ: Safari-യിൽ Share, പിന്നെ “Add to Home Screen”.',title:'ആക്രി കലണ്ടർ',sub:'ഒട്ടോബ്രൂൺ · ഡിസംബർ 2026 – ജൂൺ 2027 · 60–240 ലിറ്റർ',language:'ഭാഷ',zoneLabel:'ശേഖരണ സോൺ',nextTitle:'അടുത്ത ചവറുവണ്ടി എപ്പോൾ?',calTitle:'മാസ കലണ്ടർ',datesTitle:'ഈ മാസത്തെ തീയതികൾ',remTitle:'ഓർമ്മപ്പെടുത്തലുകൾ',remDesc:'തലേദിവസം വൈകിട്ട് 6 മണിക്ക് ഓർമ്മപ്പെടുത്തുന്ന കലണ്ടർ ഡൗൺലോഡ് ചെയ്യാം. ആപ്പ് തുറന്നിരിക്കുമ്പോൾ മാത്രമാണ് ബ്രൗസർ അലർട്ട് പ്രവർത്തിക്കുക.',ics:'📅 കലണ്ടറിൽ ചേർക്കുക',alert:'🔔 അലർട്ട് ഓണാക്കുക',foot:'ഒട്ടോബ്രൂൺ തീയതികൾ, ഡിസംബർ 2026 – ജൂൺ 2027. ഔദ്യോഗിക തീയതികളുമായി പരിശോധിക്കുക.',none:'ഇനി തീയതികളില്ല.',empty:'ഈ മാസം ശേഖരണ തീയതികളില്ല.',saved:'കലണ്ടർ ഡൗൺലോഡ് ചെയ്തു. ഫോണിൽ ചേർത്ത് അലർട്ട് ഓണാക്കുക.',denied:'ബ്രൗസർ അലർട്ട് ലഭ്യമല്ല; കലണ്ടർ ഉപയോഗിക്കുക.',granted:'ആപ്പ് തുറന്നിരിക്കുമ്പോൾ അലർട്ട് പ്രവർത്തിക്കും.',tomorrow:'നാളെ ചവറുവണ്ടി വരും'}};
const N={de:{rest:'Restmüll',bio:'Biomüll',paper:'Papier',yellow:'Gelber Sack'},en:{rest:'Residual',bio:'Organic',paper:'Paper',yellow:'Yellow bag'},ml:{rest:'പൊതു മാലിന്യം',bio:'ജൈവ മാലിന്യം',paper:'കടലാസ്',yellow:'മഞ്ഞ ബാഗ് (കന്നാസ്)'}};

const $ = id => document.getElementById(id);
const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
};
let DATA = {}, loaded = false;
let lang = I[store.get('aakri-lang')] ? store.get('aakri-lang') : 'de';
let zone = store.get('aakri-zone') || '10';
// Saved as "name|zone". New users (and anyone on zone 10) start on Seebauerstr.
let street = store.get('aakri-street') || (zone === '10' ? 'Seebauerstr.|10' : '');
let STREETS = [];

const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const at = key => new Date(key + 'T12:00:00');
// Month 0 is December 2026, month 6 is June 2027. Open on the current month.
const LAST = 6;
const monthStart = i => new Date(2026, 11 + i, 1);
const startMonth = () => { const n = new Date(); return Math.max(0, Math.min(LAST, (n.getFullYear() - 2026) * 12 + n.getMonth() - 11)); };
let mi = startMonth();

const T = () => I[lang];
const E = () => DATA[zone] || [];
const locale = () => ({de: 'de-DE', en: 'en-GB', ml: 'ml-IN'})[lang];
const on = key => E().filter(e => e.date === key);
// Small drawings for each waste type.
const ART = {
  rest: '<path d="M9 10h14l-1.6 17H10.6z"/><path d="M7 8h18M13 5h6M14 15v7M18 15v7"/>',
  bio: '<path d="M6 26C6 13 14 6 27 6c0 13-7 21-18 19"/><path d="M6 27 18 15"/>',
  paper: '<path d="M8 4h11l6 6v18H8z"/><path d="M19 4v6h6M12 16h9M12 21h9"/>',
  yellow: '<path d="M11 11c-4 4-6 8-5 12 1 4 5 5 10 5s9-1 10-5c1-4-1-8-5-12z"/><path d="M11 11 9 5l7 3 7-3-2 6z"/>'
};
const art = type => '<svg viewBox="0 0 32 32" aria-hidden="true">' + ART[type] + '</svg>';
const tiles = a => '<div class="tiles">' + a.map(e => '<div class="tile ' + e.type + '">' + art(e.type) + '<span>' + N[lang][e.type] + '</span></div>').join('') + '</div>';
const chips = a => '<div class="chips">' + a.map(e => '<span class="chip ' + e.type + '">' + N[lang][e.type] + '</span>').join('') + '</div>';

// Makes "strasse", "straße" and "str." or "ue" and "ü" match each other.
const norm = s => s.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u').replace(/[^a-z0-9]/g, '').replace(/strasse/g, 'str');
const idOf = s => s.name + '|' + s.zone;
const current = () => STREETS.find(s => idOf(s) === street);

function showStreet() {
  const s = current() || (street ? {name: street.split('|')[0]} : null);
  $('street').value = s ? s.name : '';
  $('zoneInfo').textContent = 'Zone ' + zone + (s && s.note ? ' · ' + s.note : '');
}

let matches = [];
function search(q) {
  const n = norm(q);
  matches = STREETS.filter(s => norm(s.name).includes(n))
    .sort((a, b) => norm(b.name).startsWith(n) - norm(a.name).startsWith(n));
  $('results').innerHTML = matches.length ? matches.map((s, i) =>
    '<button type="button" role="option" data-i="' + i + '" aria-selected="' + (idOf(s) === street) + '"><span>' + s.name +
    (s.note ? '<small>' + s.note + '</small>' : '') + '</span><b>Zone ' + s.zone + '</b></button>').join('')
    : '<p>' + T().noStreet + '</p>';
  $('results').hidden = false;
  $('results').scrollTop = 0;
  $('street').setAttribute('aria-expanded', 'true');
}

function closeSearch() {
  $('results').hidden = true;
  $('street').setAttribute('aria-expanded', 'false');
  showStreet();
}

function pick(s) {
  street = idOf(s); zone = s.zone;
  store.set('aakri-street', street); store.set('aakri-zone', zone);
  $('status').textContent = '';
  closeSearch(); $('street').blur(); render(); check();
}

function render() {
  const t = T(), today = iso(new Date());
  document.documentElement.lang = lang;
  document.title = t.title;
  for (const k of ['title', 'sub', 'streetLabel', 'nextTitle', 'calTitle', 'datesTitle', 'remTitle', 'remDesc', 'ics', 'alert', 'foot', 'install']) $(k).textContent = t[k];
  document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('street').placeholder = t.streetHint;
  if (document.activeElement !== $('street')) showStreet();
  $('ics').href = 'ics/zone-' + zone + '.ics';
  if (!loaded) return;

  const next = E().find(e => e.date >= today);
  if (next) {
    const days = Math.round((at(next.date) - at(today)) / 864e5);
    const when = days === 0 ? t.today : days === 1 ? t.tmr : t.inDays.replace('{n}', days);
    const full = at(next.date).toLocaleDateString(locale(), {weekday: 'long', day: 'numeric', month: 'long'});
    $('next').innerHTML = '<div class="when">' + when + '</div><div class="date">' + full + '</div>' + tiles(on(next.date));
  } else $('next').textContent = t.none;

  $('month').textContent = monthStart(mi).toLocaleDateString(locale(), {month: 'long', year: 'numeric'});
  $('prev').disabled = mi === 0;
  $('forward').disabled = mi === LAST;

  const weekdays = {de: ['Mo','Di','Mi','Do','Fr','Sa','So'], en: ['Mo','Tu','We','Th','Fr','Sa','Su'], ml: ['തി','ചൊ','ബു','വ്യാ','വെ','ശ','ഞാ']}[lang];
  const cells = weekdays.map(x => '<div class="dow">' + x + '</div>');
  for (let i = 0; i < (monthStart(mi).getDay() + 6) % 7; i++) cells.push('<div></div>');
  for (let n = 1; n <= new Date(monthStart(mi).getFullYear(), monthStart(mi).getMonth() + 1, 0).getDate(); n++) {
    const key = iso(monthStart(mi)).slice(0, 8) + pad(n), ev = on(key);
    const label = n + (ev.length ? ': ' + ev.map(e => N[lang][e.type]).join(', ') : '');
    cells.push('<div class="cell' + (ev.length ? ' has' : '') + (key === today ? ' today' : '') + '" title="' + label + '"><span class="num">' + n +
      '</span><span class="dots">' + ev.map(e => '<i class="dot ' + e.type + '"></i>').join('') + '</span></div>');
  }
  $('grid').innerHTML = cells.join('');
  $('legend').innerHTML = Object.keys(N[lang]).map(k => '<span><i class="dot ' + k + '"></i>' + N[lang][k] + '</span>').join('');

  const month = [...new Set(E().filter(e => e.date.slice(0, 7) === iso(monthStart(mi)).slice(0, 7)).map(e => e.date))];
  $('dates').innerHTML = month.length ? month.map(key =>
    '<div class="row' + (key < today ? ' past' : '') + '"><div class="day"><b>' + at(key).getDate() + '</b><small>' +
    at(key).toLocaleDateString(locale(), {weekday: 'short'}) + '</small></div>' + chips(on(key)) + '</div>').join('') : t.empty;
}

async function check() {
  if (!('Notification' in window) || !('serviceWorker' in navigator) || Notification.permission !== 'granted') return;
  const n = new Date();
  if (n.getHours() < 18) return;
  const key = iso(new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1)), ev = on(key);
  if (!ev.length || store.get('aakri-alert-' + zone) === key) return;
  const reg = await navigator.serviceWorker.ready;
  await reg.showNotification(T().tomorrow, {body: ev.map(e => N[lang][e.type]).join(', '), icon: 'icons/icon-192.png', tag: 'aakri-' + zone});
  store.set('aakri-alert-' + zone, key);
}

$('lang').onclick = e => { const b = e.target.closest('button'); if (!b) return; lang = b.dataset.lang; store.set('aakri-lang', lang); $('status').textContent = ''; render(); };
$('street').onfocus = () => { $('street').value = ''; search(''); };
$('street').oninput = e => search(e.target.value);
$('street').onblur = () => setTimeout(() => { if (document.activeElement !== $('street') && !$('results').contains(document.activeElement)) closeSearch(); }, 150);
$('street').onkeydown = e => {
  if (e.key === 'Enter' && $('street').value && matches.length) pick(matches[0]);
  if (e.key === 'Escape') $('street').blur();
};
$('results').onclick = e => { const b = e.target.closest('button'); if (b) pick(matches[b.dataset.i]); };
$('prev').onclick = () => { mi = Math.max(0, mi - 1); render(); };
$('forward').onclick = () => { mi = Math.min(LAST, mi + 1); render(); };
$('alert').onclick = async () => {
  if (!('Notification' in window) || !('serviceWorker' in navigator) || !isSecureContext) { $('status').textContent = T().denied; return; }
  const v = await Notification.requestPermission();
  $('status').textContent = v === 'granted' ? T().granted : T().denied;
  check();
};

const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
$('install').hidden = !ios || standalone;

fetch('./streets.json')
  .then(r => { if (!r.ok) throw Error('Street list unavailable'); return r.json(); })
  .then(d => { STREETS = d; showStreet(); if (document.activeElement === $('street')) search($('street').value); })
  .catch(e => { $('status').textContent = 'Could not load streets: ' + e.message; });
fetch('./zones.json')
  .then(r => { if (!r.ok) throw Error('Schedule unavailable'); return r.json(); })
  .then(d => { DATA = d; loaded = true; render(); check(); })
  .catch(e => { $('status').textContent = 'Could not load schedule: ' + e.message; });
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
setInterval(check, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { render(); check(); } });
