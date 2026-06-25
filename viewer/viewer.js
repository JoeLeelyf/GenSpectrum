/* ===================== GenSpectrum static viewer =====================
 * Self-contained: reads viewer/data.json + viewer/assets/** (baked subset).
 * No network calls to any external host.
 * ==================================================================== */
(function () {
  "use strict";
  var BASE = "viewer/";                 // image paths in data.json are relative to here
  var root = document.getElementById("gs-viewer");
  if (!root) return;

  var DATA = null, MODELS = {}, MODEL_ORDER = [], MAJORS = [];
  var state = { major: null, hash: null };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  fetch(BASE + "data.json")
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(init)
    .catch(function (e) {
      root.innerHTML = '<div class="gs-viewer-error">Could not load viewer data (' +
        esc(e.message) + ').</div>';
    });

  function init(data) {
    DATA = data;
    (data.models || []).forEach(function (m) { MODELS[m.key] = m; MODEL_ORDER.push(m.key); });
    MAJORS = (data.majors || []).filter(function (m) { return m.count > 0; });

    root.innerHTML =
      '<div class="gv-cats" id="gv-cats"></div>' +
      '<div class="gv-strip" id="gv-strip"></div>' +
      '<div class="gv-detail" id="gv-detail"></div>';

    renderCats();
    renderStrip();

    // default: first prompt that has a real reference (nicer), else first prompt
    var pl = filtered();
    var def = pl.filter(function (p) { return p.has_original; })[0] || pl[0];
    if (def) selectPrompt(def.hash);

    ensureLightbox();
  }

  function filtered() {
    if (!state.major) return DATA.prompts;
    return DATA.prompts.filter(function (p) { return p.major === state.major; });
  }

  function repImage(p) {
    return p.images.original || p.images["gpt-image-2"] ||
      p.images[Object.keys(p.images)[0]];
  }

  function renderCats() {
    var el = document.getElementById("gv-cats");
    var html = '<div class="gv-cat' + (state.major === null ? " active" : "") +
      '" data-idx="-1">All<span class="gv-cat-n">' + DATA.prompts.length + "</span></div>";
    MAJORS.forEach(function (m, i) {
      html += '<div class="gv-cat' + (state.major === m.name ? " active" : "") +
        '" data-idx="' + i + '">' + esc(m.name) +
        '<span class="gv-cat-n">' + m.count + "</span></div>";
    });
    el.innerHTML = html;
    el.querySelectorAll(".gv-cat").forEach(function (node) {
      node.addEventListener("click", function () {
        var idx = parseInt(node.dataset.idx, 10);
        state.major = idx < 0 ? null : MAJORS[idx].name;
        renderCats();
        renderStrip();
        var pl = filtered();
        if (pl.length) selectPrompt(pl[0].hash);
      });
    });
  }

  function renderStrip() {
    var el = document.getElementById("gv-strip");
    var pl = filtered();
    el.innerHTML = pl.map(function (p) {
      var tag = p.has_original ? '<span class="gv-thumb-tag">REAL</span>' : "";
      return '<div class="gv-thumb" data-hash="' + esc(p.hash) + '">' + tag +
        '<img loading="lazy" src="' + esc(BASE + repImage(p)) + '" alt=""></div>';
    }).join("");
    el.querySelectorAll(".gv-thumb").forEach(function (node) {
      node.addEventListener("click", function () { selectPrompt(node.dataset.hash); });
    });
    markActiveThumb();
  }

  function markActiveThumb() {
    document.querySelectorAll(".gv-thumb").forEach(function (n) {
      n.classList.toggle("active", n.dataset.hash === state.hash);
    });
  }

  function selectPrompt(hash) {
    state.hash = hash;
    var p = DATA.prompts.find(function (x) { return x.hash === hash; });
    if (!p) return;
    markActiveThumb();
    var active = document.querySelector('.gv-thumb[data-hash="' + cssEsc(hash) + '"]');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest", inline: "nearest" });
    renderDetail(p);
  }

  function cssEsc(s) { return (window.CSS && CSS.escape) ? CSS.escape(s) : s; }

  function renderDetail(p) {
    var el = document.getElementById("gv-detail");
    var src = p.source || "crawl";

    // cell order: real photo first, then models in registry order
    var keys = [];
    if (p.images.original) keys.push("original");
    MODEL_ORDER.forEach(function (k) { if (p.images[k]) keys.push(k); });

    var cells = keys.map(function (k) {
      var isReal = k === "original";
      var label = isReal ? "Real photo" : (MODELS[k] ? MODELS[k].label : k);
      var color = isReal ? "#16a34a" : (MODELS[k] ? MODELS[k].color : "#9aa0b8");
      var noEval = (!isReal && MODELS[k] && MODELS[k].eval === false);
      var tag = isReal
        ? '<span class="gv-real-tag">REAL</span>'
        : (noEval ? '<span class="gv-noeval" title="Kept in corpus, excluded from detection eval">excl.</span>' : "");
      var src2 = esc(BASE + p.images[k]);
      return '<div class="gv-cell' + (isReal ? " is-real" : "") + '">' +
        '<div class="gv-cell-img" data-src="' + src2 + '" data-label="' + esc(label) + '">' +
          '<img loading="lazy" src="' + src2 + '" alt="' + esc(label) + '"></div>' +
        '<div class="gv-cell-lab"><span class="gv-dot" style="background:' + color + '"></span>' +
          esc(label) + tag + "</div></div>";
    }).join("");

    var origNote = (p.original_prompt && p.original_prompt !== p.prompt)
      ? '<div class="gv-cat-label" style="margin-top:0.4rem">Rewritten from a seed prompt.</div>' : "";

    el.innerHTML =
      '<div class="gv-prompt-head">' +
        '<span class="gv-badge src-' + esc(src) + '">' + esc(src) + "</span>" +
        '<span class="gv-cat-label">' + esc(p.major) + " › " + esc(p.sub) + "</span>" +
        (p.has_original ? '<span class="gv-cat-label">· real reference available</span>' : "") +
      "</div>" +
      '<div class="gv-prompt-text">' + esc(p.prompt) + "</div>" + origNote +
      '<div class="gv-grid">' + cells + "</div>";

    el.querySelectorAll(".gv-cell-img").forEach(function (node) {
      node.addEventListener("click", function () {
        openLightbox(node.dataset.src, node.dataset.label);
      });
    });
  }

  /* ---- lightbox ---- */
  var lb;
  function ensureLightbox() {
    lb = document.createElement("div");
    lb.className = "gv-lightbox";
    lb.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(lb);
    lb.addEventListener("click", function () { lb.classList.remove("open"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") lb.classList.remove("open");
    });
  }
  function openLightbox(src, label) {
    lb.querySelector("img").src = src;
    lb.querySelector("figcaption").textContent = label || "";
    lb.classList.add("open");
  }
})();
