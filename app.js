{
const $ = id => document.getElementById(id);
const KEY = 'aufraeum-pwa-v1';
const GOAL = 10, PER_LVL = 25;
const LEVELS = ['Startklar','Krümelsucher','Stapel-Bändiger','Schubladen-Profi','Ordnungs-Held','Flohmarkt-König','Minimal-Meister','Aufräum-Legende'];
const DE = {bottle:'Flasche','wine glass':'Weinglas',cup:'Tasse',fork:'Gabel',knife:'Messer',spoon:'Löffel',bowl:'Schüssel',banana:'Banane',apple:'Apfel',sandwich:'Sandwich',orange:'Orange',broccoli:'Brokkoli',carrot:'Möhre','hot dog':'Hotdog',pizza:'Pizza',donut:'Donut',cake:'Kuchen',book:'Buch',backpack:'Rucksack',umbrella:'Schirm',handbag:'Tasche',tie:'Krawatte',suitcase:'Koffer',frisbee:'Frisbee','sports ball':'Ball',kite:'Drachen','baseball bat':'Schläger','baseball glove':'Handschuh',skateboard:'Skateboard','tennis racket':'Tennisschläger',laptop:'Laptop',mouse:'Maus',remote:'Fernbedienung',keyboard:'Tastatur','cell phone':'Handy',scissors:'Schere','teddy bear':'Kuscheltier','hair drier':'Föhn',toothbrush:'Zahnbürste',vase:'Vase',clock:'Uhr','potted plant':'Pflanze',chair:'Stuhl'};
// Standard: liegt herum, solange nichts anderes gelernt ist
const CLUTTER = new Set(['Flasche','Weinglas','Tasse','Gabel','Messer','Löffel','Schüssel','Banane','Apfel','Sandwich','Orange','Brokkoli','Möhre','Hotdog','Pizza','Donut','Kuchen','Buch','Rucksack','Schirm','Tasche','Krawatte','Koffer','Frisbee','Ball','Drachen','Schläger','Handschuh','Skateboard','Tennisschläger','Fernbedienung','Schere','Kuscheltier','Föhn','Zahnbürste','Handy','Maus']);
const PLACES = ['Küche','Spülmaschine','Kühlschrank','Müll','Pfand','Bad','Regal','Kleiderschrank','Wäschekorb','Schreibtisch','Keller','Verkaufen (eBay)','Verschenken'];
const HOME = {Flasche:'Pfand',Weinglas:'Spülmaschine',Tasse:'Spülmaschine',Gabel:'Spülmaschine',Messer:'Spülmaschine','Löffel':'Spülmaschine','Schüssel':'Spülmaschine',Banane:'Küche',Apfel:'Küche',Sandwich:'Kühlschrank',Orange:'Küche',Brokkoli:'Kühlschrank','Möhre':'Kühlschrank',Hotdog:'Kühlschrank',Pizza:'Kühlschrank',Donut:'Küche',Kuchen:'Kühlschrank',Buch:'Regal',Rucksack:'Kleiderschrank',Schirm:'Keller',Tasche:'Kleiderschrank',Krawatte:'Kleiderschrank',Koffer:'Keller','Zahnbürste':'Bad','Föhn':'Bad',Fernbedienung:'Regal',Schere:'Schreibtisch',Kuscheltier:'Regal'};
const PLACE_ROOM = {'Küche':'Küche','Spülmaschine':'Küche','Kühlschrank':'Küche','Pfand':'Küche','Bad':'Bad','Kleiderschrank':'Schlafzimmer','Wäschekorb':'Bad','Schreibtisch':'Arbeitszimmer'};
const ROOMS = ['Wohnzimmer','Küche','Schlafzimmer','Bad','Arbeitszimmer','Flur'];

const today = () => { const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
// items: { Name: {home, verdict: 1 weg | -1 bleibt | 0, free: bool, ex: [[...256 Zahlen]]} }
const blank = () => ({points:0, days:{}, log:[], learn:{}, items:{}, bg:[], room:'Wohnzimmer'});
let S = blank();
try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(blank(), JSON.parse(r)); } catch(e) {}
// alte Lernwerte (nach COCO-Klasse) übernehmen
for (const k in S.learn) { const n = DE[k]; if (n && S.learn[k]) { const it = item(n); if (!it.verdict) it.verdict = S.learn[k] > 0 ? 1 : -1; } }
S.learn = {}; S.bg = S.bg || [];
function item(n) { return S.items[n] || (S.items[n] = {home: HOME[n] || '', verdict: 0, free: false, ex: []}); }
let saveT = 0;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) {} }, 300); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const homeOf = n => (S.items[n] && S.items[n].home) || HOME[n] || '';
function isClutter(n) {
  const it = S.items[n];
  if (it && it.verdict) return it.verdict > 0;
  const h = homeOf(n);
  if (h && PLACE_ROOM[h] === S.room) return false; // ist schon im richtigen Raum
  return CLUTTER.has(n) || !!(it && it.ex.length);
}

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
  const ks = Object.keys(S.items).filter(k => S.items[k].verdict || S.items[k].ex.length || S.items[k].home !== (HOME[k] || ''));
  $('learned').innerHTML = ks.map(k => { const it = S.items[k]; return `<button class="chip ${it.verdict > 0 ? 'weg' : it.verdict < 0 ? 'bleibt' : ''}" data-k="${esc(k)}">${esc(k)}${it.home ? ' → ' + esc(it.home) : ''}${it.verdict < 0 ? ' (bleibt)' : ''}${it.ex.length ? ' · ' + it.ex.length + '×' : ''}</button>`; }).join('');
  $('learnHint').hidden = ks.length > 0;
  $('rooms').innerHTML = ROOMS.map(r => `<button aria-pressed="${r === S.room}" data-r="${r}">${r}</button>`).join('');
  $('names').innerHTML = [...new Set([...Object.keys(S.items), ...Object.values(DE)])].sort().map(n => `<option value="${esc(n)}">`).join('');
}
$('rooms').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; S.room = b.dataset.r; save(); render(); toast('Raum: ' + S.room); };
const PRAISE = ['Super!','Weiter so!','Stark!','Läuft bei dir!','Zack, erledigt!','Jedes Teil zählt!','Wow!'];
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1800); }
function confetti(n) { const c = ['#ffd23f','#2b59ff','#ff5a36','#141414']; for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = 'conf'; e.style.left = Math.random()*100 + 'vw'; e.style.background = c[i%4]; e.style.animationDelay = Math.random()*.3 + 's'; document.body.appendChild(e); setTimeout(() => e.remove(), 1900); } }
function add(what, pts, msgText) {
  const lvB = Math.floor(S.points / PER_LVL), dB = S.days[today()] || 0;
  S.points += pts; S.days[today()] = dB + pts;
  S.log.push({t: Date.now(), day: today(), what, pts}); if (S.log.length > 300) S.log = S.log.slice(-300);
  save(); render();
  const p = $('pts'); p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop');
  if (Math.floor(S.points / PER_LVL) > lvB) { toast('Level ' + (Math.floor(S.points / PER_LVL) + 1) + '!'); confetti(70); }
  else if (dB < GOAL && dB + pts >= GOAL) { toast('Tagesziel geschafft!'); confetti(60); }
  else { toast(msgText || ('+' + pts + ' ' + PRAISE[Math.floor(Math.random()*PRAISE.length)])); confetti(pts >= 10 ? 50 : 14); }
  try { navigator.vibrate && navigator.vibrate(pts >= 10 ? [40,40,80] : 30); } catch(e) {}
}
$('bQuick').onclick = () => add('Ein bisschen gemacht', 1);
$('bEbay').onclick = () => add('Bei eBay eingestellt', 10);
$('bUndo').onclick = () => { const e = S.log.pop(); if (!e) return; S.points = Math.max(0, S.points - e.pts); S.days[e.day] = Math.max(0, (S.days[e.day]||0) - e.pts); save(); render(); toast('Rückgängig'); };
let resetArm = 0;
$('bReset').onclick = () => { if (Date.now() - resetArm < 4000) { S = blank(); save(); render(); toast('Neu gestartet'); $('bReset').textContent = 'Alles zurücksetzen'; } else { resetArm = Date.now(); $('bReset').textContent = 'Nochmal tippen zum Löschen'; setTimeout(() => $('bReset').textContent = 'Alles zurücksetzen', 4000); } };
$('learned').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const it = S.items[b.dataset.k]; if (!it) return; it.verdict = it.verdict > 0 ? -1 : it.verdict < 0 ? 0 : 1; save(); render(); };

/* ---------- Tabs ---------- */
for (const [t, p] of [['tTidy','pTidy'],['tClean','pClean'],['tMore','pMore']]) {
  $(t).onclick = () => { for (const x of ['tTidy','tClean','tMore']) $(x).setAttribute('aria-pressed', x === t); for (const x of ['pTidy','pClean','pMore']) $(x).classList.toggle('on', x === p); };
}

/* ---------- Kamera, Erkennung, eigenes Lernen ---------- */
const v = $('v'), ov = $('ov'), g = ov.getContext('2d');
let det = null, emb = null, dets = [], running = false;
const msg = t => { $('msg').hidden = !t; $('msg').textContent = t || ''; };

async function startCam() {
  $('startBox').hidden = true; msg('Kamera startet …');
  try {
    const st = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}, width: {ideal: 1280}}, audio: false});
    v.srcObject = st; await v.play();
  } catch(e) { $('startBox').hidden = false; msg('Kamera nicht erlaubt. Bitte bei der Adressleiste die Kamera erlauben.'); return; }
  msg('Erkennung wird geladen … (beim ersten Mal ca. 20 MB)');
  try {
    det = await cocoSsd.load({base: 'lite_mobilenet_v2', modelUrl: 'model/model.json'});
    const mn = await tf.loadLayersModel('emb/model.json');
    emb = tf.model({inputs: mn.inputs, outputs: mn.getLayer('global_average_pooling2d_1').output});
  } catch(e) { msg('Erkennung konnte nicht laden. Internet an? Dann neu öffnen.'); return; }
  msg(''); running = true; loop();
}
$('bStart').onclick = startCam;

// Ausschnitt aus dem Kamerabild -> 256 Zahlen ("Fingerabdruck")
const cropC = document.createElement('canvas'); cropC.width = cropC.height = 224;
const cg = cropC.getContext('2d', {willReadFrequently: true});
function crop(b, target) { const [x, y, w, h] = b; const s = Math.max(w, h) * 1.1, cx = x + w/2, cy = y + h/2; (target || cg).drawImage(v, cx - s/2, cy - s/2, s, s, 0, 0, (target ? target.canvas.width : 224), (target ? target.canvas.height : 224)); }
function embedBoxes(boxes) {
  if (!emb || !boxes.length) return [];
  const imgs = boxes.map(b => { cg.fillStyle = '#000'; cg.fillRect(0, 0, 224, 224); crop(b); return tf.browser.fromPixels(cropC); });
  const out = tf.tidy(() => { const x = tf.stack(imgs).toFloat().div(127.5).sub(1); const e = emb.predict(x); return e.div(e.norm('euclidean', 1, true)); });
  imgs.forEach(t => t.dispose());
  const arr = out.arraySync(); out.dispose(); return arr;
}
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
function knn(e, onlyFree) {
  let best = null, bs = 0, second = 0;
  for (const n in S.items) { const it = S.items[n]; if (onlyFree && !it.free) continue; let m = 0; for (const x of it.ex) m = Math.max(m, dot(e, x)); if (m > bs) { second = bs; bs = m; best = n; } else if (m > second) second = m; }
  return {name: best, sim: bs, margin: bs - second};
}
const round = e => e.map(x => Math.round(x * 1000) / 1000);

let frame = 0, gridHits = [], askOpen = null, lastAsk = 0;
async function loop() {
  if (!running) return;
  if (v.readyState >= 2 && !document.hidden) {
    let preds = [];
    try { preds = await det.detect(v, 30, 0.3); } catch(e) {}
    frame++;
    // COCO-Treffer -> Name, dann mit Gelerntem verfeinern
    const objs = preds.filter(p => p.class !== 'person' && DE[p.class]).map(p => ({bbox: p.bbox, name: DE[p.class], score: p.score, coco: DE[p.class]}));
    const hasEx = Object.values(S.items).some(it => it.ex.length);
    if (hasEx && objs.length) {
      const es = embedBoxes(objs.slice(0, 8).map(o => o.bbox));
      es.forEach((e, i) => { const k = knn(e); objs[i].emb = e; if (k.name && k.sim > 0.82 && k.margin > 0.02) { objs[i].name = k.name; objs[i].score = Math.max(objs[i].score, k.sim); objs[i].learned = true; } else if (k.name && k.sim > 0.7) objs[i].unsure = k.name; });
    }
    // Selbst beigebrachte Dinge, die COCO gar nicht kennt (z. B. Papiertücher): Raster absuchen
    if (Object.values(S.items).some(it => it.free && it.ex.length) && frame % 4 === 0) {
      const W = v.videoWidth, H = v.videoHeight, sz = Math.min(W, H) / 3, cells = [];
      for (let y = 0; y + sz <= H + 1; y += sz * .75) for (let x = 0; x + sz <= W + 1; x += sz * .75) cells.push([x, y, sz, sz]);
      const es = embedBoxes(cells.slice(0, 20));
      const cand = [];
      es.forEach((e, i) => { const k = knn(e, true); if (!k.name || k.sim < 0.88) return; let bgs = 0; for (const x of S.bg) bgs = Math.max(bgs, dot(e, x)); if (k.sim - bgs > 0.04) cand.push({bbox: cells[i], name: k.name, score: k.sim, learned: true, grid: true}); });
      cand.sort((a, b) => b.score - a.score); gridHits = [];
      for (const c of cand) if (gridHits.filter(h => h.name === c.name).length < 3 && !gridHits.some(h => iou(h.bbox, c.bbox) > 0.2)) gridHits.push(c);
    }
    const persons = preds.filter(p => p.class === 'person' && p.score >= 0.4);
    dets = objs.filter(o => o.score >= 0.4).concat(gridHits.filter(h => !objs.some(o => iou(o.bbox, h.bbox) > 0.2)));
    draw(persons);
    tick(persons.length > 0);
    maybeAsk(objs);
  }
  setTimeout(loop, 200);
}

function iou(a, b) { const x1 = Math.max(a[0], b[0]), y1 = Math.max(a[1], b[1]), x2 = Math.min(a[0]+a[2], b[0]+b[2]), y2 = Math.min(a[1]+a[3], b[1]+b[3]); const i = Math.max(0, x2-x1) * Math.max(0, y2-y1); return i / (a[2]*a[3] + b[2]*b[3] - i || 1); }

function label(g, x, y, t, col, fs) { const tw = g.measureText(t).width + 12, ty = y - fs - 8 < 0 ? y : y - fs - 8; g.fillStyle = col; g.fillRect(x, ty, tw, fs + 8); g.fillStyle = '#141414'; g.fillText(t, x + 6, ty + fs); }
function draw(persons) {
  const W = v.videoWidth, H = v.videoHeight; if (!W) return;
  if (ov.width !== W) { ov.width = W; ov.height = H; }
  g.clearRect(0, 0, W, H);
  const fs = Math.max(16, Math.round(W / 30)); g.font = 'bold ' + fs + 'px system-ui,sans-serif'; g.lineWidth = Math.max(3, W / 200);
  for (const p of persons) { const [x, y, w, h] = p.bbox; g.fillStyle = '#8a8a8a'; g.fillRect(x - w*.1, y - h*.06, w*1.2, h*1.12); g.fillStyle = '#5c5c5c'; g.fillText('Person', x + 8, y + fs + 4); }
  if (sess) for (const b of sess.base) { const [x, y, w, h] = b.bbox; g.setLineDash([12, 8]); g.strokeStyle = b.gone ? '#2ecc71' : 'rgba(255,255,255,.8)'; g.strokeRect(x, y, w, h); g.setLineDash([]); if (b.gone) label(g, x, y + h + fs + 8, '✓ weg', '#2ecc71', fs); }
  for (const d of dets) {
    const [x, y, w, h] = d.bbox, cl = isClutter(d.name), home = homeOf(d.name);
    const col = !cl ? 'rgba(255,255,255,.6)' : d.learned ? '#ff5a36' : '#ffd23f';
    g.strokeStyle = col; g.strokeRect(x, y, w, h);
    label(g, x, y, d.name + (cl ? (home ? ' → ' + home : '') : ' (passt)'), col, fs);
  }
}

/* ---------- Beibringen und Nachfragen ---------- */
function openAsk(o, question) {
  askOpen = {bbox: o.bbox, emb: o.emb || embedBoxes([o.bbox])[0], free: !!o.free};
  const ac = $('askC').getContext('2d'); ac.fillStyle = '#000'; ac.fillRect(0, 0, 160, 160); crop(o.bbox, ac);
  $('askT').textContent = question || 'Was ist das?';
  $('askSub').textContent = 'Bring es mir bei, dann erkenne ich es nächstes Mal.';
  const guesses = [...new Set([o.name, o.unsure, o.coco].filter(Boolean))];
  $('askGuess').innerHTML = guesses.map(n => `<button data-n="${esc(n)}">${esc(n)}</button>`).join('');
  $('askName').value = o.name || '';
  $('askHome').innerHTML = '<option value="">(weiß nicht)</option>' + PLACES.map(p => `<option>${p}</option>`).join('');
  $('askHome').value = o.name ? homeOf(o.name) : '';
  $('ask').classList.add('on'); $('ask').scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
$('askGuess').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; $('askName').value = b.dataset.n; $('askHome').value = homeOf(b.dataset.n); };
$('askName').addEventListener('change', () => { const h = homeOf($('askName').value.trim()); if (h) $('askHome').value = h; });
function answer(verdict) {
  const n = $('askName').value.trim().slice(0, 40);
  if (!n || !askOpen) { $('ask').classList.remove('on'); askOpen = null; return; }
  const it = item(n);
  if (askOpen.emb) { it.ex.push(round(askOpen.emb)); if (it.ex.length > 15) it.ex.shift(); }
  if (askOpen.free) { it.free = true; learnBackground(askOpen.bbox); }
  if ($('askHome').value) it.home = $('askHome').value;
  if (verdict) it.verdict = verdict;
  save(); render(); $('ask').classList.remove('on'); askOpen = null; lastAsk = Date.now();
  toast('Gelernt: ' + n + (it.home ? ' → ' + it.home : ''));
}
$('askWeg').onclick = () => answer(1);
$('askStay').onclick = () => answer(-1);
$('askSkip').onclick = () => { $('ask').classList.remove('on'); askOpen = null; lastAsk = Date.now(); };

// Hintergrund merken (Stellen weit weg vom Gezeigten), damit leere Flächen nicht für Dinge gehalten werden
function learnBackground(avoid) {
  const W = v.videoWidth, H = v.videoHeight, sz = Math.min(W, H) / 3, cells = [];
  for (let i = 0; i < 12 && cells.length < 4; i++) { const c = [Math.random() * (W - sz), Math.random() * (H - sz), sz, sz]; if (iou(c, avoid) < 0.05 && !dets.some(d => iou(d.bbox, c) > 0.1)) cells.push(c); }
  for (const e of embedBoxes(cells)) S.bg.push(round(e));
  if (S.bg.length > 40) S.bg = S.bg.slice(-40);
}
// Von selbst fragen, wenn die Erkennung unsicher ist (höchstens alle 25 Sekunden)
function maybeAsk(objs) {
  if (askOpen || Date.now() - lastAsk < 25000 || sess && !sess.ready) return;
  const u = objs.find(o => !o.learned && ((o.score >= 0.3 && o.score < 0.5) || (o.unsure && o.unsure !== o.name)));
  if (!u) return;
  lastAsk = Date.now();
  openAsk(u, u.unsure && u.unsure !== u.name ? `Ist das ${u.name === u.coco ? 'ein(e) ' : ''}${u.name} oder ${u.unsure}?` : `Ich bin unsicher: Ist das ein(e) ${u.name}?`);
}

// Tippen ins Bild: auf einen Rahmen = korrigieren, daneben = Neues beibringen
ov.addEventListener('click', e => {
  const W = v.videoWidth, H = v.videoHeight; if (!W || !emb) return;
  const r = ov.getBoundingClientRect(), sc = Math.max(r.width / W, r.height / H);
  const x = (e.clientX - r.left - (r.width - W * sc) / 2) / sc, y = (e.clientY - r.top - (r.height - H * sc) / 2) / sc;
  const hit = dets.filter(p => x >= p.bbox[0] && x <= p.bbox[0] + p.bbox[2] && y >= p.bbox[1] && y <= p.bbox[1] + p.bbox[3]).sort((a, b) => a.bbox[2]*a.bbox[3] - b.bbox[2]*b.bbox[3])[0];
  if (hit) { openAsk(hit, 'Stimmt das: ' + hit.name + '?'); return; }
  const s = Math.min(W, H) * 0.3;
  openAsk({bbox: [x - s/2, y - s/2, s, s], free: true}, 'Was liegt hier?');
});

/* ---------- Aufräum-Sitzung: jedes Teil an seiner Stelle verfolgen ---------- */
let sess = null;
const thumbC = document.createElement('canvas'); thumbC.width = 32; thumbC.height = 24;
const tg = thumbC.getContext('2d', {willReadFrequently: true});
function thumb() { tg.drawImage(v, 0, 0, 32, 24); const d = tg.getImageData(0, 0, 32, 24).data; const a = new Uint8Array(768); for (let i = 0; i < 768; i++) a[i] = (d[i*4] + d[i*4+1] + d[i*4+2]) / 3; return a; }
function medDiff(a, b) { const x = new Array(a.length); for (let i = 0; i < a.length; i++) x[i] = Math.abs(a[i] - b[i]); x.sort((p, q) => p - q); return x[x.length >> 1]; }
function meanDiff(a, b) { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; }

$('bSession').onclick = async () => {
  if (!running) { await startCam(); if (!running) return; }
  if (sess) { endSession(); return; }
  $('bSession').disabled = true; msg('Vorher-Bild: halt 3 Sekunden still …');
  // 3 Sekunden sammeln, nur Dinge behalten, die in den meisten Bildern an derselben Stelle waren
  const clusters = [];
  const t0 = Date.now(); let n = 0, last = -1;
  while (Date.now() - t0 < 3000) {
    await new Promise(r => setTimeout(r, 120));
    if (frame === last) continue; last = frame; n++;
    for (const d of dets) { if (!isClutter(d.name)) continue; const c = clusters.find(c => iou(c.bbox, d.bbox) > 0.4); if (c) { c.hits++; c.names[d.name] = (c.names[d.name] || 0) + 1; } else clusters.push({bbox: d.bbox, hits: 1, names: {[d.name]: 1}}); }
  }
  const base = clusters.filter(c => c.hits >= Math.max(2, n * 0.4)).map(c => ({bbox: c.bbox, name: Object.entries(c.names).sort((a, b) => b[1] - a[1])[0][0], miss: 0, gone: false}));
  sess = {base, ref: thumb(), got: 0, ready: true};
  $('bSession').disabled = false; $('bSession').textContent = 'Fertig'; $('bSession').classList.add('red');
  msg(''); $('tidyInfo').hidden = false; showTidy();
  if (!base.length) msg('Hier erkenne ich nichts, was weg muss. Tipp auf Dinge im Bild, um sie mir beizubringen.');
};
function showTidy() { if (!sess) return; const left = sess.base.filter(b => !b.gone); $('tidyInfo').innerHTML = `Noch <b>${left.length}</b> Teile: ${left.map(b => esc(b.name) + (homeOf(b.name) ? ' → ' + esc(homeOf(b.name)) : '')).join(', ') || 'alles erledigt'}<br>Schon <b>${sess.got}</b> Punkte`; }
function endSession() {
  const got = sess.got; sess = null;
  $('bSession').textContent = 'Hier aufräumen: Start'; $('bSession').classList.remove('red');
  $('tidyInfo').innerHTML = got ? `Super, <b>${got}</b> Teile weggeräumt!` : 'Diesmal nichts gezählt. Nächstes Mal klappt\'s!';
  msg('');
}
function tick(person) {
  if (sess && sess.base.length) {
    if (medDiff(thumb(), sess.ref) > 28) { msg('Halt die Kamera wieder auf die Stelle vom Vorher-Bild.'); }
    else if (person) { msg('Ich warte, bis du aus dem Bild bist …'); }
    else {
      msg('');
      for (const b of sess.base) {
        if (b.gone) continue;
        // egal wie die Erkennung es gerade nennt: steht an der Stelle noch etwas?
        const there = dets.some(d => iou(d.bbox, b.bbox) > 0.25);
        b.miss = there ? 0 : b.miss + 1;
        if (b.miss >= 15) { // ca. 3 Sekunden lang weg
          b.gone = true; sess.got++;
          const it = S.items[b.name]; if (it && !it.verdict) it.verdict = 1;
          add(b.name + ' weggeräumt', 1, '+1 ' + b.name + ' weg!');
        }
      }
      if (sess.base.every(b => b.gone)) { add('Stelle komplett frei', 3, 'Alles frei! +3 Bonus'); showTidy(); setTimeout(endSession, 1500); return; }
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
  const busy = d > 4 && d < 45; // Bewegung im Bild, aber nicht nur Wackeln der Kamera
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
  const x2 = c.getContext('2d'); x2.drawImage(v, 0, 0, c.width, c.height);
  let ps = []; try { ps = await det.detect(c, 30, 0.25); } catch(e) {}
  x2.fillStyle = '#8a8a8a'; for (const p of ps) if (p.class === 'person') { const [x, y, w, h] = p.bbox; x2.fillRect(x - w*.1, y - h*.06, w*1.2, h*1.12); }
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85));
  const file = new File([blob], 'aufraeumen.jpg', {type: 'image/jpeg'});
  const text = 'Ich räume auf und sammle Bonuspunkte (ich habe ADHS). Schau dir das Foto an: Was liegt zu viel herum, wo gehört es hin, was könnte weg oder zu eBay? Ist Essen zu sehen, und ist es noch gut? Gib mir 3 winzige nächste Schritte und vergib 0 bis 5 Punkte dafür, wie ordentlich es schon aussieht. Bitte kurz, warm und per du.';
  try { if (navigator.canShare && navigator.canShare({files: [file]})) { await navigator.share({files: [file], text}); return; } }
  catch(e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'aufraeumen.jpg'; a.click();
  toast('Foto gespeichert');
};

/* ---------- Installieren + offline ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('install').style.display = 'block'; });
$('install').onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('install').style.display = 'none'; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

save(); render(); setInterval(render, 60000);
}
