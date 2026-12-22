const I={de:{today:'Heute',tmr:'Morgen',inDays:'In {n} Tagen',install:'Als App installieren: in Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.',title:'🗑️ Ottobrunner Abfallkalender',sub:'Januar–Juni 2027 · 60–240-Liter-Behälter',language:'Sprache',zoneLabel:'Abfuhrzone',nextTitle:'Nächste Abholung',calTitle:'Monatskalender',datesTitle:'Termine im Monat',remTitle:'Erinnerungen',remDesc:'Kalender-Erinnerung um 18 Uhr am Vortag herunterladen. Browser-Alarme funktionieren nur bei geöffneter App.',ics:'📅 Zum Kalender hinzufügen',alert:'🔔 Alarme aktivieren',foot:'Nach dem hochgeladenen Ottobrunner Abfallkalender Jan–Jun 2027. Bitte Termine vor Nutzung mit dem offiziellen Kalender abgleichen.',none:'Keine weiteren Termine.',empty:'Keine Termine in diesem Monat.',saved:'Kalender heruntergeladen. Bitte importieren und Erinnerungen aktivieren.',denied:'Browser-Alarme nicht verfügbar. Bitte Kalender verwenden.',granted:'Alarme bei geöffneter App aktiviert.',tomorrow:'Morgen Müllabfuhr'},en:{today:'Today',tmr:'Tomorrow',inDays:'In {n} days',install:'Install as an app: in Safari tap Share, then “Add to Home Screen”.',title:'🗑️ Ottobrunn Waste Calendar',sub:'January–June 2027 · 60–240 L bins',language:'Language',zoneLabel:'Collection zone',nextTitle:'Next collection',calTitle:'Monthly calendar',datesTitle:'Dates this month',remTitle:'Reminders',remDesc:'Download a calendar reminder for 18:00 the previous day. Browser alerts work only while this app is open.',ics:'📅 Add to calendar',alert:'🔔 Enable alerts',foot:'Based on the uploaded Ottobrunn Jan–Jun 2027 calendar. Verify dates against the official municipal calendar.',none:'No further dates.',empty:'No collections this month.',saved:'Calendar downloaded. Import it and enable alerts.',denied:'Browser notifications unavailable. Use calendar reminders.',granted:'Alerts enabled while app is open.',tomorrow:'Bin collection tomorrow'},ml:{today:'ഇന്ന്',tmr:'നാളെ',inDays:'{n} ദിവസത്തിനുള്ളിൽ',install:'ആപ്പ് ആയി ചേർക്കാൻ: Safari-യിൽ Share, പിന്നെ “Add to Home Screen”.',title:'🗑️ ആക്രി കലണ്ടർ',sub:'ഒട്ടോബ്രൂൺ · ജനുവരി–ജൂൺ 2027 · 60–240 ലിറ്റർ',language:'ഭാഷ',zoneLabel:'ശേഖരണ സോൺ',nextTitle:'അടുത്ത ചവറുവണ്ടി എപ്പോൾ?',calTitle:'മാസ കലണ്ടർ',datesTitle:'ഈ മാസത്തെ തീയതികൾ',remTitle:'ഓർമ്മപ്പെടുത്തലുകൾ',remDesc:'തലേദിവസം വൈകിട്ട് 6 മണിക്ക് ഓർമ്മപ്പെടുത്തുന്ന കലണ്ടർ ഡൗൺലോഡ് ചെയ്യാം. ആപ്പ് തുറന്നിരിക്കുമ്പോൾ മാത്രമാണ് ബ്രൗസർ അലർട്ട് പ്രവർത്തിക്കുക.',ics:'📅 കലണ്ടറിൽ ചേർക്കുക',alert:'🔔 അലർട്ട് ഓണാക്കുക',foot:'നൽകിയ ഒട്ടോബ്രൂൺ 2027 ആദ്യ പകുതി കലണ്ടർ അടിസ്ഥാനമാക്കി. ഔദ്യോഗിക തീയതികളുമായി പരിശോധിക്കുക.',none:'ഇനി തീയതികളില്ല.',empty:'ഈ മാസം ശേഖരണ തീയതികളില്ല.',saved:'കലണ്ടർ ഡൗൺലോഡ് ചെയ്തു. ഫോണിൽ ചേർത്ത് അലർട്ട് ഓണാക്കുക.',denied:'ബ്രൗസർ അലർട്ട് ലഭ്യമല്ല; കലണ്ടർ ഉപയോഗിക്കുക.',granted:'ആപ്പ് തുറന്നിരിക്കുമ്പോൾ അലർട്ട് പ്രവർത്തിക്കും.',tomorrow:'നാളെ ചവറുവണ്ടി വരും'}};
const N={de:{rest:'Restmüll',bio:'Biomüll',paper:'Papier',yellow:'Gelber Sack'},en:{rest:'Residual',bio:'Organic',paper:'Paper',yellow:'Yellow bag'},ml:{rest:'പൊതു മാലിന്യം',bio:'ജൈവ മാലിന്യം',paper:'കടലാസ്',yellow:'മഞ്ഞ ബാഗ് (കന്നാസ്)'}};

const $ = id => document.getElementById(id);
const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
};
let DATA = {}, loaded = false;
let lang = I[store.get('aakri-lang')] ? store.get('aakri-lang') : 'de';
let zone = store.get('aakri-zone') || '10';

const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const at = key => new Date(key + 'T12:00:00');
// Open on the current month while it is inside the covered half year.
const startMonth = () => { const n = new Date(); return n.getFullYear() < 2027 ? 0 : n.getFullYear() > 2027 ? 5 : Math.min(n.getMonth(), 5); };
let mi = startMonth();

const T = () => I[lang];
const E = () => DATA[zone] || [];
const locale = () => ({de: 'de-DE', en: 'en-GB', ml: 'ml-IN'})[lang];
const on = key => E().filter(e => e.date === key);
const chips = a => '<div class="chips">' + a.map(e => '<span class="chip ' + e.type + '">' + N[lang][e.type] + '</span>').join('') + '</div>';

for (let z = 1; z <= 10; z++) $('zone').add(new Option('Zone ' + z, String(z)));

function render() {
  const t = T(), today = iso(new Date());
  document.documentElement.lang = lang;
  document.title = t.title.replace('🗑️ ', '');
  for (const k of ['title', 'sub', 'language', 'zoneLabel', 'nextTitle', 'calTitle', 'datesTitle', 'remTitle', 'remDesc', 'ics', 'alert', 'foot', 'install']) $(k).textContent = t[k];
  $('lang').value = lang;
  $('zone').value = zone;
  $('ics').href = 'ics/zone-' + zone + '.ics';
  if (!loaded) return;

  const next = E().find(e => e.date >= today);
  if (next) {
    const days = Math.round((at(next.date) - at(today)) / 864e5);
    const when = days === 0 ? t.today : days === 1 ? t.tmr : t.inDays.replace('{n}', days);
    const full = at(next.date).toLocaleDateString(locale(), {weekday: 'long', day: 'numeric', month: 'long'});
    $('next').innerHTML = '<div class="when">' + when + '</div><div class="date">' + full + '</div>' + chips(on(next.date));
  } else $('next').textContent = t.none;

  $('month').textContent = new Date(2027, mi, 1).toLocaleDateString(locale(), {month: 'long', year: 'numeric'});
  $('prev').disabled = mi === 0;
  $('forward').disabled = mi === 5;

  const weekdays = {de: ['Mo','Di','Mi','Do','Fr','Sa','So'], en: ['Mo','Tu','We','Th','Fr','Sa','Su'], ml: ['തി','ചൊ','ബു','വ്യാ','വെ','ശ','ഞാ']}[lang];
  const cells = weekdays.map(x => '<div class="dow">' + x + '</div>');
  for (let i = 0; i < (new Date(2027, mi, 1).getDay() + 6) % 7; i++) cells.push('<div></div>');
  for (let n = 1; n <= new Date(2027, mi + 1, 0).getDate(); n++) {
    const key = '2027-' + pad(mi + 1) + '-' + pad(n), ev = on(key);
    const label = n + (ev.length ? ': ' + ev.map(e => N[lang][e.type]).join(', ') : '');
    cells.push('<div class="cell' + (ev.length ? ' has' : '') + (key === today ? ' today' : '') + '" title="' + label + '"><span class="num">' + n +
      '</span><span class="dots">' + ev.map(e => '<i class="dot ' + e.type + '"></i>').join('') + '</span></div>');
  }
  $('grid').innerHTML = cells.join('');
  $('legend').innerHTML = Object.keys(N[lang]).map(k => '<span><i class="dot ' + k + '"></i>' + N[lang][k] + '</span>').join('');

  const month = [...new Set(E().filter(e => e.date.slice(5, 7) === pad(mi + 1)).map(e => e.date))];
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

$('lang').onchange = e => { lang = e.target.value; store.set('aakri-lang', lang); $('status').textContent = ''; render(); };
$('zone').onchange = e => { zone = e.target.value; store.set('aakri-zone', zone); $('status').textContent = ''; render(); check(); };
$('prev').onclick = () => { mi = Math.max(0, mi - 1); render(); };
$('forward').onclick = () => { mi = Math.min(5, mi + 1); render(); };
$('alert').onclick = async () => {
  if (!('Notification' in window) || !('serviceWorker' in navigator) || !isSecureContext) { $('status').textContent = T().denied; return; }
  const v = await Notification.requestPermission();
  $('status').textContent = v === 'granted' ? T().granted : T().denied;
  check();
};

const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
$('install').hidden = !ios || standalone;

fetch('./zones.json')
  .then(r => { if (!r.ok) throw Error('Schedule unavailable'); return r.json(); })
  .then(d => { DATA = d; loaded = true; render(); check(); })
  .catch(e => { $('status').textContent = 'Could not load schedule: ' + e.message; });
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
setInterval(check, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { render(); check(); } });
