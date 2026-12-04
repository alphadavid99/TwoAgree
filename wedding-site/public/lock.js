/* The lock for the Planner and the wish list (Dec 2026).
   The Planner's data lives under vault/{key}. The key is a long random code made on the first
   phone that sets up the Planner and kept on each phone that has been unlocked. The database
   only knows its SHA-256 (lock/main) and checks it on every read and write: see firestore.rules.
   Nothing secret is in this file or anywhere in the site's code. */
(function(){
"use strict";
var ABC = "abcdefghjkmnpqrstuvwxyz23456789", STORE = "wed-key", CHAIN = 4000;
var OLD = ["picks", "items", "tasks", "costs", "guests", "timeline", "plan"];

function lsGet(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v){ try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

/* 20 random characters from 31 (about 99 bits), shown in groups of five */
function make(){
  var b = new Uint8Array(20), s = ""; crypto.getRandomValues(b);
  for (var i = 0; i < 20; i++) s += ABC[b[i] % ABC.length];
  return tidy(s);
}
/* accept a key typed with spaces, capitals or without dashes */
function tidy(s){
  var c = String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return c.length === 20 ? c.match(/.{5}/g).join("-") : "";
}
async function sha(s){
  var b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.prototype.map.call(new Uint8Array(b), function(x){ return (x < 16 ? "0" : "") + x.toString(16); }).join("");
}
/* a key arriving in an unlock link (#k=...) is kept on this phone and taken out of the address */
function fromLink(){
  var m = /(?:^#|&)k=([a-z0-9-]+)/i.exec(location.hash || "");
  if (!m) return "";
  var k = tidy(m[1]);
  history.replaceState(null, "", location.pathname + location.search);
  return k;
}
function key(){ return lsGet(STORE) || ""; }
function link(k){ return location.origin + "/plan#k=" + (k || key()); }

/* a database that reads and writes inside vault/{key}, used exactly like the real one */
function scoped(fdb, k){
  var root = fdb.doc("vault/" + k);
  return {
    raw: fdb,
    collection: function(c){ return root.collection(c); },
    doc: function(p){ var i = p.indexOf("/"); return root.collection(p.slice(0, i)).doc(p.slice(i + 1)); },
    batch: function(){ return fdb.batch(); }
  };
}

/* ---------- the proof for public documents (invitations, photos) ----------
   Each stores n and nx = h^n(seed), seed = sha(key|path). A change reveals h^(n-1)(seed). */
async function chainAt(k, path, n){
  var v = await sha(k + "|" + path);
  for (var i = 0; i < n; i++) v = await sha(v);
  return v;
}
/* Write a public document, keeping its other fields (an invitation keeps its reply). */
function publish(fdb, path, fields){
  var k = key(), ref = fdb.doc(path);
  return fdb.runTransaction(async function(tx){
    var snap = await tx.get(ref), cur = snap.exists ? snap.data() || {} : null;
    var n = cur && typeof cur.nx === "string" && typeof cur.n === "number" ? cur.n - 1 : CHAIN;
    if (n < 1) throw new Error("This document has been changed too many times.");
    var data = Object.assign({}, cur || {}, fields, { n: n, nx: await chainAt(k, path, n) });
    Object.keys(data).forEach(function(f){ if (data[f] === null) delete data[f]; });   // null takes a field out
    tx.set(ref, data);
    return data;
  });
}

/* ---------- moving day: the Planner's data before the lock goes into the vault ---------- */
async function move(fdb, k){
  var moved = 0;
  for (var c = 0; c < OLD.length; c++){
    var col = OLD[c], old;
    try { old = await fdb.collection(col).get({ source: "server" }); } catch (e) { return moved; }   // closed: nothing left to move
    if (old.empty) continue;
    var have = await fdb.collection("vault/" + k + "/" + col).get(), there = {};
    have.docs.forEach(function(d){ there[d.id] = 1; });
    var docs = old.docs;
    for (var i = 0; i < docs.length; i += 200){
      var b = fdb.batch();
      docs.slice(i, i + 200).forEach(function(d){
        if (!there[d.id]) b.set(fdb.doc("vault/" + k + "/" + col + "/" + d.id), d.data());
        b.delete(d.ref);
      });
      await b.commit(); moved += Math.min(200, docs.length - i);
    }
  }
  // the invite's photos come under the Planner's proof
  try {
    var ph = await fdb.collection("photos").get({ source: "server" });
    for (var j = 0; j < ph.docs.length; j++){
      var x = ph.docs[j].data() || {};
      if (typeof x.nx !== "string" && x.data) await publish(fdb, "photos/" + ph.docs[j].id, { data: x.data, at: new Date().toISOString() });
    }
  } catch (e) { console.warn(e); }
  return moved;
}

/* ---------- the gate ---------- */
var CSS = ".lk{position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:20px;background-color:var(--hero,#3B1A08);color:var(--hero-ink,#fff);overflow:auto}" +
  ".lk-p{width:100%;max-width:400px;display:flex;flex-direction:column;gap:14px;padding:26px 22px;border-radius:20px;background:var(--surface,#fff);color:var(--ink,#222);box-shadow:var(--shadow,0 10px 30px rgba(0,0,0,.2));animation:lkin 220ms cubic-bezier(.2,.8,.2,1)}" +
  "@keyframes lkin{from{opacity:0;transform:translateY(4px) scale(.97)}}" +
  ".lk-n{margin:0;font-family:var(--font-display,Georgia,serif);font-style:italic;font-weight:600;font-size:2rem;line-height:1;color:var(--tile,#3B1A08)}" +
  ".lk-p h2{margin:0;font-size:1.15rem;font-weight:700}.lk-p p{margin:0;line-height:1.5}.lk-s{font-size:14px;color:var(--muted,#666)}" +
  ".lk-p input{height:52px;width:100%;border:1.5px solid var(--line,#ddd);border-radius:12px;background:var(--bg,#fff);color:inherit;padding:0 14px;font-size:17px;letter-spacing:.08em;text-align:center}" +
  ".lk-p input:focus{outline:none;border-color:var(--tile,#3B1A08)}" +
  ".lk-k{font-family:ui-monospace,Menlo,monospace;font-size:17px;letter-spacing:.06em;text-align:center;padding:12px;border-radius:12px;background:var(--bg,#f4f4f4);user-select:all;word-break:break-all}" +
  ".lk-w{color:#B3261E;font-size:14px}.lk-row{display:flex;gap:10px}.lk-row .btn{flex:1}";

function el(tag, attrs){
  var e = document.createElement(tag), k;
  for (k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else if (k === "on") e.addEventListener("click", attrs[k]); else e.setAttribute(k, attrs[k]); }
  for (var i = 2; i < arguments.length; i++) if (arguments[i]) e.append(arguments[i]);
  return e;
}
var box = null;
function screen(){
  if (!document.getElementById("lk-css")) document.head.append(el("style", { id: "lk-css", text: CSS }));
  if (!box){ box = el("div", { class: "lk", role: "dialog", "aria-modal": "true" }); document.body.append(box); }
  box.textContent = ""; box.hidden = false;
  var p = el("div", { class: "lk-p" }, el("p", { class: "lk-n", text: "David & Marilou" }));
  box.append(p);
  return p;
}
function close(){ if (box) box.hidden = true; }

/* share the unlock link for the other phone */
async function share(k){
  var url = link(k), text = "Unlock the wedding Planner on your phone · Déverrouiller l'organisation du mariage";
  try { if (navigator.share){ await navigator.share({ title: "David & Marilou", text: text, url: url }); return "shared"; } } catch (e) { if (e && e.name === "AbortError") return ""; }
  try { await navigator.clipboard.writeText(url); return "copied"; } catch (e) {}
  prompt("Copy this link · Copiez ce lien", url);
  return "";
}

function askKey(h, msg){
  return new Promise(function(done){
    var p = screen(), input = el("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: "xxxxx-xxxxx-xxxxx-xxxxx", "aria-label": "Key" });
    var warn = el("p", { class: "lk-w", hidden: "" }), go = el("button", { type: "submit", class: "btn primary big", text: "Open · Ouvrir" });
    var f = el("form", { autocomplete: "off" }, input, warn, go);
    f.style.cssText = "display:flex;flex-direction:column;gap:12px";
    p.append(el("h2", { text: "This phone isn't unlocked yet · Ce téléphone n'est pas encore déverrouillé" }),
      el("p", { class: "lk-s", text: "Open the unlock link from David or Marilou on this phone, or type the key. · Ouvrez sur ce téléphone le lien envoyé par David ou Marilou, ou tapez la clé." }), f);
    if (msg){ warn.textContent = msg; warn.hidden = false; }
    f.onsubmit = async function(ev){
      ev.preventDefault();
      var k = tidy(input.value);
      if (k && await sha(k) === h){ lsSet(STORE, k); done(k); return; }
      warn.textContent = "That key doesn't match. · Cette clé ne correspond pas."; warn.hidden = false; input.select();
    };
    setTimeout(function(){ input.focus(); }, 50);
  });
}

function setUp(fdb){
  return new Promise(function(done){
    var p = screen(), warn = el("p", { class: "lk-w", hidden: "" });
    var go = el("button", { type: "button", class: "btn primary big", text: "Lock it, on this phone · Verrouiller, sur ce téléphone" });
    p.append(el("h2", { text: "Lock the Planner · Verrouiller l'organisation" }),
      el("p", { text: "Only phones you unlock will open the Planner and the wish list. This phone gets a key now, and you send an unlock link to the other phone." }),
      el("p", { class: "lk-s", text: "Seuls les téléphones déverrouillés ouvriront l'organisation et la liste d'envies. Ce téléphone reçoit une clé maintenant, puis vous envoyez un lien à l'autre téléphone." }),
      warn, go);
    go.onclick = async function(){
      go.disabled = true; go.textContent = "Locking… · Verrouillage…";
      var k = make();
      try {
        await fdb.doc("lock/main").set({ h: await sha(k), at: new Date().toISOString() });
      } catch (e) {
        // someone set it up a moment ago: unlock instead
        var s = await fdb.doc("lock/main").get().catch(function(){ return null; });
        if (s && s.exists){ done(await askKey(s.data().h)); return; }
        warn.textContent = "Couldn't lock it. Check the connection and try again. · Échec. Vérifiez la connexion et réessayez.";
        warn.hidden = false; go.disabled = false; go.textContent = "Try again · Réessayer"; return;
      }
      lsSet(STORE, k);
      go.textContent = "Moving the Planner in… · Transfert…";
      try { await move(fdb, k); } catch (e) { console.warn(e); }
      p.textContent = "";
      var msg = el("p", { class: "lk-s", hidden: "" });
      p.append(el("p", { class: "lk-n", text: "Locked · Verrouillé" }),
        el("p", { text: "Send the unlock link to the other phone. Anyone with the link can open the Planner, so send it only to each other." }),
        el("p", { class: "lk-s", text: "Envoyez le lien à l'autre téléphone. Toute personne qui l'a peut ouvrir l'organisation : ne l'envoyez qu'entre vous." }),
        el("div", { class: "lk-row" },
          el("button", { type: "button", class: "btn", text: "Send link · Envoyer", on: async function(){ var r = await share(k); if (r === "copied"){ msg.textContent = "Link copied · Lien copié"; msg.hidden = false; } } }),
          el("button", { type: "button", class: "btn primary", text: "Done · Terminé", on: function(){ done(k); } })),
        msg,
        el("p", { class: "lk-s", text: "The key, in case you need to type it · La clé, à taper si besoin :" }),
        el("p", { class: "lk-k", text: k }));
    };
  });
}

/* Resolve with a vault-scoped database once this phone is unlocked. */
async function open(fdb){
  var linked = fromLink();
  if (linked) lsSet(STORE, linked);
  var k = key(), s = null;
  try { s = await fdb.doc("lock/main").get({ source: "server" }); }
  catch (e) { try { s = await fdb.doc("lock/main").get(); } catch (e2) { s = null; } }
  if (!s){
    // offline: trust the key this phone already has (the cache holds its data)
    if (k) return scoped(fdb, k);
    screen().append(el("p", { text: "No connection. Try again when you're online. · Pas de connexion. Réessayez une fois en ligne." }));
    return new Promise(function(){});
  }
  if (!s.exists) k = await setUp(fdb);
  else {
    var h = s.data().h;
    if (!k || await sha(k) !== h){
      if (k) lsSet(STORE, null);
      k = await askKey(h, k ? "The key on this phone no longer matches. · La clé de ce téléphone ne correspond plus." : "");
    }
  }
  close();
  return scoped(fdb, k);
}

window.WedLock = { open: open, key: key, link: link, share: share, publish: publish, sha: sha, tidy: tidy };
})();
