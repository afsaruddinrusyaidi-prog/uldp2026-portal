/* ULDP 2026 Portal — encrypted Participant & Co-Lead directory.
   The data ships as ciphertext (assets/data/dir.enc.json); the cohort access
   code decrypts it in-browser via Web Crypto. No plaintext PII is served. */
(function () {
  var HOUSE = {
    visionaries: { name: "Visionaries", color: "#1E2A4A" },
    builders:    { name: "Builders",    color: "#E8931A" },
    purpose:     { name: "Purpose",     color: "#6B2FA0" },
    connectors:  { name: "Connectors",  color: "#0D9488" }
  };

  function esc(s) {
    return (s == null ? "" : String(s)).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function initials(n) {
    var p = (n || "").trim().split(/\s+/);
    return (((p[0] || "")[0] || "") + ((p[1] || "")[0] || "")).toUpperCase();
  }
  function avatar(name, photo, color, lg) {
    var img = photo
      ? '<img src="' + esc(photo) + '" alt="" referrerpolicy="no-referrer" loading="lazy" ' +
        'onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">'
      : "";
    return '<div class="avatar' + (lg ? " lg" : "") + '" style="position:relative;background:' + color + '">' +
           esc(initials(name)) + img + "</div>";
  }

  /* ---------------- PARTICIPANTS ---------------- */
  function renderParticipants(list) {
    var host = document.getElementById("dir");
    if (!host) return;
    var state = { q: "", house: "all" };
    host.innerHTML =
      '<div class="dir-toolbar"><div class="dir-search">' +
        '<input id="q" type="search" placeholder="Search name, university, state, MBTI…" autocomplete="off"></div></div>' +
      '<div class="chips" id="chips">' +
        '<span class="chip active" data-h="all">All Houses</span>' +
        '<span class="chip v" data-h="visionaries">Visionaries</span>' +
        '<span class="chip b" data-h="builders">Builders</span>' +
        '<span class="chip p" data-h="purpose">Purpose</span>' +
        '<span class="chip c" data-h="connectors">Connectors</span>' +
      '</div>' +
      '<p class="dir-count" id="count"></p>' +
      '<div class="grid c3" id="grid"></div>';

    function card(p) {
      var h = HOUSE[p.house] || { name: "Unsorted", color: "#6B7080" };
      var meta = [];
      if (p.mbti) meta.push('<span class="tagpill mbti">' + esc(p.mbti) + '</span>');
      if (p.year) meta.push('<span class="tagpill">' + esc(p.year) + '</span>');
      if (p.state) meta.push('<span class="tagpill">📍 ' + esc(p.state) + '</span>');
      if (p.field) meta.push('<span class="tagpill">' + esc(p.field) + '</span>');
      meta.push('<span class="tagpill house" style="background:' + h.color + '">' + esc(h.name) + '</span>');
      var bio = "";
      if (p.quote) bio += '<div class="q">“' + esc(p.quote) + '”</div>';
      if (p.askme) bio += '<p><b>Ask me about:</b> ' + esc(p.askme) + '</p>';
      if (p.talent) bio += '<p style="margin-top:8px"><b>Hidden talent:</b> ' + esc(p.talent) + '</p>';
      if (p.social) bio += '<div class="soc">🔗 ' + esc(p.social) + '</div>';
      return '<div class="pcard ' + esc(p.house) + '">' +
        '<div class="top">' + avatar(p.name, p.photo, h.color) +
          '<div><div class="nm">' + esc(p.name) + '</div><div class="uni">' + esc(p.uni) + '</div></div></div>' +
        '<div class="meta">' + meta.join("") + '</div>' +
        '<div class="bio">' + bio + '</div></div>';
    }
    function apply() {
      var q = state.q.toLowerCase();
      var out = list.filter(function (p) {
        if (state.house !== "all" && p.house !== state.house) return false;
        if (!q) return true;
        return (p.name + " " + p.fullName + " " + p.uni + " " + p.state + " " + p.mbti + " " + p.field)
          .toLowerCase().indexOf(q) > -1;
      });
      document.getElementById("grid").innerHTML =
        out.length ? out.map(card).join("") : '<div class="empty">No one matches that search.</div>';
      document.getElementById("count").textContent = out.length + " of " + list.length + " participants";
    }
    document.getElementById("q").addEventListener("input", function (e) { state.q = e.target.value; apply(); });
    document.getElementById("chips").addEventListener("click", function (e) {
      var c = e.target.closest(".chip"); if (!c) return;
      state.house = c.dataset.h;
      [].forEach.call(this.querySelectorAll(".chip"), function (x) { x.classList.remove("active"); });
      c.classList.add("active");
      apply();
    });
    apply();
  }

  /* ---------------- CO-LEADS ---------------- */
  function renderColeads(list) {
    var host = document.getElementById("dir");
    if (!host) return;
    var accent = ["#0D9488", "#6B2FA0", "#E8931A", "#E91E8C", "#29ABE2", "#1E2A4A"];
    host.innerHTML =
      '<div class="dir-toolbar"><div class="dir-search">' +
        '<input id="q" type="search" placeholder="Search co-lead, session, cohort…" autocomplete="off"></div></div>' +
      '<p class="dir-count" id="count"></p>' +
      '<div class="grid c3" id="grid"></div>';

    function card(c, i) {
      var col = accent[i % accent.length];
      var sess = (c.sessions || []).map(function (s) { return '<span class="sess">' + esc(s) + '</span>'; }).join("");
      var ach = (c.achievements || []).map(function (a) { return '<li>' + esc(a) + '</li>'; }).join("");
      var tags = (c.tags || []).map(function (t) { return '<span class="tagpill">' + esc(t) + '</span>'; }).join("");
      var html = '<div class="clcard" style="border-top-color:' + col + '">' +
        '<div class="top">' + avatar(c.name, c.photo, col, true) +
          '<div><div class="nm">' + esc(c.name) + '</div>' +
          (c.role ? '<div class="role">' + esc(c.role) + '</div>' : "") +
          '<div class="cohort">ULDP Cohort ' + esc(c.cohort || "—") +
            (c.major ? ' · ' + esc(c.major) : "") + '</div></div></div>';
      if (sess) html += '<div class="sec">Co-leading</div><div class="sess-row">' + sess + '</div>';
      if (ach) html += '<div class="sec">ULDP Background</div><ul class="ach">' + ach + '</ul>';
      else html += '<p class="todo">Background & achievements — coming soon.</p>';
      if (tags) html += '<div class="meta" style="padding:14px 0 0">' + tags + '</div>';
      return html + '</div>';
    }
    function apply() {
      var q = (document.getElementById("q").value || "").toLowerCase();
      var out = list.filter(function (c) {
        return !q || (c.name + " " + (c.role || "") + " " + (c.sessions || []).join(" ") +
          " cohort " + (c.cohort || "")).toLowerCase().indexOf(q) > -1;
      });
      document.getElementById("grid").innerHTML =
        out.length ? out.map(card).join("") : '<div class="empty">No co-leads match that search.</div>';
      document.getElementById("count").textContent = out.length + " of " + list.length + " co-leads";
    }
    document.getElementById("q").addEventListener("input", apply);
    apply();
  }

  /* ---------------- gate + decrypt (Web Crypto) ---------------- */
  var TE = new TextEncoder(), TD = new TextDecoder(), ENC = null;
  function fromB64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function deriveKey(pass, salt, iter, usage) {
    return crypto.subtle.importKey("raw", TE.encode(pass), "PBKDF2", false, ["deriveKey"]).then(function (km) {
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: iter, hash: "SHA-256" },
        km, { name: "AES-GCM", length: 256 }, false, usage);
    });
  }
  function fetchEnc() {
    if (ENC) return Promise.resolve(ENC);
    return fetch("assets/data/dir.enc.json").then(function (r) { return r.json(); }).then(function (j) { ENC = j; return j; });
  }
  function decryptWith(code) {
    return fetchEnc().then(function (o) {
      return deriveKey(code, fromB64(o.salt), o.iter, ["decrypt"]).then(function (key) {
        return crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(o.iv) }, key, fromB64(o.ct));
      });
    }).then(function (pt) { return JSON.parse(TD.decode(pt)); });
  }
  function show(page, data) {
    window.ULDP_DIR = data;
    if (page === "directory") renderParticipants(data.participants || []);
    else if (page === "coleads") renderColeads(data.coleads || []);
  }
  function gate(page) {
    var host = document.getElementById("dir"); if (!host) return;
    host.innerHTML =
      '<div class="gate"><h3 style="margin-bottom:6px">Cohort 16 access</h3>' +
      '<p style="color:var(--grey);font-size:.9rem;margin:0">Enter the access code shared with your cohort to view the directory.</p>' +
      '<input id="code" type="password" placeholder="Access code" autocomplete="off">' +
      '<button class="btn btn-primary" id="go" style="width:100%">Unlock</button>' +
      '<p class="err" id="err"></p></div>';
    var input = document.getElementById("code"), btn = document.getElementById("go"), err = document.getElementById("err");
    function attempt(code) {
      err.textContent = ""; btn.disabled = true; btn.textContent = "Unlocking…";
      decryptWith(code).then(function (data) {
        try { sessionStorage.setItem("uldp_dir_code", code); } catch (e) {}
        show(page, data);
      }).catch(function () {
        btn.disabled = false; btn.textContent = "Unlock";
        err.textContent = "Wrong code — try again."; input.select();
      });
    }
    btn.addEventListener("click", function () { if (input.value) attempt(input.value); });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter" && input.value) attempt(input.value); });
    input.focus();
  }
  function start() {
    var page = document.body.dataset.page;
    if (page !== "directory" && page !== "coleads") return;
    if (!(window.crypto && crypto.subtle)) {
      document.getElementById("dir").innerHTML = '<div class="empty">This directory needs a secure (https) connection to unlock.</div>';
      return;
    }
    var cached = null; try { cached = sessionStorage.getItem("uldp_dir_code"); } catch (e) {}
    if (cached) decryptWith(cached).then(function (d) { show(page, d); }).catch(function () { gate(page); });
    else gate(page);
  }
  document.addEventListener("DOMContentLoaded", start);
})();
