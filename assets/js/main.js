/* Dimensione Verde: tutti i contenuti arrivano dai CSV indicati in config.js.
   Qui c'è solo la logica, niente testi da modificare. */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- CSV ---------- */
function parseCSV(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head = [], ...body] = rows.filter((r) => r.some((x) => x.trim()));
  const keys = head.map((h) => h.trim().toLowerCase());
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] || "").trim()])));
}
async function load(name) {
  try {
    const res = await fetch(window.DV_CONFIG.fonti[name], { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    return parseCSV(await res.text());
  } catch (e) {
    console.warn("Impossibile leggere", name, e);
    return [];
  }
}

/* ---------- Date ---------- */
// Anteprima di un altro giorno: aggiungere ?oggi=2027-02-01 all'indirizzo (utile per provare le stagioni)
const oggiParam = new URLSearchParams(location.search).get("oggi");
const today = /^\d{4}-\d{2}-\d{2}$/.test(oggiParam || "") ? new Date(oggiParam + "T10:00:00") : new Date();
function parseDate(s) {
  const [d, m, y] = s.split("/").map(Number);
  return new Date(y || today.getFullYear(), m - 1, d);
}
function inRange(dal, al) {
  if (!dal && !al) return true;
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return t >= (dal ? parseDate(dal) : new Date(0)) && t <= (al ? parseDate(al) : new Date(8.64e15));
}

/* ---------- Parola di stagione nel titolo (corsivo colorato) ---------- */
function accentTitle(word, color) {
  document.documentElement.style.setProperty("--stagione", /^#[0-9a-f]{3,8}$/i.test(color || "") ? color : "#1f6b3f");
  const h1 = $(".season-head h1");
  if (!word || !h1) return;
  const t = h1.textContent, i = t.toLowerCase().indexOf(word.toLowerCase());
  if (i < 0) return;
  const span = document.createElement("span");
  span.className = "accent";
  span.textContent = t.slice(i, i + word.length);
  h1.replaceChildren(t.slice(0, i), span, t.slice(i + word.length));
}

/* ---------- Immagini: versione leggera (-600.jpg) per i telefoni, se esiste ---------- */
function srcsetAttr(src, sizes) {
  if (!/\.jpg$/i.test(src || "")) return "";
  const small = src.replace(/\.jpg$/i, "-600.jpg");
  return ` srcset="${esc(small)} 600w, ${esc(src)} 900w" sizes="${sizes}" onerror="this.removeAttribute('srcset')"`;
}
function setImg(img, src, sizes) {
  img.src = src;
  if (!/\.jpg$/i.test(src)) return;
  img.sizes = sizes;
  img.srcset = `${src.replace(/\.jpg$/i, "-600.jpg")} 600w, ${src} 900w`;
  img.onerror = () => { if (img.srcset) { img.removeAttribute("srcset"); img.src = src; } };
}

/* ---------- Testi del sito ---------- */
let SITO = {};
function applySito(rows) {
  const k = Object.fromEntries(rows.map((r) => [r.chiave, r.valore]));
  // Fuori dalle date della stagione il sito torna da solo all'apertura neutra
  const stagioneAttiva = !!k.stagione_titolo && inRange(k.stagione_dal, k.stagione_al);
  if (!stagioneAttiva) {
    k.stagione_titolo = k.neutro_titolo || "Lo spazio dedicato agli appassionati di piante e fiori";
    k.stagione_testo = k.neutro_testo || "";
    k.stagione_parola = ""; k.stagione_colore = "";
    [1, 2, 3, 4].forEach((n) => (k["stagione_foto_" + n] = k["neutro_foto_" + n] || ""));
  }
  $$("[data-k]").forEach((el) => { if (k[el.dataset.k]) el.textContent = k[el.dataset.k]; });
  const tel = "tel:+39" + (k.telefono || "").replace(/\D/g, "");
  $$('[data-href="tel"]').forEach((a) => (a.href = tel));
  $$('[data-href="mailto"]').forEach((a) => (a.href = "mailto:" + k.email));
  const luogo = encodeURIComponent(k.maps_luogo || "Dimensione Verde Torre Faro Messina");
  $$('[data-href="maps"]').forEach((a) => (a.href = `https://www.google.com/maps/dir/?api=1&destination=${luogo}`));
  $$('[data-href="google-reviews"]').forEach((a) => (a.href = `https://www.google.com/maps/search/?api=1&query=${luogo}`));
  $$('[data-href="facebook-reviews"]').forEach((a) => (a.href = `https://www.facebook.com/${k.facebook || "DimensioneVerde"}/reviews`));
  if (!k.google_voto && !k.facebook_consigliato) $(".reviews").hidden = true;
  accentTitle(k.stagione_parola, k.stagione_colore);
  $(".season-head h1").classList.toggle("long", (k.stagione_titolo || "").length > 28);
  let nFoto = 0;
  [1, 2, 3, 4].forEach((n) => {
    const f = k["stagione_foto_" + n], img = $("#sf" + n);
    if (f) { setImg(img, f, "(max-width: 760px) 50vw, 25vw"); img.alt = `${k.stagione_titolo}: foto dal garden`; nFoto++; } else img.remove();
  });
  if (nFoto) $(".season-photos").style.setProperty("--n", nFoto); else $(".season-photos").remove();
  if (k.instagram) {
    ["#ig-link", "#ft-ig"].forEach((s) => ($(s).href = `https://www.instagram.com/${k.instagram}/`));
    $("#ig-link").textContent = "@" + k.instagram;
  }
  if (k.facebook) $("#ft-fb").href = `https://www.facebook.com/${k.facebook}/`;
  return k;
}

/* ---------- Orari e "aperto ora" ---------- */
const GIORNI = ["domenica", "lunedi", "martedi", "mercoledi", "giovedi", "venerdi", "sabato"];
const NOMI = { lunedi: "Lunedì", martedi: "Martedì", mercoledi: "Mercoledì", giovedi: "Giovedì", venerdi: "Venerdì", sabato: "Sabato", domenica: "Domenica" };
const toMin = (hm) => { const [h, m] = hm.split(/[:.]/).map(Number); return h * 60 + (m || 0); };

function applyOrari(orari) {
  if (!orari.length) return;
  const special = orari.find((r) => (r.dal || r.al) && inRange(r.dal, r.al));
  const cur = special || orari.find((r) => !r.dal && !r.al) || orari[0];
  const order = ["lunedi", "martedi", "mercoledi", "giovedi", "venerdi", "sabato", "domenica"];
  const oggi = GIORNI[today.getDay()];
  $("#periodo").textContent = special ? `${cur.periodo}: dal ${cur.dal} al ${cur.al}` : "";
  $("#orari").innerHTML = order.map((g) => `<tr class="${g === oggi ? "today" : ""}"><td>${NOMI[g]}</td><td>${esc(cur[g] || "chiuso").replace(/\s*\/\s*/g, " · ")}</td></tr>`).join("");

  const val = (cur[oggi] || "").toLowerCase();
  const fasce = val.includes("chiuso") ? [] : val.split("/").map((f) => f.split("-").map((x) => x.trim())).filter((f) => f.length === 2);
  const now = today.getHours() * 60 + today.getMinutes();
  const aperta = fasce.find(([a, b]) => now >= toMin(a) && now < toMin(b));
  const prossima = fasce.find(([a]) => now < toMin(a));
  $("#open-status").textContent = aperta ? `Aperto ora · fino alle ${aperta[1]}` : prossima ? `Chiuso ora · apre alle ${prossima[0]}` : "Chiuso ora";
  $(".dot").classList.toggle("closed", !aperta);
  $("#ft-oggi").textContent = fasce.length ? (cur[oggi] || "").replace(/\s*\/\s*/g, " · ") : "Chiuso";
}

/* ---------- Sezioni a schede ---------- */
const card = (foto, titolo, testo = "", extra = "") => `
  <article class="card">${foto ? `<img src="${esc(foto)}"${srcsetAttr(foto, "(max-width: 760px) 50vw, 25vw")} alt="${esc(titolo)}" loading="lazy" decoding="async">` : ""}
    ${extra}<h3>${esc(titolo)}</h3>${testo ? `<p>${esc(testo)}</p>` : ""}</article>`;

function applyVetrina(rows) {
  const attive = rows.filter((r) => r.nome && inRange(r.dal, r.al));
  $("#vetrina-grid").innerHTML = attive.map((r) => card(r.foto, r.nome, r.nota)).join("");
  $("#vetrina").hidden = !attive.length;
}
function applyComposizioni(rows) {
  const r = rows.find((x) => x.foto);
  if (!r) { $(".comp-photo").hidden = true; return; }
  setImg($("#comp-img"), r.foto, "(max-width: 960px) 100vw, 50vw"); $("#comp-img").alt = r.nome;
  $("#comp-cap").textContent = r.nome;
}
function applyOptional(name, rows, render) {
  const has = rows.some((r) => r.titolo);
  $$(`[data-section="${name}"]`).forEach((el) => (el.hidden = !has));
  if (has) $(`#${name}-grid`).innerHTML = rows.filter((r) => r.titolo).map(render).join("");
}
function applyInstagram(rows) {
  $("#instagram-feed").innerHTML = rows.slice(0, 4).map((p) => `
    <a href="https://www.instagram.com/p/${esc(p.post)}/" target="_blank" rel="noopener" class="insta-item">
      <img src="${esc(p.foto)}"${srcsetAttr(p.foto, "(max-width: 760px) 50vw, 25vw")} alt="Post Instagram del ${esc(p.data)}" loading="lazy" decoding="async"></a>`).join("");
}
function applyAvvisi(rows) {
  const a = rows.find((r) => r.testo && inRange(r.dal, r.al));
  $("#avviso").textContent = a ? a.testo : "";
}

/* ---------- Richiesta composizione ---------- */
const form = $("#order");
form.data.min = today.toISOString().slice(0, 10);
form.addEventListener("input", (e) => {
  const err = $(`[data-err="${e.target.name}"]`); if (err) err.classList.remove("show");
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  let ok = true;
  ["data", "nome"].forEach((n) => {
    const empty = !form[n].value.trim();
    $(`[data-err="${n}"]`).classList.toggle("show", empty);
    if (empty) ok = false;
  });
  if (!ok) return;
  const d = new Date(form.data.value).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
  const msg = `Buongiorno, sono ${form.nome.value.trim()}.\nVorrei ordinare: ${form.tipo.value} per ${form.occasione.value}, da ritirare ${d}.` +
    (form.note.value.trim() ? `\nNote: ${form.note.value.trim()}` : "") + "\nGrazie!";
  const url = SITO.whatsapp
    ? `https://wa.me/${SITO.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`
    : `mailto:${SITO.email}?subject=${encodeURIComponent("Richiesta composizione")}&body=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
});

/* ---------- Mappa: Google viene contattato solo dopo il clic ---------- */
$("#map-load").addEventListener("click", () => {
  const f = document.createElement("iframe");
  f.title = "Mappa Dimensione Verde";
  f.referrerPolicy = "no-referrer-when-downgrade";
  f.src = "https://maps.google.com/maps?q=" + encodeURIComponent(SITO.maps_luogo || "Dimensione Verde Torre Faro Messina") + "&z=14&output=embed";
  $(".map").replaceChildren(f);
});

/* ---------- Menu mobile ---------- */
$(".menu-toggle").addEventListener("click", (e) => {
  const open = $(".main-nav").classList.toggle("open");
  e.currentTarget.setAttribute("aria-expanded", open);
});
$$(".main-nav a").forEach((a) => a.addEventListener("click", () => $(".main-nav").classList.remove("open")));

/* ---------- Avvio ---------- */
(async () => {
  const names = ["sito", "orari", "avvisi", "vetrina", "composizioni", "eventi", "consigli", "instagram"];
  const d = Object.fromEntries(names.map((n, i) => [n, null]));
  (await Promise.all(names.map(load))).forEach((rows, i) => (d[names[i]] = rows));
  SITO = applySito(d.sito);
  applyOrari(d.orari);
  applyAvvisi(d.avvisi);
  applyVetrina(d.vetrina);
  applyComposizioni(d.composizioni);
  applyOptional("eventi", d.eventi, (r) => card(r.foto, r.titolo, r.testo, r.data ? `<p class="when">${esc(r.data)}</p>` : ""));
  applyOptional("consigli", d.consigli, (r) => r.link
    ? `<a href="${esc(r.link)}" target="_blank" rel="noopener" style="text-decoration:none">${card(r.foto, r.titolo, r.testo)}</a>`
    : card(r.foto, r.titolo, r.testo));
  applyInstagram(d.instagram);
})();
