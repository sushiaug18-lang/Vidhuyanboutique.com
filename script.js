/* Store script: menu, cart (saved in the browser), wishlist, shop filters,
   product options and WhatsApp checkout. Product data lives in products.js. */
(function () {
  "use strict";
  var S = window.STORE || { products: {}, key: "store", wa: "", currency: "₹", freeOver: 0, fee: 0 };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var KEY = S.key + "-cart", WKEY = S.key + "-wish";
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var cart = load(KEY, []), wish = load(WKEY, []);
  function money(n) { return S.currency + Math.round(n).toLocaleString("en-IN"); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* Year and menu */
  $$(".yr").forEach(function (e) { e.textContent = new Date().getFullYear(); });
  var mb = $(".menu");
  if (mb) mb.addEventListener("click", function () { var o = document.body.classList.toggle("navopen"); mb.setAttribute("aria-expanded", o); });

  /* Toast */
  var toast = $(".toast"), tt;
  function say(t) { if (!toast) return; toast.textContent = t; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("on"); }, 2200); }

  /* Cart */
  var drawer = $(".drawer"), shade = $(".shade");
  function price(line) { var p = S.products[line.id]; if (!p) return 0; var o = (p.options || [])[line.opt] || { add: 0 }; return p.price + (o.add || 0); }
  function label(line) { var p = S.products[line.id], o = (p.options || [])[line.opt]; return p.name + (o ? " (" + o.label + ")" : ""); }
  function totals() { var n = 0, t = 0; cart.forEach(function (l) { if (S.products[l.id]) { n += l.qty; t += price(l) * l.qty; } }); var fee = (S.freeOver && t >= S.freeOver) || !t ? 0 : S.fee; return { n: n, sub: t, fee: fee, total: t + fee }; }
  function save() { cart = cart.filter(function (l) { return l.qty > 0 && S.products[l.id]; }); store(KEY, cart); draw(); }
  function add(id, opt, qty) { var l = cart.filter(function (x) { return x.id === id && x.opt === opt; })[0]; if (l) l.qty += qty; else cart.push({ id: id, opt: opt, qty: qty }); save(); }
  function draw() {
    var T = totals();
    $$(".cart-count").forEach(function (e) { e.textContent = T.n; e.classList.toggle("has", T.n > 0); });
    var box = $(".cart-items"); if (!box) return;
    box.innerHTML = cart.length ? cart.map(function (l, i) {
      var p = S.products[l.id];
      return '<div class="line"><div class="lthumb ' + p.tone + '"><i class="fa-solid ' + p.icon + '" aria-hidden="true"></i></div><div class="linfo"><b>' + esc(label(l)) + '</b><small>' + money(price(l)) + ' each</small>' +
        '<div class="step"><button type="button" data-dec="' + i + '" aria-label="Decrease quantity of ' + esc(p.name) + '">−</button><span aria-live="polite">' + l.qty + '</span><button type="button" data-inc="' + i + '" aria-label="Increase quantity of ' + esc(p.name) + '">+</button></div></div>' +
        '<div class="lend"><b>' + money(price(l) * l.qty) + '</b><button type="button" class="rm" data-rm="' + i + '" aria-label="Remove ' + esc(p.name) + '"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button></div></div>';
    }).join("") : '<div class="empty"><i class="fa-solid fa-basket-shopping" aria-hidden="true"></i><p>Your cart is empty.</p><a class="btn ghost sm" href="shop.html">Browse the shop</a></div>';
    $(".c-sub").textContent = money(T.sub); $(".c-fee").textContent = T.fee ? money(T.fee) : "Free"; $(".c-total").textContent = money(T.total);
    var fb = $(".freebar");
    if (fb) { if (S.freeOver && T.sub) { var left = S.freeOver - T.sub; fb.hidden = false; $("span", fb).textContent = left > 0 ? "Add " + money(left) + " more for free delivery" : "You get free delivery"; $("i", fb).style.width = Math.min(100, T.sub / S.freeOver * 100) + "%"; } else fb.hidden = true; }
    $(".go-checkout").disabled = !T.n;
  }
  var lastFocus;
  function openCart(o, step) {
    if (!drawer) return;
    if (o) lastFocus = document.activeElement;
    drawer.classList.toggle("open", o); shade.classList.toggle("on", o); drawer.setAttribute("aria-hidden", !o);
    drawer.classList.toggle("checkout", !!step);
    if (o) setTimeout(function () { var f = step ? $("#co-name") : $(".dclose"); if (f) f.focus(); }, 60);
    else if (lastFocus) lastFocus.focus();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button, a"); if (!b) return;
    if (b.hasAttribute("data-add")) {
      e.preventDefault();
      var id = b.getAttribute("data-add"), qi = $("#qty"), opt = b.hasAttribute("data-useopt") ? curOpt : 0;
      add(id, opt, b.hasAttribute("data-useqty") && qi ? Math.max(1, parseInt(qi.value, 10) || 1) : 1);
      say(S.products[id].name + " added to cart");
      b.classList.add("added"); setTimeout(function () { b.classList.remove("added"); }, 900);
      if (b.hasAttribute("data-open")) openCart(true);
    }
    if (b.hasAttribute("data-inc")) { cart[+b.getAttribute("data-inc")].qty++; save(); }
    if (b.hasAttribute("data-dec")) { cart[+b.getAttribute("data-dec")].qty--; save(); }
    if (b.hasAttribute("data-rm")) { cart.splice(+b.getAttribute("data-rm"), 1); save(); }
    if (b.classList.contains("cart-btn")) { e.preventDefault(); openCart(true); }
    if (b.classList.contains("dclose")) openCart(false);
    if (b.classList.contains("go-checkout")) openCart(true, true);
    if (b.classList.contains("back-cart")) openCart(true, false);
    if (b.hasAttribute("data-wish")) {
      var w = b.getAttribute("data-wish"), k = wish.indexOf(w);
      if (k > -1) wish.splice(k, 1); else wish.push(w);
      store(WKEY, wish); drawWish(); say(k > -1 ? "Removed from saved items" : "Saved for later");
    }
  });
  if (shade) shade.addEventListener("click", function () { openCart(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (drawer && drawer.classList.contains("open")) openCart(false); if (document.body.classList.contains("navopen")) { document.body.classList.remove("navopen"); mb.setAttribute("aria-expanded", "false"); } }
    if (e.key === "Tab" && drawer && drawer.classList.contains("open")) {
      var f = $$("button:not([disabled]), input, select, textarea, a[href]", drawer).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  /* Checkout on WhatsApp */
  var co = $(".coform");
  if (co) co.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = null;
    $$("[required]", co).forEach(function (i) { var ok = i.value.trim() !== "" && (i.type !== "tel" || /^[0-9+\s-]{8,}$/.test(i.value)); i.setAttribute("aria-invalid", !ok); if (!ok && !bad) bad = i; });
    if (bad) { bad.focus(); $(".comsg").textContent = "Please fill in the highlighted fields."; return; }
    var T = totals(), lines = cart.map(function (l) { return "- " + l.qty + " x " + label(l) + " = " + money(price(l) * l.qty); });
    var msg = "Hi " + S.brand + ", I would like to order:\n" + lines.join("\n") + "\nSubtotal: " + money(T.sub) + "\nDelivery: " + (T.fee ? money(T.fee) : "Free") + "\nTotal: " + money(T.total) +
      "\n\nName: " + $("#co-name").value + "\nPhone: " + $("#co-phone").value + "\n" + $("#co-mode").value + ": " + ($("#co-addr").value || "-") + ($("#co-note").value ? "\nNote: " + $("#co-note").value : "");
    window.open("https://wa.me/" + S.wa + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
    $(".comsg").textContent = "WhatsApp opened with your order. Send the message to confirm.";
  });
  var mode = $("#co-mode");
  if (mode) mode.addEventListener("change", function () { var p = mode.value === "Pickup"; $("#co-addr").required = !p; $("label[for=co-addr]").textContent = p ? "Pickup time (optional)" : "Delivery address"; });

  /* Wishlist */
  function drawWish() {
    $$("[data-wish]").forEach(function (b) { var on = wish.indexOf(b.getAttribute("data-wish")) > -1; b.setAttribute("aria-pressed", on); var i = $("i", b); if (i) i.className = (on ? "fa-solid" : "fa-regular") + " fa-heart"; });
    $$(".wish-count").forEach(function (e) { e.textContent = wish.length; e.classList.toggle("has", wish.length > 0); });
    if (grid) apply();
  }

  /* Shop page: filter, search, sort */
  var grid = $(".pgrid[data-shop]"), q = $("#search"), sort = $("#sort"), cat = "all";
  function apply() {
    var term = q ? q.value.trim().toLowerCase() : "", shown = 0;
    var cards = $$(".pcard", grid);
    cards.forEach(function (c) {
      var ok = (cat === "all" || (cat === "saved" ? wish.indexOf(c.getAttribute("data-id")) > -1 : c.getAttribute("data-cat") === cat)) && (!term || c.getAttribute("data-name").indexOf(term) > -1);
      c.hidden = !ok; if (ok) shown++;
    });
    var s = sort ? sort.value : "featured";
    cards.sort(function (a, b) { var pa = +a.getAttribute("data-price"), pb = +b.getAttribute("data-price"); return s === "low" ? pa - pb : s === "high" ? pb - pa : +a.getAttribute("data-i") - +b.getAttribute("data-i"); }).forEach(function (c) { grid.appendChild(c); });
    var r = $(".results"); if (r) r.textContent = shown + (shown === 1 ? " product" : " products");
    var none = $(".noresults"); if (none) none.hidden = shown > 0;
  }
  if (grid) {
    var chips = $$("[data-cat-filter]");
    var setCat = function (c) { cat = c; chips.forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-cat-filter") === c); }); apply(); };
    chips.forEach(function (ch) { ch.addEventListener("click", function () { setCat(ch.getAttribute("data-cat-filter")); }); });
    if (q) q.addEventListener("input", apply);
    if (sort) sort.addEventListener("change", apply);
    var clr = $(".clearf"); if (clr) clr.addEventListener("click", function () { if (q) q.value = ""; setCat("all"); });
    var m = /[?&]cat=([^&]+)/.exec(location.search); if (m && $('[data-cat-filter="' + decodeURIComponent(m[1]) + '"]')) setCat(decodeURIComponent(m[1]));
    var sq = /[?&]q=([^&]+)/.exec(location.search); if (sq && q) { q.value = decodeURIComponent(sq[1].replace(/\+/g, " ")); }
    apply();
  }

  /* Product page: gallery, options, quantity, tabs */
  var curOpt = 0, pid = document.body.getAttribute("data-product");
  $$(".thumbs button").forEach(function (t) {
    t.addEventListener("click", function () {
      var main = $(".gmain .art"); main.className = "art " + t.getAttribute("data-tone"); $("i", main).className = "fa-solid " + t.getAttribute("data-icon");
      $$(".thumbs button").forEach(function (x) { x.setAttribute("aria-pressed", x === t); });
    });
  });
  $$(".opts button").forEach(function (o, i) {
    o.addEventListener("click", function () {
      curOpt = i; $$(".opts button").forEach(function (x) { x.setAttribute("aria-pressed", x === o); });
      var p = S.products[pid], v = p.price + (p.options[i].add || 0);
      $$(".pp-price").forEach(function (e) { e.textContent = money(v); });
      var mrp = $(".pp-mrp"); if (mrp && p.mrp) mrp.textContent = money(p.mrp + (p.options[i].add || 0));
      var ol = $(".optlabel b"); if (ol) ol.textContent = p.options[i].label;
    });
  });
  $$("[data-q]").forEach(function (b) { b.addEventListener("click", function () { var i = $("#qty"); i.value = Math.max(1, Math.min(99, (parseInt(i.value, 10) || 1) + +b.getAttribute("data-q"))); }); });
  var buy = $(".buynow");
  if (buy) buy.addEventListener("click", function () { var qi = $("#qty"); add(pid, curOpt, Math.max(1, parseInt(qi.value, 10) || 1)); openCart(true, true); });
  $$("[role=tablist]").forEach(function (tl) {
    var tabs = $$("[role=tab]", tl);
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; }); });
      t.addEventListener("keydown", function (e) { var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (k) { var n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); n.click(); } });
    });
  });
  var sticky = $(".stickybuy"), main = $(".pp-actions");
  if (sticky && main && "IntersectionObserver" in window) new IntersectionObserver(function (es) { sticky.classList.toggle("on", !es[0].isIntersecting && es[0].boundingClientRect.top < 0); }).observe(main);

  /* Contact and newsletter forms (demo until connected) */
  $$("form[data-demo]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      var bad = null, msg = $(".fmsg", f);
      $$("[required]", f).forEach(function (i) { var ok = i.value.trim() !== "" && (i.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value)); i.setAttribute("aria-invalid", !ok); if (!ok && !bad) bad = i; });
      if (bad) { e.preventDefault(); bad.focus(); if (msg) msg.textContent = "Please fill in the highlighted fields."; return; }
      if ((f.action || "").indexOf("your-form-id") > -1 || !f.action) { e.preventDefault(); if (msg) msg.textContent = "Thank you! This demo form sends nothing until you connect it (see README)."; f.reset(); }
    });
  });

  draw(); drawWish();
})();
