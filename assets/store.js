/* Coral Owl Supply Co. — a fictional teaching store.
   Everything here runs in the browser. Nothing is sold, no payment is taken,
   and no personal information is collected or sent to analytics. */
(function () {
  "use strict";
  var CFG = window.STORE_CONFIG || {};
  var P = window.PRODUCTS || [];
  var BRAND = "Coral Owl";
  var qs = new URLSearchParams(location.search);
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var money = function (n) { return "$" + Number(n).toFixed(2); };
  var byId = function (id) { return P.find(function (p) { return p.id === id; }); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ss = {
    get: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {} }
  };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- analytics ---------- */
  var gaId = (CFG.GA_MEASUREMENT_ID || "").trim();
  var gaReady = /^G-[A-Z0-9]{4,}$/.test(gaId) && !/^G-X+$/.test(gaId);
  var clarityId = (CFG.CLARITY_PROJECT_ID || "").trim();
  var debug = qs.get("debug") === "1" ? (store.set("cos_debug", true), true) : (qs.get("debug") === "0" ? (store.set("cos_debug", false), false) : store.get("cos_debug", false));
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  var consent = store.get("cos_consent", null); // "granted" | "denied" | null
  var loaded = false;

  function loadTags() {
    if (loaded || consent !== "granted") return;
    loaded = true;
    gtag("consent", "update", { analytics_storage: "granted" });
    if (gaReady) {
      var s = document.createElement("script");
      s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId);
      document.head.appendChild(s);
      gtag("js", new Date());
      gtag("config", gaId, debug ? { debug_mode: true } : {});
    }
    if (/^[a-z0-9]{6,}$/i.test(clarityId)) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", clarityId);
    }
  }

  var logBox;
  function logEvent(name, params, sent) {
    var entry = { t: new Date().toLocaleTimeString(), name: name, params: params || {}, sent: sent };
    var hist = store.get("cos_log", []); hist.unshift(entry); store.set("cos_log", hist.slice(0, 40));
    if (logBox) renderLog();
  }
  function track(name, params) {
    var sent = consent === "granted" && gaReady;
    if (consent === "granted") gtag("event", name, params || {});
    logEvent(name, params, sent);
  }
  function itemFor(p, extra) {
    var o = { item_id: p.id, item_name: p.name, item_brand: BRAND, item_category: p.category, price: p.price, quantity: 1 };
    for (var k in (extra || {})) o[k] = extra[k];
    return o;
  }

  /* ---------- cart ---------- */
  function cart() { return store.get("cos_cart", []); }
  function saveCart(c) { store.set("cos_cart", c); updateBadge(); }
  function cartItems() { return cart().map(function (l) { var p = byId(l.id); return p ? itemFor(p, { quantity: l.qty }) : null; }).filter(Boolean); }
  function subtotal() { return cart().reduce(function (s, l) { var p = byId(l.id); return s + (p ? p.price * l.qty : 0); }, 0); }
  function addToCart(id, qty) {
    var c = cart(), l = c.find(function (x) { return x.id === id; });
    if (l) l.qty += qty; else c.push({ id: id, qty: qty });
    saveCart(c);
    var p = byId(id);
    track("add_to_cart", { currency: CFG.CURRENCY, value: p.price * qty, items: [itemFor(p, { quantity: qty })] });
  }
  function updateBadge() {
    var n = cart().reduce(function (s, l) { return s + l.qty; }, 0), b = $("#cart-count");
    if (b) { b.textContent = n; b.hidden = n === 0; }
  }

  /* ---------- page chrome ---------- */
  function chrome() {
    var page = document.body.dataset.page;
    var nav = [["index.html", "Home", "home"], ["shop.html", "Shop", "shop"], ["privacy.html", "Privacy", "privacy"]];
    var header = document.createElement("header");
    header.innerHTML =
      '<div class="demo-bar">A fictional store for a web analytics class. Nothing is for sale, and no payment is ever taken.</div>' +
      '<div class="topbar wrap"><a class="logo" href="index.html"><span class="mark" aria-hidden="true">◉</span> Coral Owl <span>Supply Co.</span></a>' +
      '<nav aria-label="Main">' + nav.map(function (n) { return '<a href="' + n[0] + '"' + (page === n[2] ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("") +
      '<a class="cart-link" href="cart.html">Cart <span id="cart-count" class="badge" hidden>0</span></a></nav></div>';
    document.body.prepend(header);
    var footer = document.createElement("footer");
    footer.innerHTML = '<div class="wrap foot"><p>Coral Owl Supply Co. is fictional, made for teaching web analytics. Products, prices and orders are not real.</p>' +
      '<p><a href="privacy.html">Privacy notice</a> · <button type="button" class="linkish" id="privacy-choices">Privacy choices</button> · <button type="button" class="linkish" id="toggle-log">' + (debug ? "Hide" : "Show") + ' analytics events</button></p></div>';
    document.body.appendChild(footer);
    $("#privacy-choices").addEventListener("click", showConsent);
    $("#toggle-log").addEventListener("click", function () { debug = !debug; store.set("cos_debug", debug); location.reload(); });
    if (consent === null) showConsent();
    if (debug) buildLog();
    updateBadge();
  }
  function showConsent() {
    if ($("#consent")) return;
    var d = document.createElement("div");
    d.id = "consent"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Privacy choices");
    d.innerHTML = '<p><b>This class store uses analytics.</b> If you accept, Google Analytics and Microsoft Clarity record how you use the site (pages, clicks, scrolling and fake orders) so your class can study the data. No personal information is collected, and text you type is not sent. <a href="privacy.html">Read the privacy notice</a>.</p>' +
      '<div class="btns"><button type="button" class="btn" id="c-yes">Accept analytics</button><button type="button" class="btn ghost" id="c-no">Decline</button></div>';
    document.body.appendChild(d);
    $("#c-yes").addEventListener("click", function () { setConsent("granted"); });
    $("#c-no").addEventListener("click", function () { setConsent("denied"); });
  }
  function setConsent(v) {
    var had = consent === "granted";
    consent = v; store.set("cos_consent", v);
    var d = $("#consent"); if (d) d.remove();
    if (v === "granted") loadTags();
    else if (had) location.reload(); // stop tags that were already loaded
    logEvent("consent_" + v, {}, false);
  }
  function buildLog() {
    logBox = document.createElement("aside");
    logBox.id = "event-log"; logBox.setAttribute("aria-label", "Analytics event log");
    if (store.get("cos_log_min", false)) logBox.classList.add("min");
    document.body.classList.add("has-log");
    document.body.appendChild(logBox); renderLog();
  }
  function renderLog() {
    var hist = store.get("cos_log", []);
    var status = !gaReady ? "No GA4 ID set: events are logged here only." : consent === "granted" ? "Sending to GA4 " + gaId + (debug ? " (DebugView on)" : "") : "Analytics not accepted: nothing is sent.";
    logBox.innerHTML = '<div class="log-head"><b>Analytics events</b><span><button type="button" class="linkish" id="log-clear">Clear</button> · <button type="button" class="linkish" id="log-min">' + (logBox.classList.contains("min") ? "Expand" : "Minimize") + '</button></span></div><p class="log-status">' + esc(status) + "</p>" +
      (hist.length ? "<ol>" + hist.map(function (e) {
        var p = Object.keys(e.params).filter(function (k) { return k !== "items"; }).map(function (k) { return k + ": " + esc(typeof e.params[k] === "object" ? JSON.stringify(e.params[k]) : e.params[k]); }).join(", ");
        var items = e.params.items ? " · " + e.params.items.length + " item(s)" : "";
        return '<li><span class="ev">' + esc(e.name) + '</span> <span class="tm">' + e.t + (e.sent ? " · sent" : "") + "</span><br><span class=\"pm\">" + (p || "no parameters") + items + "</span></li>";
      }).join("") + "</ol>" : '<p class="log-status">No events yet. Click around.</p>');
    $("#log-clear").addEventListener("click", function () { store.set("cos_log", []); renderLog(); });
    $("#log-min").addEventListener("click", function () { var m = !logBox.classList.contains("min"); logBox.classList.toggle("min", m); store.set("cos_log_min", m); renderLog(); });
  }

  /* ---------- shared pieces ---------- */
  function card(p, listId, listName, index) {
    return '<li class="card"><a href="product.html?id=' + p.id + '" data-id="' + p.id + '" data-list="' + esc(listId) + '" data-list-name="' + esc(listName) + '" data-index="' + index + '" class="select-item">' +
      productArt(p, 200) + "<h3>" + esc(p.name) + '</h3><p class="cat">' + esc(p.category) + '</p><p class="price">' + money(p.price) + "</p></a></li>";
  }
  function listView(el, items, listId, listName) {
    el.innerHTML = items.length ? items.map(function (p, i) { return card(p, listId, listName, i); }).join("") : '<li class="empty">No products match. Try another search.</li>';
    if (items.length) track("view_item_list", { item_list_id: listId, item_list_name: listName, items: items.map(function (p, i) { return itemFor(p, { index: i, item_list_id: listId, item_list_name: listName }); }) });
    el.querySelectorAll(".select-item").forEach(function (a) {
      a.addEventListener("click", function () {
        var p = byId(a.dataset.id);
        track("select_item", { item_list_id: a.dataset.list, item_list_name: a.dataset.listName, items: [itemFor(p, { index: +a.dataset.index, item_list_id: a.dataset.list, item_list_name: a.dataset.listName })] });
        ss.set("cos_from_list", JSON.stringify({ id: a.dataset.list, name: a.dataset.listName }));
      });
    });
  }
  function totals(shipTier, coupon) {
    var sub = subtotal(), disc = coupon && CFG.COUPONS[coupon] ? Math.round(sub * CFG.COUPONS[coupon] * 100) / 100 : 0;
    var ship = shipTier === "Express" ? 12 : (sub - disc >= CFG.FREE_SHIPPING_OVER ? 0 : 5);
    var tax = Math.round((sub - disc) * CFG.TAX_RATE * 100) / 100;
    return { sub: sub, disc: disc, ship: ship, tax: tax, total: Math.round((sub - disc + ship + tax) * 100) / 100 };
  }

  /* ---------- pages ---------- */
  var pages = {
    home: function () {
      listView($("#featured"), [P[0], P[5], P[2], P[6]], "home_featured", "Home: featured");
      $("#newsletter").addEventListener("submit", function (e) {
        e.preventDefault();
        track("generate_lead", { currency: CFG.CURRENCY, value: 0, lead_source: "newsletter_form" });
        e.target.innerHTML = '<p class="ok">Thanks! You’re on the (pretend) list. Nothing was saved or sent.</p>';
      });
    },
    shop: function () {
      var cat = qs.get("cat") || "All", q = (qs.get("q") || "").trim();
      var cats = ["All"].concat(P.map(function (p) { return p.category; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
      $("#filters").innerHTML = cats.map(function (c) { return '<a class="chip" href="shop.html' + (c === "All" ? "" : "?cat=" + encodeURIComponent(c)) + '"' + (c === cat && !q ? ' aria-current="true"' : "") + ">" + c + "</a>"; }).join("");
      $("#q").value = q;
      var items = P.filter(function (p) { return (cat === "All" || p.category === cat) && (!q || (p.name + " " + p.category + " " + p.blurb).toLowerCase().indexOf(q.toLowerCase()) >= 0); });
      $("#shop-title").textContent = q ? "Search results for “" + q + "”" : (cat === "All" ? "All products" : cat);
      if (q) track("search", { search_term: q });
      var id = q ? "search_results" : "category_" + cat.toLowerCase(), name = q ? "Search results" : "Category: " + cat;
      listView($("#grid"), items, id, name);
    },
    product: function () {
      var p = byId(qs.get("id")) || P[0], from = JSON.parse(ss.get("cos_from_list") || "null");
      document.title = p.name + " · Coral Owl Supply Co.";
      $("#product").innerHTML = '<div class="art">' + productArt(p, 360) + '</div><div class="info"><p class="cat">' + esc(p.category) + "</p><h1>" + esc(p.name) + '</h1><p class="price big">' + money(p.price) + "</p><p>" + esc(p.blurb) + "</p>" +
        '<form id="add" class="add"><label>Quantity <select id="qty">' + [1, 2, 3, 4, 5].map(function (n) { return "<option>" + n + "</option>"; }).join("") + '</select></label><button class="btn" type="submit">Add to cart</button></form><p id="added" class="ok" hidden></p></div>';
      var extra = from ? { item_list_id: from.id, item_list_name: from.name } : {};
      track("view_item", { currency: CFG.CURRENCY, value: p.price, items: [itemFor(p, extra)] });
      $("#add").addEventListener("submit", function (e) {
        e.preventDefault(); var qty = +$("#qty").value; addToCart(p.id, qty);
        var a = $("#added"); a.hidden = false; a.innerHTML = "Added " + qty + " to your cart. <a href=\"cart.html\">View cart</a>";
      });
    },
    cart: function () {
      function draw() {
        var c = cart(), box = $("#cart-lines");
        if (!c.length) { box.innerHTML = '<p class="empty">Your cart is empty. <a href="shop.html">Go shopping</a>.</p>'; $("#cart-sum").innerHTML = ""; return; }
        box.innerHTML = '<div class="tscroll"><table class="lines"><thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Total</th><th><span class="sr">Remove</span></th></tr></thead><tbody>' +
          c.map(function (l) { var p = byId(l.id); return '<tr><td class="it">' + productArt(p, 56) + esc(p.name) + "</td><td>" + money(p.price) + '</td><td><select data-id="' + p.id + '" class="qty" aria-label="Quantity of ' + esc(p.name) + '">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return "<option" + (n === l.qty ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></td><td>" + money(p.price * l.qty) + '</td><td><button type="button" class="linkish rm" data-id="' + p.id + '">Remove</button></td></tr>'; }).join("") + "</tbody></table></div>";
        var t = totals("Standard");
        $("#cart-sum").innerHTML = "<p>Subtotal <b>" + money(t.sub) + "</b></p><p class=\"note\">Shipping is free over " + money(CFG.FREE_SHIPPING_OVER) + '. Tax is added at checkout.</p><a class="btn" id="go-checkout" href="checkout.html">Check out</a>';
        box.querySelectorAll(".qty").forEach(function (s) {
          s.addEventListener("change", function () {
            var c2 = cart(), l = c2.find(function (x) { return x.id === s.dataset.id; }), p = byId(s.dataset.id), diff = +s.value - l.qty;
            l.qty = +s.value; saveCart(c2);
            if (diff > 0) track("add_to_cart", { currency: CFG.CURRENCY, value: p.price * diff, items: [itemFor(p, { quantity: diff })] });
            if (diff < 0) track("remove_from_cart", { currency: CFG.CURRENCY, value: p.price * -diff, items: [itemFor(p, { quantity: -diff })] });
            draw();
          });
        });
        box.querySelectorAll(".rm").forEach(function (b) {
          b.addEventListener("click", function () {
            var c2 = cart(), l = c2.find(function (x) { return x.id === b.dataset.id; }), p = byId(b.dataset.id);
            saveCart(c2.filter(function (x) { return x !== l; }));
            track("remove_from_cart", { currency: CFG.CURRENCY, value: p.price * l.qty, items: [itemFor(p, { quantity: l.qty })] });
            draw();
          });
        });
        $("#go-checkout").addEventListener("click", function () { track("begin_checkout", { currency: CFG.CURRENCY, value: subtotal(), items: cartItems() }); });
      }
      if (cart().length) track("view_cart", { currency: CFG.CURRENCY, value: subtotal(), items: cartItems() });
      draw();
    },
    checkout: function () {
      if (!cart().length) { $("#checkout").innerHTML = '<p class="empty">Your cart is empty. <a href="shop.html">Go shopping</a>.</p>'; return; }
      var f = $("#co-form"), step = 1;
      function summary() {
        var t = totals(f.ship.value, f.coupon.value.trim().toUpperCase());
        $("#co-sum").innerHTML = cart().map(function (l) { var p = byId(l.id); return "<p>" + l.qty + " × " + esc(p.name) + "<span>" + money(p.price * l.qty) + "</span></p>"; }).join("") +
          "<hr><p>Subtotal<span>" + money(t.sub) + "</span></p>" + (t.disc ? "<p>Coupon<span>−" + money(t.disc) + "</span></p>" : "") + "<p>Shipping<span>" + (t.ship ? money(t.ship) : "Free") + "</span></p><p>Tax<span>" + money(t.tax) + '</span></p><p class="tot">Total<span>' + money(t.total) + "</span></p>";
        return t;
      }
      function show(n) { step = n; f.querySelectorAll("fieldset").forEach(function (fs) { fs.hidden = +fs.dataset.step !== n; }); }
      f.addEventListener("change", summary); f.coupon.addEventListener("input", summary);
      $("#to-pay").addEventListener("click", function () {
        track("add_shipping_info", { currency: CFG.CURRENCY, value: subtotal(), shipping_tier: f.ship.value, items: cartItems() });
        show(2);
      });
      $("#back-ship").addEventListener("click", function () { show(1); });
      f.addEventListener("submit", function (e) {
        e.preventDefault(); if (step !== 2) return;
        var coupon = f.coupon.value.trim().toUpperCase(), t = summary();
        track("add_payment_info", { currency: CFG.CURRENCY, value: Math.round((t.sub - t.disc) * 100) / 100, payment_type: f.pay.value, items: cartItems() });
        var tid = "CO-" + Date.now().toString(36).toUpperCase();
        var params = { transaction_id: tid, currency: CFG.CURRENCY, value: Math.round((t.sub - t.disc) * 100) / 100, tax: t.tax, shipping: t.ship, items: cartItems() };
        if (CFG.COUPONS[coupon]) params.coupon = coupon;
        track("purchase", params);
        ss.set("cos_order", JSON.stringify({ id: tid, total: t.total, lines: cart(), coupon: params.coupon || "" }));
        saveCart([]);
        setTimeout(function () { location.href = "thankyou.html"; }, consent === "granted" && gaReady ? 600 : 0);
      });
      summary(); show(1);
    },
    thankyou: function () {
      var o = JSON.parse(ss.get("cos_order") || "null");
      $("#order").innerHTML = o ? "<p>Order <b>" + esc(o.id) + "</b> is “placed.” Total: <b>" + money(o.total) + "</b>" + (o.coupon ? " (coupon " + esc(o.coupon) + ")" : "") + ".</p><p>Nothing was charged and nothing will ship. In GA4, look for a <code>purchase</code> event with this transaction ID.</p>" : "<p>No recent order found. <a href=\"shop.html\">Go shopping</a>.</p>";
    },
    privacy: function () {}
  };

  document.addEventListener("DOMContentLoaded", function () {
    chrome();
    if (consent === "granted") loadTags();
    var fn = pages[document.body.dataset.page]; if (fn) fn();
  });
})();
