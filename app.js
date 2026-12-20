{
const $ = id => document.getElementById(id);
const KEY = 'aufraeum-pwa-v1';
const GOAL = 10, PER_LVL = 25;
const LEVELS = ['Startklar','Krümelsucher','Stapel-Bändiger','Schubladen-Profi','Ordnungs-Held','Flohmarkt-König','Minimal-Meister','Aufräum-Legende'];
const DE = {bottle:'Flasche','wine glass':'Weinglas',cup:'Tasse',fork:'Gabel',knife:'Messer',spoon:'Löffel',bowl:'Schüssel',banana:'Banane',apple:'Apfel',sandwich:'Sandwich',orange:'Orange',broccoli:'Brokkoli',carrot:'Möhre','hot dog':'Hotdog',pizza:'Pizza',donut:'Donut',cake:'Kuchen',book:'Buch',backpack:'Rucksack',umbrella:'Schirm',handbag:'Tasche',tie:'Krawatte',suitcase:'Koffer',frisbee:'Frisbee','sports ball':'Ball',kite:'Drachen','baseball bat':'Schläger','baseball glove':'Handschuh',skateboard:'Skateboard','tennis racket':'Tennisschläger',laptop:'Laptop',mouse:'Maus',remote:'Fernbedienung',keyboard:'Tastatur','cell phone':'Handy',scissors:'Schere','teddy bear':'Kuscheltier','hair drier':'Föhn',toothbrush:'Zahnbürste',vase:'Vase',clock:'Uhr','potted plant':'Pflanze',chair:'Stuhl'};
// Was standardmäßig als "liegt herum" zählt (bis die App etwas anderes lernt)
const CLUTTER = new Set(['bottle','wine glass','cup','fork','knife','spoon','bowl','banana','apple','sandwich','orange','broccoli','carrot','hot dog','pizza','donut','cake','book','backpack','umbrella','handbag','tie','suitcase','frisbee','sports ball','kite','baseball bat','baseball glove','skateboard','tennis racket','remote','scissors','teddy bear','hair drier','toothbrush','cell phone','mouse']);

const today = () => { const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const blank = () => ({points:0, days:{}, log:[], learn:{}});
let S = blank();
try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(blank(), JSON.parse(r)); } catch(e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) {} };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Punkte ---------- */
function render() {
  $('pts').textContent = S.points;
  const lv = Math.floor(S.points / PER_LVL);
  $('lvl').textContent = 'Level ' + (lv + 1);
  $('lvlname').textContent = LEVELS[Math.min(lv, LEVELS.length - 1)];
  $('toNext').textContent = 'noch ' + (PER_LVL - S.points % PER_LVL) + ' bis Level ' + (lv + 2);
  const t = S.days[today()] || 0;
  $('goalTxt').textContent = t >= GOAL ? 'Tagesziel geschafft: ' + t + ' heute!' : 'Heute ' + t + ' von ' + GOAL;
  $('goalBar').style.width = Math.min(100, t / GOAL * 100) + '%';
  const td = S.log.filter(e => e.day === today()).slice().reverse();
  $('log').innerHTML = td.length ? td.map(e => `<li><span>${esc(e.what)}<br><em>${new Date(e.t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})} Uhr</em></span><b>+${e.pts}</b></li>`).join('') : '<li><span>Noch nichts heute. Ein Teil reicht für den Anfang!</span></li>';
  const ks = Object.keys(S.learn).filter(k => S.learn[k] !== 0 && DE[k]);
  $('learned').innerHTML = ks.map(k => `<button class="chip ${S.learn[k] > 0 ? 'weg' : 'bleibt'}" data-k="${esc(k)}">${esc(DE[k])}: ${S.learn[k] > 0 ? 'weg' : 'bleibt'}</button>`).join('');
  $('learnHint').hidden = ks.length > 0;
}
const PRAISE = ['Super!','Weiter so!','Stark!','Läuft bei dir!','Zack, erledigt!','Jedes Teil zählt!','Wow!'];
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1600); }
function confetti(n) { const c = ['#ffd23f','#2b59ff','#ff5a36','#141414']; for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = 'conf'; e.style.left = Math.random()*100 + 'vw'; e.style.background = c[i%4]; e.style.animationDelay = Math.random()*.3 + 's'; document.body.appendChild(e); setTimeout(() => e.remove(), 1900); } }
function add(what, pts) {
  const lvB = Math.floor(S.points / PER_LVL), dB = S.days[today()] || 0;
  S.points += pts; S.days[today()] = dB + pts;
  S.log.push({t: Date.now(), day: today(), what, pts}); if (S.log.length > 300) S.log = S.log.slice(-300);
  save(); render();
  const p = $('pts'); p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop');
  if (Math.floor(S.points / PER_LVL) > lvB) { toast('Level ' + (Math.floor(S.points / PER_LVL) + 1) + '!'); confetti(70); }
  else if (dB < GOAL && dB + pts >= GOAL) { toast('Tagesziel geschafft!'); confetti(60); }
  else { toast('+' + pts + ' ' + PRAISE[Math.floor(Math.random()*PRAISE.length)]); confetti(pts >= 10 ? 50 : 14); }
  try { navigator.vibrate && navigator.vibrate(pts >= 10 ? [40,40,80] : 30); } catch(e) {}
}
$('bQuick').onclick = () => add('Ein bisschen gemacht', 1);
$('bEbay').onclick = () => add('Bei eBay eingestellt', 10);
$('bUndo').onclick = () => { const e = S.log.pop(); if (!e) return; S.points = Math.max(0, S.points - e.pts); S.days[e.day] = Math.max(0, (S.days[e.day]||0) - e.pts); save(); render(); toast('Rückgängig'); };
let resetArm = 0;
$('bReset').onclick = () => { if (Date.now() - resetArm < 4000) { S = blank(); save(); render(); toast('Neu gestartet'); $('bReset').textContent = 'Alles zurücksetzen'; } else { resetArm = Date.now(); $('bReset').textContent = 'Nochmal tippen zum Löschen'; setTimeout(() => $('bReset').textContent = 'Alles zurücksetzen', 4000); } };
$('learned').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; S.learn[k] = S.learn[k] > 0 ? -1 : 0; save(); render(); };

/* ---------- Tabs ---------- */
let mode = 'tidy';
for (const [t, p, m] of [['tTidy','pTidy','tidy'],['tClean','pClean','clean'],['tMore','pMore','more']]) {
  $(t).onclick = () => { mode = m; for (const x of ['tTidy','tClean','tMore']) $(x).setAttribute('aria-pressed', x === t); for (const x of ['pTidy','pClean','pMore']) $(x).classList.toggle('on', x === p); };
}

/* ---------- Kamera + Erkennung ---------- */
const v = $('v'), ov = $('ov'), g = ov.getContext('2d');
let det = null, preds = [], running = false;
const msg = t => { $('msg').hidden = !t; $('msg').textContent = t || ''; };
const isClutter = c => DE[c] && ((S.learn[c] || 0) > 0 || (CLUTTER.has(c) && (S.learn[c] || 0) >= 0));

async function startCam() {
  $('startBox').hidden = true; msg('Kamera startet …');
  try {
    const st = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}, width: {ideal: 1280}}, audio: false});
    v.srcObject = st; await v.play();
  } catch(e) { $('startBox').hidden = false; msg('Kamera nicht erlaubt. Bitte in Chrome bei der Adressleiste die Kamera erlauben.'); return; }
  msg('Erkennung wird geladen … (beim ersten Mal ca. 20 MB)');
  try { det = await cocoSsd.load({base: 'lite_mobilenet_v2', modelUrl: 'model/model.json'}); }
  catch(e) { msg('Erkennung konnte nicht laden. Internet an? Dann neu öffnen.'); return; }
  msg(''); running = true; loop();
}
$('bStart').onclick = startCam;

const thumbC = document.createElement('canvas'); thumbC.width = 32; thumbC.height = 24;
const tg = thumbC.getContext('2d', {willReadFrequently: true});
function thumb() { tg.drawImage(v, 0, 0, 32, 24); const d = tg.getImageData(0, 0, 32, 24).data; const a = new Uint8Array(768); for (let i = 0; i < 768; i++) a[i] = (d[i*4] + d[i*4+1] + d[i*4+2]) / 3; return a; }
function medDiff(a, b) { const x = new Array(a.length); for (let i = 0; i < a.length; i++) x[i] = Math.abs(a[i] - b[i]); x.sort((p, q) => p - q); return x[x.length >> 1]; }
function meanDiff(a, b) { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; }

async function loop() {
  if (!running) return;
  if (v.readyState >= 2 && !document.hidden) {
    try { preds = await det.detect(v, 30, 0.3); } catch(e) { preds = []; }
    draw(); tick();
  }
  setTimeout(loop, 250);
}

function draw() {
  const W = v.videoWidth, H = v.videoHeight; if (!W) return;
  if (ov.width !== W) { ov.width = W; ov.height = H; }
  g.clearRect(0, 0, W, H);
  const fs = Math.max(16, Math.round(W / 28)); g.font = 'bold ' + fs + 'px system-ui,sans-serif'; g.lineWidth = Math.max(3, W / 200);
  for (const p of preds) {
    let [x, y, w, h] = p.bbox;
    if (p.class === 'person') { const px = w * .1, py = h * .06; g.fillStyle = '#8a8a8a'; g.fillRect(x - px, y - py, w + 2*px, h + 2*py); g.fillStyle = '#5c5c5c'; g.fillText('Person', x + 8, y + fs + 4); continue; }
    if (!DE[p.class] || p.score < 0.4) continue;
    const l = S.learn[p.class] || 0, cl = isClutter(p.class);
    const col = !cl ? 'rgba(255,255,255,.55)' : l > 0 ? '#ff5a36' : '#ffd23f';
    g.strokeStyle = col; g.strokeRect(x, y, w, h);
    const t = DE[p.class] + (!cl ? ' (bleibt)' : ''); const tw = g.measureText(t).width + 12, ty = y - fs - 8 < 0 ? y : y - fs - 8;
    g.fillStyle = col; g.fillRect(x, ty, tw, fs + 8); g.fillStyle = '#141414'; g.fillText(t, x + 6, ty + fs);
  }
}

// Tippen auf einen Rahmen: weg -> bleibt -> automatisch
ov.addEventListener('click', e => {
  const W = v.videoWidth, H = v.videoHeight; if (!W) return;
  const r = ov.getBoundingClientRect(), sc = Math.max(r.width / W, r.height / H);
  const x = (e.clientX - r.left - (r.width - W * sc) / 2) / sc, y = (e.clientY - r.top - (r.height - H * sc) / 2) / sc;
  const hit = preds.filter(p => DE[p.class] && p.score >= 0.4 && x >= p.bbox[0] && x <= p.bbox[0] + p.bbox[2] && y >= p.bbox[1] && y <= p.bbox[1] + p.bbox[3]).sort((a, b) => a.bbox[2]*a.bbox[3] - b.bbox[2]*b.bbox[3])[0];
  if (!hit) return;
  const k = hit.class, cur = S.learn[k] || 0;
  S.learn[k] = isClutter(k) ? -1 : 1; save(); render(); draw();
  toast(DE[k] + (S.learn[k] > 0 ? ': gehört weg' : ': darf bleiben'));
});

/* ---------- Aufräum-Sitzung: Teile verschwinden = Punkte ---------- */
let sess = null;
const counts = () => { const c = {}; for (const p of preds) if (p.score >= 0.4 && isClutter(p.class)) c[p.class] = (c[p.class] || 0) + 1; return c; };
const total = c => Object.values(c).reduce((a, b) => a + b, 0);
const hasPerson = () => preds.some(p => p.class === 'person' && p.score >= 0.4);

$('bSession').onclick = async () => {
  if (!running) { await startCam(); if (!running) return; }
  if (sess) { endSession(); return; }
  $('bSession').disabled = true; msg('Halt still, ich zähle …');
  const samples = [];
  for (let i = 0; i < 10; i++) { await new Promise(r => setTimeout(r, 250)); samples.push(counts()); }
  const base = {}; for (const s of samples) for (const k in s) base[k] = Math.max(base[k] || 0, s[k]);
  sess = {base, ref: thumb(), level: total(base), hist: [], got: 0, since: Date.now()};
  $('bSession').disabled = false; $('bSession').textContent = 'Fertig'; $('bSession').classList.add('red');
  msg(''); $('tidyInfo').hidden = false; showTidy();
  if (!total(base)) msg('Hier liegt nichts Erkanntes herum. Richte die Kamera auf eine unordentliche Stelle.');
};
function showTidy(note) {
  if (!sess) return;
  $('tidyInfo').innerHTML = `Noch <b>${sess.level}</b> Teile hier · schon <b>${sess.got}</b> Punkte${note ? '<br>' + esc(note) : ''}`;
}
function endSession() {
  const got = sess.got; sess = null;
  $('bSession').textContent = 'Hier aufräumen: Start'; $('bSession').classList.remove('red');
  $('tidyInfo').innerHTML = got ? `Super, <b>${got}</b> Teile weggeräumt!` : 'Diesmal nichts gezählt. Nächstes Mal klappt\'s!';
  msg('');
}
function tick() {
  if (sess) {
    const moved = medDiff(thumb(), sess.ref) > 28;
    if (moved) { sess.hist = []; msg('Kamera wieder auf die Stelle halten, an der du angefangen hast.'); return; }
    if (hasPerson()) { sess.hist = []; msg('Ich warte, bis du aus dem Bild bist …'); return; }
    msg('');
    sess.hist.push(counts()); if (sess.hist.length > 12) sess.hist.shift();
    if (sess.hist.length === 12) {
      // stabil = über 3 Sekunden höchster Wert (so zählen kurz verdeckte Teile nicht als weg)
      const st = {}; for (const h of sess.hist) for (const k in h) st[k] = Math.max(st[k] || 0, h[k]);
      const now = total(st);
      if (now < sess.level) {
        const n = sess.level - now;
        for (const k in sess.base) { const gone = (sess.base[k] || 0) - (st[k] || 0); if (gone > 0 && (S.learn[k] || 0) >= 0) S.learn[k] = Math.min(5, (S.learn[k] || 0) + .25); }
        sess.level = now; sess.got += n; add(n === 1 ? 'Ein Teil weggeräumt' : n + ' Teile weggeräumt', n);
        if (now === 0) { add('Stelle komplett frei', 3); showTidy('Alles weg! +3 Bonus'); setTimeout(endSession, 1500); return; }
      }
      showTidy();
    }
  }
  if (clean) cleanTick();
}

/* ---------- Putz-Modus: sichtbare Bewegung = Punkte ---------- */
let clean = null;
$('bClean').onclick = async () => {
  if (!running) { await startCam(); if (!running) return; }
  if (clean) { const s = Math.round(clean.active); clean = null; $('bClean').textContent = 'Putzen starten'; $('bClean').classList.remove('red'); $('cleanInfo').innerHTML = `Fertig: <b>${s}</b> Sekunden geputzt.`; return; }
  clean = {prev: thumb(), active: 0, last: Date.now(), paid: 0};
  $('bClean').textContent = 'Putzen beenden'; $('bClean').classList.add('red'); $('cleanInfo').hidden = false;
};
function cleanTick() {
  const now = Date.now(), dt = (now - clean.last) / 1000; clean.last = now;
  const t = thumb(), d = meanDiff(t, clean.prev); clean.prev = t;
  // Bewegung im Bild, aber nicht das ganze Bild (sonst wackelt nur die Kamera)
  const busy = d > 4 && d < 45;
  if (busy && dt < 2) clean.active += dt;
  const due = Math.floor(clean.active / 20);
  if (due > clean.paid) { clean.paid = due; add('20 Sekunden geputzt', 1); }
  $('cleanInfo').innerHTML = `${busy ? 'Ich sehe dich putzen!' : 'Warte auf Bewegung …'} <b>${Math.round(clean.active)}</b> s · nächster Punkt in ${20 - Math.round(clean.active % 20)} s`;
}

/* ---------- Foto an Claude teilen ---------- */
$('bShare').onclick = async () => {
  if (!running) { await startCam(); if (!running) return; }
  const W = v.videoWidth, H = v.videoHeight, k = Math.min(1, 1280 / Math.max(W, H));
  const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
  const cg = c.getContext('2d'); cg.drawImage(v, 0, 0, c.width, c.height);
  let ps = []; try { ps = await det.detect(c, 30, 0.25); } catch(e) {}
  cg.fillStyle = '#8a8a8a'; for (const p of ps) if (p.class === 'person') { const [x, y, w, h] = p.bbox; cg.fillRect(x - w*.1, y - h*.06, w*1.2, h*1.12); }
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85));
  const file = new File([blob], 'aufraeumen.jpg', {type: 'image/jpeg'});
  const text = 'Ich räume auf und sammle Bonuspunkte (ich habe ADHS). Schau dir das Foto an: Was liegt zu viel herum, was könnte weg oder zu eBay? Ist Essen zu sehen, und ist es noch gut? Gib mir 3 winzige nächste Schritte und vergib 0 bis 5 Punkte dafür, wie ordentlich es schon aussieht. Bitte kurz, warm und per du.';
  try {
    if (navigator.canShare && navigator.canShare({files: [file]})) { await navigator.share({files: [file], text}); return; }
  } catch(e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'aufraeumen.jpg'; a.click();
  toast('Foto gespeichert');
};

/* ---------- Installieren + offline ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('install').style.display = 'block'; });
$('install').onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('install').style.display = 'none'; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

render(); setInterval(render, 60000);
}
