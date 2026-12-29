(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AgentForge = root.AgentForge || {};
    root.AgentForge.Generator = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeJson(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026');
  }

  function baseCss(p) {
    const cardShadow = p.dark ? '0 10px 30px rgba(0,0,0,0.35)' : '0 8px 24px rgba(15,23,42,0.06)';
    const badgeText = p.dark ? '#e0e7ff' : p.accentHover;
    return `
    :root {
      --bg: ${p.bg};
      --surface: ${p.surface};
      --surface-alt: ${p.surfaceAlt};
      --text: ${p.text};
      --muted: ${p.muted};
      --accent: ${p.accent};
      --accent-hover: ${p.accentHover};
      --accent-soft: ${p.accentSoft};
      --badge-text: ${badgeText};
      --btn-text: ${p.btnText};
      --border: ${p.border};
      --danger: ${p.dark ? '#fda4af' : '#b91c1c'};
      --danger-soft: ${p.dark ? '#451215' : '#fee2e2'};
      --ok: ${p.dark ? '#6ee7b7' : '#047857'};
      --ok-soft: ${p.dark ? '#063326' : '#d1fae5'};
      --radius: 14px;
      --shadow: ${cardShadow};
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
    }
    a { color: var(--accent); }
    :focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; border-radius: 6px; }
    .container { width: 100%; max-width: 1120px; margin: 0 auto; padding: 0 20px; }
    header.topbar {
      position: sticky; top: 0; z-index: 20;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      display: flex; align-items: center; justify-content: space-between;
      gap: 16px; min-height: 64px; flex-wrap: wrap; padding-top: 8px; padding-bottom: 8px;
    }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 1.08rem; color: var(--text); text-decoration: none; }
    .brand-mark {
      width: 34px; height: 34px; border-radius: 10px;
      background: var(--accent); color: var(--btn-text);
      display: inline-flex; align-items: center; justify-content: center; font-weight: 900;
    }
    nav.nav-links { display: flex; gap: 14px; flex-wrap: wrap; align-items: center; }
    nav.nav-links a {
      color: var(--text); text-decoration: none; font-size: 0.92rem; font-weight: 600;
      padding: 6px 10px; border-radius: 8px;
    }
    nav.nav-links a:hover { background: var(--accent-soft); color: var(--badge-text); }
    .hero {
      padding: 48px 0 36px;
      border-bottom: 1px solid var(--border);
      background: linear-gradient(180deg, var(--surface-alt) 0%, var(--bg) 100%);
    }
    .hero-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 28px; align-items: center; }
    .eyebrow {
      display: inline-block; padding: 4px 12px; border-radius: 999px;
      background: var(--accent-soft); color: var(--badge-text);
      font-size: 0.78rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;
    }
    .hero h1 { font-size: clamp(1.9rem, 3.6vw, 2.85rem); line-height: 1.15; margin: 12px 0; }
    .hero p { color: var(--muted); font-size: 1.03rem; margin: 0 0 20px; max-width: 58ch; }
    .hero-art {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow);
      text-align: center;
    }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      border: 1px solid transparent; border-radius: 10px;
      padding: 10px 18px; font-weight: 700; font-size: 0.93rem;
      cursor: pointer; text-decoration: none; font-family: inherit;
      transition: transform 0.12s ease, background 0.15s ease;
    }
    @media (max-width: 768px) { .btn, input, select, textarea, nav a { min-height: 44px; } nav a { display: inline-flex; align-items: center; } }
    .btn:active { transform: translateY(1px); }
    .btn-primary { background: var(--accent); color: var(--btn-text); }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-outline { background: var(--surface); color: var(--text); border-color: var(--border); }
    .btn-outline:hover { background: var(--accent-soft); border-color: var(--accent); }
    .btn-danger { background: var(--danger-soft); color: var(--danger); border-color: transparent; }
    .btn-sm { padding: 6px 12px; font-size: 0.84rem; border-radius: 8px; }
    .btn-row { display: flex; gap: 10px; flex-wrap: wrap; }
    section.block { padding: 34px 0; }
    section.block h2 { font-size: 1.45rem; margin: 0 0 6px; }
    .section-sub { color: var(--muted); margin: 0 0 20px; font-size: 0.95rem; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
    .card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 18px; box-shadow: var(--shadow);
    }
    .kpi { padding: 16px 18px; }
    .kpi-label { font-size: 0.82rem; color: var(--muted); font-weight: 600; }
    .kpi-val { font-size: 1.55rem; font-weight: 800; margin-top: 4px; color: var(--text); }
    .pill-bar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 16px; }
    .pill {
      padding: 6px 14px; border-radius: 999px; font-size: 0.84rem; font-weight: 600;
      border: 1px solid var(--border); background: var(--surface); color: var(--text); cursor: pointer;
    }
    .pill.active { background: var(--accent); color: var(--btn-text); border-color: var(--accent); }
    .badge {
      display: inline-block; padding: 2px 9px; border-radius: 999px;
      font-size: 0.74rem; font-weight: 700;
      background: var(--accent-soft); color: var(--badge-text);
    }
    .badge-ok { background: var(--ok-soft); color: var(--ok); }
    .badge-danger { background: var(--danger-soft); color: var(--danger); }
    .field { margin-bottom: 12px; }
    .field label { display: block; font-size: 0.86rem; font-weight: 700; margin-bottom: 5px; color: var(--text); }
    .field input, .field select, .field textarea {
      width: 100%; padding: 10px 12px; font-size: 0.94rem; font-family: inherit;
      background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 10px;
    }
    .field input:focus, .field select:focus, .field textarea:focus { border-color: var(--accent); }
    .field-error { color: var(--danger); font-size: 0.82rem; font-weight: 600; margin-top: 4px; }
    .notice {
      padding: 12px 14px; border-radius: 10px; font-size: 0.9rem; font-weight: 600;
      background: var(--ok-soft); color: var(--ok); margin-top: 12px;
    }
    .notice.err { background: var(--danger-soft); color: var(--danger); }
    .item-meta { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 10px; }
    .price { font-weight: 800; font-size: 1.05rem; color: var(--text); }
    .muted { color: var(--muted); font-size: 0.9rem; }
    .list-row {
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      padding: 12px 0; border-bottom: 1px solid var(--border); flex-wrap: wrap;
    }
    .list-row:last-child { border-bottom: none; }
    .search-input {
      padding: 9px 12px; border-radius: 10px; border: 1px solid var(--border);
      background: var(--surface); color: var(--text); font-size: 0.92rem; min-width: 210px;
    }
    .slot-grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .slot-btn {
      padding: 7px 12px; border-radius: 8px; border: 1px solid var(--border);
      background: var(--surface); color: var(--text); cursor: pointer; font-weight: 600; font-size: 0.84rem;
    }
    .slot-btn.active { background: var(--accent); color: var(--btn-text); border-color: var(--accent); }
    .bar-track { height: 10px; border-radius: 999px; background: var(--surface-alt); overflow: hidden; margin-top: 6px; }
    .bar-fill { height: 100%; border-radius: 999px; background: var(--accent); }
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(2,6,23,0.68);
      display: none; align-items: center; justify-content: center; padding: 20px; z-index: 50;
    }
    .modal-backdrop.open { display: flex; }
    .modal-card {
      background: var(--surface); color: var(--text); border: 1px solid var(--border);
      border-radius: 16px; max-width: 560px; width: 100%; padding: 24px; box-shadow: 0 24px 60px rgba(0,0,0,0.45);
    }
    .empty-state { text-align: center; padding: 24px 12px; color: var(--muted); font-size: 0.92rem; }
    footer.site-footer {
      border-top: 1px solid var(--border); padding: 26px 0; margin-top: 28px;
      color: var(--muted); font-size: 0.86rem; text-align: center; background: var(--surface);
    }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
    @media (max-width: 860px) {
      .hero-grid, .grid-2, .grid-3, .grid-4 { grid-template-columns: 1fr; }
      .hero { padding: 30px 0 24px; }
    }
    @media (max-width: 540px) {
      .grid-4 { grid-template-columns: 1fr 1fr; }
      .topbar-inner { gap: 10px; }
    }
    `;
  }

  function wrapDocument(title, palette, bodyHtml, jsBody) {
    const safeJs = String(jsBody || '').replace(/<\/script>/gi, '<\\/script>');
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none';">
  <title>${esc(title)}</title>
  <style>${baseCss(palette)}
  </style>
</head>
<body>
${bodyHtml}
<script>
(function () {
  'use strict';
  function escapeHtml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function loadState(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }
  function saveState(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (err) {}
  }
  function csvCell(val) {
    var s = String(val == null ? '' : val);
    if (/^[=+\\-@]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
${safeJs}
})();
</script>
</body>
</html>`;
  }

  // ---------- 1. BAKERY APP ----------
  function buildBakery(plan) {
    const brand = plan.brandName || 'Golden Crust Bakery';
    const items = [
      { id: 'b1', name: 'Artisan Sourdough Loaf', cat: 'Breads', price: 240, desc: '36-hour naturally leavened country loaf with blistered crust.', tag: 'Bestseller' },
      { id: 'b2', name: 'Butter Croissant Box (4)', cat: 'Pastries', price: 320, desc: 'Flaky French-style laminated pastry baked at 6:00 AM.', tag: 'Fresh' },
      { id: 'b3', name: 'Belgian Chocolate Cake', cat: 'Cakes', price: 780, desc: 'Rich 70% dark ganache layer cake (500g celebration size).', tag: 'Popular' },
      { id: 'b4', name: 'Cardamom Brioche Buns', cat: 'Pastries', price: 190, desc: 'Soft glazed brioche knots kissed with freshly ground cardamom.', tag: 'Local Fav' },
      { id: 'b5', name: 'Honey Oat Multigrain', cat: 'Breads', price: 210, desc: 'Hearty wholegrain loaf sweetened with raw wildflower honey.', tag: 'Healthy' },
      { id: 'b6', name: 'Strawberry Shortcake', cat: 'Cakes', price: 690, desc: 'Vanilla sponge layered with whipped cream and seasonal berries.', tag: 'Seasonal' }
    ];
    const body = `
<header class="topbar">
  <div class="container topbar-inner">
    <a class="brand" href="#top"><span class="brand-mark" aria-hidden="true">${esc(brand.charAt(0).toUpperCase())}</span><span>${esc(brand)}</span></a>
    <nav class="nav-links" aria-label="Primary">
      <a href="#menu">Menu</a>
      <a href="#order">Order Cart</a>
      <a href="#reviews">Reviews</a>
    </nav>
  </div>
</header>
<main id="top">
  <section class="hero">
    <div class="container hero-grid">
      <div>
        <span class="eyebrow">Freshly Baked Daily</span>
        <h1>${esc(brand)}</h1>
        <p>Handcrafted sourdough breads, flaky morning pastries, and custom celebration cakes. Browse the menu, add items to your cart, and place your pickup or delivery order right here.</p>
        <div class="btn-row">
          <a class="btn btn-primary" href="#menu">Explore Menu</a>
          <a class="btn btn-outline" href="#order">View Cart (<span id="hero-cart-count">0</span>)</a>
        </div>
      </div>
      <div class="hero-art">
        <svg viewBox="0 0 280 180" width="100%" height="160" role="img" aria-label="Illustration of a freshly baked artisan bread loaf">
          <rect x="20" y="20" width="240" height="140" rx="18" fill="${plan.palette.accentSoft}" />
          <ellipse cx="140" cy="118" rx="84" ry="34" fill="${plan.palette.accent}" />
          <path d="M72 108 Q140 42 208 108 Z" fill="#d97706" />
          <path d="M105 90 Q118 76 130 92" stroke="#fff7ed" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M138 86 Q152 72 164 89" stroke="#fff7ed" stroke-width="4" fill="none" stroke-linecap="round"/>
          <circle cx="96" cy="52" r="5" fill="${plan.palette.accent}" opacity="0.5"/>
          <circle cx="192" cy="48" r="7" fill="${plan.palette.accent}" opacity="0.35"/>
        </svg>
        <div class="muted" style="margin-top:6px;">Open Tue–Sun · 7:00 AM to 8:30 PM</div>
      </div>
    </div>
  </section>

  <section class="block" id="menu">
    <div class="container">
      <h2>Daily Bake Menu</h2>
      <p class="section-sub">Filter by category or search items, then add straight to your order basket.</p>
      <div class="pill-bar">
        <button type="button" class="pill active" data-cat="All">All</button>
        <button type="button" class="pill" data-cat="Breads">Breads</button>
        <button type="button" class="pill" data-cat="Pastries">Pastries</button>
        <button type="button" class="pill" data-cat="Cakes">Cakes</button>
        <label for="menu-search" class="sr-only">Search bakery menu</label>
        <input id="menu-search" class="search-input" type="search" placeholder="Search breads, cakes...">
      </div>
      <div id="menu-grid" class="grid-3"></div>
    </div>
  </section>

  <section class="block" id="order">
    <div class="container grid-2">
      <div class="card">
        <h2>Your Order Cart</h2>
        <p class="section-sub">Adjust quantities or remove items anytime.</p>
        <div id="cart-items"></div>
        <div class="list-row" style="font-weight:800;font-size:1.05rem;">
          <span>Total Payable</span>
          <span id="cart-total">&#8377;0</span>
        </div>
      </div>
      <div class="card">
        <h2>Checkout Details</h2>
        <p class="section-sub">Place a pickup or local delivery order.</p>
        <form id="order-form" novalidate>
          <div class="field">
            <label for="cust-name">Full Name</label>
            <input id="cust-name" type="text" required placeholder="e.g., Priya Nair">
          </div>
          <div class="field">
            <label for="cust-phone">Phone Number</label>
            <input id="cust-phone" type="tel" required placeholder="10-digit mobile number">
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="order-mode">Order Type</label>
              <select id="order-mode">
                <option value="Pickup">Store Pickup</option>
                <option value="Delivery">Home Delivery (+&#8377;40)</option>
              </select>
            </div>
            <div class="field">
              <label for="pickup-date">Preferred Date</label>
              <input id="pickup-date" type="date" required>
            </div>
          </div>
          <div class="field">
            <label for="order-note">Gift or Cake Message (optional)</label>
            <input id="order-note" type="text" placeholder="Happy Birthday...">
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Place Order</button>
          <div id="order-feedback" role="status" aria-live="polite"></div>
        </form>
        <div id="recent-orders" style="margin-top:16px;"></div>
      </div>
    </div>
  </section>

  <section class="block" id="reviews">
    <div class="container">
      <h2>Customer Love</h2>
      <div class="grid-3">
        <div class="card"><p>&#8220;Best sourdough crust in town — still warm at 8 AM.&#8221;</p><div class="muted">&#9733;&#9733;&#9733;&#9733;&#9733; — Meera S.</div></div>
        <div class="card"><p>&#8220;Ordered our anniversary chocolate cake online in two minutes.&#8221;</p><div class="muted">&#9733;&#9733;&#9733;&#9733;&#9733; — Karthik R.</div></div>
        <div class="card"><p>&#8220;Flaky croissants every Sunday. Online checkout is effortless.&#8221;</p><div class="muted">&#9733;&#9733;&#9733;&#9733;&#9733; — Divya P.</div></div>
      </div>
    </div>
  </section>
</main>
<footer class="site-footer">
  <div class="container">&copy; 2026 ${esc(brand)} &middot; Generated &amp; Verified by AgentForge</div>
</footer>`;

    const js = `
  var MENU = ${safeJson(items)};
  var state = loadState('af_bakery_v1', { cart: [{ id: 'b1', qty: 1 }], orders: [] });
  var activeCat = 'All';
  var searchQuery = '';

  function formatInr(n) { return '\u20B9' + Math.round(n); }
  function findItem(id) { return MENU.find(function (m) { return m.id === id; }); }
  function cartSubtotal() {
    return state.cart.reduce(function (sum, entry) {
      var item = findItem(entry.id);
      return sum + (item ? item.price * entry.qty : 0);
    }, 0);
  }
  function renderMenu() {
    var grid = document.getElementById('menu-grid');
    var list = MENU.filter(function (item) {
      var catOk = activeCat === 'All' || item.cat === activeCat;
      var qOk = !searchQuery || (item.name + ' ' + item.desc + ' ' + item.cat).toLowerCase().indexOf(searchQuery) !== -1;
      return catOk && qOk;
    });
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state">No baked goods match your search.</div>';
      return;
    }
    grid.innerHTML = list.map(function (item) {
      return '<article class="card">' +
        '<span class="badge">' + escapeHtml(item.tag) + '</span>' +
        '<h3 style="margin:8px 0 4px;font-size:1.05rem;">' + escapeHtml(item.name) + '</h3>' +
        '<p class="muted" style="margin:0;">' + escapeHtml(item.desc) + '</p>' +
        '<div class="item-meta">' +
          '<span class="price">' + formatInr(item.price) + '</span>' +
          '<button type="button" class="btn btn-primary btn-sm" data-add="' + escapeHtml(item.id) + '">+ Add</button>' +
        '</div>' +
      '</article>';
    }).join('');
  }
  function renderCart() {
    var box = document.getElementById('cart-items');
    var mode = document.getElementById('order-mode').value;
    var count = state.cart.reduce(function (s, e) { return s + e.qty; }, 0);
    document.getElementById('hero-cart-count').textContent = String(count);
    if (!state.cart.length) {
      box.innerHTML = '<div class="empty-state">Your basket is empty. Add items from the menu above.</div>';
    } else {
      box.innerHTML = state.cart.map(function (entry) {
        var item = findItem(entry.id);
        if (!item) return '';
        return '<div class="list-row">' +
          '<div><strong>' + escapeHtml(item.name) + '</strong><div class="muted">' + formatInr(item.price) + ' each</div></div>' +
          '<div class="btn-row" style="align-items:center;">' +
            '<button type="button" class="btn btn-outline btn-sm" aria-label="Decrease quantity of ' + escapeHtml(item.name) + '" data-dec="' + escapeHtml(item.id) + '">&minus;</button>' +
            '<span><strong>' + entry.qty + '</strong></span>' +
            '<button type="button" class="btn btn-outline btn-sm" aria-label="Increase quantity of ' + escapeHtml(item.name) + '" data-inc="' + escapeHtml(item.id) + '">+</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-rem="' + escapeHtml(item.id) + '">Remove</button>' +
          '</div>' +
        '</div>';
      }).join('');
    }
    var sub = cartSubtotal();
    var fee = (mode === 'Delivery' && state.cart.length) ? 40 : 0;
    document.getElementById('cart-total').textContent = formatInr(sub + fee);
  }
  function renderOrders() {
    var box = document.getElementById('recent-orders');
    if (!state.orders.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<div class="muted" style="font-weight:700;margin-bottom:6px;">Recent Orders</div>' +
      state.orders.slice(0, 3).map(function (o) {
        return '<div class="list-row"><span><strong>#' + escapeHtml(o.id) + '</strong> ' + escapeHtml(o.name) + ' (' + escapeHtml(o.mode) + ')</span><span class="badge badge-ok">' + formatInr(o.total) + '</span></div>';
      }).join('');
  }
  document.addEventListener('click', function (e) {
    var catBtn = e.target.closest('[data-cat]');
    if (catBtn) {
      activeCat = catBtn.getAttribute('data-cat');
      document.querySelectorAll('[data-cat]').forEach(function (b) { b.classList.toggle('active', b === catBtn); });
      renderMenu();
      return;
    }
    var addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      var id = addBtn.getAttribute('data-add');
      var ex = state.cart.find(function (c) { return c.id === id; });
      if (ex) ex.qty += 1; else state.cart.push({ id: id, qty: 1 });
      saveState('af_bakery_v1', state); renderCart();
      return;
    }
    var inc = e.target.closest('[data-inc]');
    if (inc) {
      var e1 = state.cart.find(function (c) { return c.id === inc.getAttribute('data-inc'); });
      if (e1) e1.qty += 1;
      saveState('af_bakery_v1', state); renderCart();
      return;
    }
    var dec = e.target.closest('[data-dec]');
    if (dec) {
      var id2 = dec.getAttribute('data-dec');
      var e2 = state.cart.find(function (c) { return c.id === id2; });
      if (e2) { e2.qty -= 1; if (e2.qty <= 0) state.cart = state.cart.filter(function (c) { return c.id !== id2; }); }
      saveState('af_bakery_v1', state); renderCart();
      return;
    }
    var rem = e.target.closest('[data-rem]');
    if (rem) {
      var rid = rem.getAttribute('data-rem');
      state.cart = state.cart.filter(function (c) { return c.id !== rid; });
      saveState('af_bakery_v1', state); renderCart();
    }
  });
  document.getElementById('menu-search').addEventListener('input', function (e) {
    searchQuery = e.target.value.trim().toLowerCase();
    renderMenu();
  });
  document.getElementById('order-mode').addEventListener('change', renderCart);
  document.getElementById('order-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var fb = document.getElementById('order-feedback');
    var name = document.getElementById('cust-name').value.trim();
    var phone = document.getElementById('cust-phone').value.replace(/[^0-9]/g, '');
    var mode = document.getElementById('order-mode').value;
    var date = document.getElementById('pickup-date').value;
    if (!state.cart.length) {
      fb.className = 'notice err'; fb.textContent = 'Please add at least one item to your cart.'; return;
    }
    if (name.length < 2) {
      fb.className = 'notice err'; fb.textContent = 'Please enter your full name.'; return;
    }
    if (phone.length < 10) {
      fb.className = 'notice err'; fb.textContent = 'Please enter a valid 10-digit phone number.'; return;
    }
    if (!date) {
      fb.className = 'notice err'; fb.textContent = 'Please choose a pickup or delivery date.'; return;
    }
    var total = cartSubtotal() + (mode === 'Delivery' ? 40 : 0);
    var orderId = 'BK' + String(1000 + state.orders.length + 1);
    state.orders.unshift({ id: orderId, name: name, mode: mode, date: date, total: total });
    state.cart = [];
    saveState('af_bakery_v1', state);
    e.target.reset();
    document.getElementById('pickup-date').value = new Date().toISOString().slice(0, 10);
    fb.className = 'notice';
    fb.textContent = 'Order #' + orderId + ' confirmed for ' + name + ' (' + formatInr(total) + '). Thank you!';
    renderCart(); renderOrders();
  });
  document.getElementById('pickup-date').value = new Date().toISOString().slice(0, 10);
  renderMenu(); renderCart(); renderOrders();
`;
    return wrapDocument(brand + ' — Menu & Online Ordering', plan.palette, body, js);
  }

  // ---------- 2. CLINIC BOOKING APP ----------
  function buildClinic(plan) {
    const brand = plan.brandName || 'CarePulse Clinic';
    const doctors = [
      { id: 'd1', name: 'Dr. Ananya Rao', spec: 'General Medicine', exp: '12 yrs', fee: 500, room: 'Room 102' },
      { id: 'd2', name: 'Dr. Vikram Seth', spec: 'Cardiology', exp: '15 yrs', fee: 850, room: 'Room 204' },
      { id: 'd3', name: 'Dr. Lakshmi Iyer', spec: 'Pediatrics', exp: '9 yrs', fee: 600, room: 'Room 108' },
      { id: 'd4', name: 'Dr. Rohan Kapoor', spec: 'Dental Care', exp: '8 yrs', fee: 550, room: 'Room 301' }
    ];
    const body = `
<header class="topbar">
  <div class="container topbar-inner">
    <a class="brand" href="#top"><span class="brand-mark" aria-hidden="true">+</span><span>${esc(brand)}</span></a>
    <nav class="nav-links" aria-label="Primary">
      <a href="#doctors">Doctors</a>
      <a href="#book">Book Slot</a>
      <a href="#appointments">Appointments</a>
    </nav>
  </div>
</header>
<main id="top">
  <section class="hero">
    <div class="container hero-grid">
      <div>
        <span class="eyebrow">Same-Day Appointments</span>
        <h1>${esc(brand)}</h1>
        <p>Choose a specialist, select an available time slot, and confirm your visit in under a minute. Manage or cancel upcoming appointments anytime.</p>
        <div class="btn-row">
          <a class="btn btn-primary" href="#book">Book Appointment</a>
          <a class="btn btn-outline" href="#appointments">My Visits (<span id="visit-count">0</span>)</a>
        </div>
      </div>
      <div class="grid-2">
        <div class="card kpi"><div class="kpi-label">Specialists</div><div class="kpi-val">4</div></div>
        <div class="card kpi"><div class="kpi-label">Avg Wait</div><div class="kpi-val">12m</div></div>
        <div class="card kpi"><div class="kpi-label">Open Hours</div><div class="kpi-val">9–8</div></div>
        <div class="card kpi"><div class="kpi-label">Active Visits</div><div class="kpi-val" id="kpi-visits">0</div></div>
      </div>
    </div>
  </section>

  <section class="block" id="doctors">
    <div class="container">
      <h2>Our Medical Team</h2>
      <p class="section-sub">Filter by department and click to pre-select a doctor for booking.</p>
      <div class="pill-bar">
        <button type="button" class="pill active" data-spec="All">All</button>
        <button type="button" class="pill" data-spec="General Medicine">General</button>
        <button type="button" class="pill" data-spec="Cardiology">Cardiology</button>
        <button type="button" class="pill" data-spec="Pediatrics">Pediatrics</button>
        <button type="button" class="pill" data-spec="Dental Care">Dental</button>
      </div>
      <div id="doctor-grid" class="grid-4"></div>
    </div>
  </section>

  <section class="block" id="book">
    <div class="container grid-2">
      <div class="card">
        <h2>Schedule a Consultation</h2>
        <form id="booking-form" novalidate>
          <div class="field">
            <label for="doc-select">Select Doctor</label>
            <select id="doc-select">${doctors.map((d) => `<option value="${esc(d.id)}">${esc(d.name)} — ${esc(d.spec)} (&#8377;${d.fee})</option>`).join('')}</select>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="apt-date">Appointment Date</label>
              <input id="apt-date" type="date" required>
            </div>
            <div class="field">
              <label for="patient-age">Patient Age</label>
              <input id="patient-age" type="number" min="1" max="115" placeholder="e.g., 32">
            </div>
          </div>
          <div class="field">
            <label id="slot-label">Choose Time Slot</label>
            <div id="slot-picker" class="slot-grid" role="group" aria-labelledby="slot-label"></div>
          </div>
          <div class="field">
            <label for="patient-name">Patient Full Name</label>
            <input id="patient-name" type="text" required placeholder="e.g., Arvind Krishnan">
          </div>
          <div class="field">
            <label for="patient-phone">Contact Phone</label>
            <input id="patient-phone" type="tel" required placeholder="10-digit mobile number">
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Confirm Booking</button>
          <div id="book-feedback" role="status" aria-live="polite"></div>
        </form>
      </div>

      <div class="card" id="appointments">
        <h2>Upcoming Appointments</h2>
        <div class="field">
          <label for="apt-search" class="sr-only">Filter appointments</label>
          <input id="apt-search" type="search" placeholder="Search by patient or doctor...">
        </div>
        <div id="apt-list"></div>
      </div>
    </div>
  </section>
</main>
<footer class="site-footer">
  <div class="container">&copy; 2026 ${esc(brand)} &middot; Emergency: 108 &middot; Generated &amp; Verified by AgentForge</div>
</footer>`;

    const js = `
  var DOCTORS = ${safeJson(doctors)};
  var SLOTS = ['09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'];
  var selectedSlot = SLOTS[1];
  var activeSpec = 'All';
  var aptFilter = '';
  var appointments = loadState('af_clinic_v1', [
    { id: 'APT-101', docId: 'd1', patient: 'Kavya Nair', phone: '9876543210', date: new Date().toISOString().slice(0, 10), slot: '10:30 AM', status: 'Confirmed' }
  ]);
  function getDoc(id) { return DOCTORS.find(function (d) { return d.id === id; }); }
  function renderDoctors() {
    var list = DOCTORS.filter(function (d) { return activeSpec === 'All' || d.spec === activeSpec; });
    document.getElementById('doctor-grid').innerHTML = list.map(function (d) {
      return '<article class="card">' +
        '<span class="badge">' + escapeHtml(d.spec) + '</span>' +
        '<h3 style="margin:8px 0 4px;font-size:1rem;">' + escapeHtml(d.name) + '</h3>' +
        '<div class="muted">' + escapeHtml(d.exp) + ' exp &middot; ' + escapeHtml(d.room) + '</div>' +
        '<div class="item-meta"><span class="price">\u20B9' + d.fee + '</span>' +
        '<button type="button" class="btn btn-outline btn-sm" data-pick-doc="' + escapeHtml(d.id) + '">Select</button></div>' +
      '</article>';
    }).join('');
  }
  function renderSlots() {
    var date = document.getElementById('apt-date').value;
    var docId = document.getElementById('doc-select').value;
    document.getElementById('slot-picker').innerHTML = SLOTS.map(function (s) {
      var taken = appointments.some(function (a) { return a.docId === docId && a.date === date && a.slot === s && a.status !== 'Cancelled'; });
      return '<button type="button" class="slot-btn' + (selectedSlot === s && !taken ? ' active' : '') + '" data-slot="' + escapeHtml(s) + '"' + (taken ? ' disabled' : '') + '>' + escapeHtml(s) + (taken ? ' (Booked)' : '') + '</button>';
    }).join('');
  }
  function renderAppointments() {
    var activeCount = appointments.filter(function (a) { return a.status !== 'Cancelled'; }).length;
    document.getElementById('visit-count').textContent = String(activeCount);
    document.getElementById('kpi-visits').textContent = String(activeCount);
    var box = document.getElementById('apt-list');
    var list = appointments.filter(function (a) {
      var doc = getDoc(a.docId);
      var text = (a.patient + ' ' + (doc ? doc.name : '') + ' ' + a.status).toLowerCase();
      return !aptFilter || text.indexOf(aptFilter) !== -1;
    });
    if (!list.length) {
      box.innerHTML = '<div class="empty-state">No appointments found.</div>';
      return;
    }
    box.innerHTML = list.map(function (a) {
      var doc = getDoc(a.docId);
      var badgeCls = a.status === 'Cancelled' ? 'badge badge-danger' : 'badge badge-ok';
      return '<div class="list-row">' +
        '<div><strong>' + escapeHtml(a.patient) + '</strong> <span class="' + badgeCls + '">' + escapeHtml(a.status) + '</span>' +
        '<div class="muted">' + escapeHtml(doc ? doc.name : 'Doctor') + ' &middot; ' + escapeHtml(a.date) + ' at ' + escapeHtml(a.slot) + '</div></div>' +
        '<div class="btn-row">' +
          (a.status === 'Confirmed' ? '<button type="button" class="btn btn-outline btn-sm" data-cancel="' + escapeHtml(a.id) + '">Cancel</button>' : '') +
          '<button type="button" class="btn btn-danger btn-sm" data-del-apt="' + escapeHtml(a.id) + '">Delete</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }
  document.addEventListener('click', function (e) {
    var sb = e.target.closest('[data-spec]');
    if (sb) {
      activeSpec = sb.getAttribute('data-spec');
      document.querySelectorAll('[data-spec]').forEach(function (b) { b.classList.toggle('active', b === sb); });
      renderDoctors(); return;
    }
    var pd = e.target.closest('[data-pick-doc]');
    if (pd) {
      document.getElementById('doc-select').value = pd.getAttribute('data-pick-doc');
      renderSlots();
      document.getElementById('book').scrollIntoView({ behavior: 'smooth' });
      return;
    }
    var sl = e.target.closest('[data-slot]');
    if (sl && !sl.disabled) { selectedSlot = sl.getAttribute('data-slot'); renderSlots(); return; }
    var cb = e.target.closest('[data-cancel]');
    if (cb) {
      var item = appointments.find(function (a) { return a.id === cb.getAttribute('data-cancel'); });
      if (item) item.status = 'Cancelled';
      saveState('af_clinic_v1', appointments); renderAppointments(); renderSlots(); return;
    }
    var db = e.target.closest('[data-del-apt]');
    if (db) {
      var did = db.getAttribute('data-del-apt');
      appointments = appointments.filter(function (a) { return a.id !== did; });
      saveState('af_clinic_v1', appointments); renderAppointments(); renderSlots();
    }
  });
  document.getElementById('doc-select').addEventListener('change', renderSlots);
  document.getElementById('apt-date').addEventListener('change', renderSlots);
  document.getElementById('apt-search').addEventListener('input', function (e) {
    aptFilter = e.target.value.trim().toLowerCase(); renderAppointments();
  });
  document.getElementById('booking-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var fb = document.getElementById('book-feedback');
    var docId = document.getElementById('doc-select').value;
    var date = document.getElementById('apt-date').value;
    var patient = document.getElementById('patient-name').value.trim();
    var phone = document.getElementById('patient-phone').value.replace(/[^0-9]/g, '');
    if (patient.length < 2) { fb.className = 'notice err'; fb.textContent = 'Enter patient full name.'; return; }
    if (phone.length < 10) { fb.className = 'notice err'; fb.textContent = 'Enter a valid 10-digit phone number.'; return; }
    if (!date) { fb.className = 'notice err'; fb.textContent = 'Choose an appointment date.'; return; }
    var conflict = appointments.some(function (a) { return a.docId === docId && a.date === date && a.slot === selectedSlot && a.status !== 'Cancelled'; });
    if (conflict) { fb.className = 'notice err'; fb.textContent = 'That slot is already booked. Pick another time.'; return; }
    var id = 'APT-' + String(102 + appointments.length);
    appointments.unshift({ id: id, docId: docId, patient: patient, phone: phone, date: date, slot: selectedSlot, status: 'Confirmed' });
    saveState('af_clinic_v1', appointments);
    document.getElementById('patient-name').value = '';
    document.getElementById('patient-phone').value = '';
    fb.className = 'notice';
    fb.textContent = 'Confirmed ' + id + ' for ' + patient + ' on ' + date + ' at ' + selectedSlot + '.';
    renderAppointments(); renderSlots();
  });
  document.getElementById('apt-date').value = new Date().toISOString().slice(0, 10);
  renderDoctors(); renderSlots(); renderAppointments();
`;
    return wrapDocument(brand + ' — Appointment Booking', plan.palette, body, js);
  }

  // ---------- 3. PORTFOLIO APP ----------
  function buildPortfolio(plan) {
    const brand = plan.brandName || 'Aarav Menon Studio';
    const projects = [
      { id: 'p1', title: 'MediSync Triage AI', cat: 'AI', stack: 'Python · FastAPI · React', impact: '38% faster intake', desc: 'Symptom-routing assistant with strict confidence thresholds and clinician handoff queue.' },
      { id: 'p2', title: 'GridPay Micro-Ledger', cat: 'Web', stack: 'Next.js · Postgres · Stripe', impact: '12k+ monthly invoices', desc: 'Lightweight invoicing dashboard crafted for independent neighbourhood retailers.' },
      { id: 'p3', title: 'GraphIndex Code Search', cat: 'Systems', stack: 'Rust · Neo4j · TypeScript', impact: '4.2x retrieval precision', desc: 'Dependency-aware AST graph retriever that understands imports and call chains.' },
      { id: 'p4', title: 'CampusBus Live Tracker', cat: 'Web', stack: 'PWA · WebSockets · Maps', impact: '2,400 daily students', desc: 'Battery-friendly shuttle arrival board with offline route fallback.' },
      { id: 'p5', title: 'VoiceNote Summarizer', cat: 'AI', stack: 'Whisper · LangGraph', impact: '91% action-item F1', desc: 'Local meeting recorder extracting verified owners, dates, and follow-ups.' },
      { id: 'p6', title: 'EdgeCache KV Engine', cat: 'Systems', stack: 'Go · Raft · Docker', impact: '1.8ms p99 reads', desc: 'Fault-tolerant replicated key-value store built for multi-region lab demos.' }
    ];
    const body = `
<header class="topbar">
  <div class="container topbar-inner">
    <a class="brand" href="#top"><span class="brand-mark" aria-hidden="true">${esc(brand.charAt(0).toUpperCase())}</span><span>${esc(brand)}</span></a>
    <nav class="nav-links" aria-label="Primary">
      <a href="#work">Projects</a>
      <a href="#skills">Skills</a>
      <a href="#contact">Contact</a>
    </nav>
  </div>
</header>
<main id="top">
  <section class="hero">
    <div class="container hero-grid">
      <div>
        <span class="eyebrow">AI &amp; Full-Stack Engineer</span>
        <h1>${esc(brand)}</h1>
        <p>Designing dependable software systems, human-centered web interfaces, and verified AI agent workflows that ship cleanly to production.</p>
        <div class="btn-row">
          <a class="btn btn-primary" href="#work">Explore Projects</a>
          <a class="btn btn-outline" href="#contact">Get in Touch</a>
        </div>
      </div>
      <div class="grid-2">
        <div class="card kpi"><div class="kpi-label">Shipped Apps</div><div class="kpi-val">18+</div></div>
        <div class="card kpi"><div class="kpi-label">Hackathon Wins</div><div class="kpi-val">4</div></div>
        <div class="card kpi"><div class="kpi-label">Open Source</div><div class="kpi-val">12 repos</div></div>
        <div class="card kpi"><div class="kpi-label">Messages</div><div class="kpi-val" id="msg-count">0</div></div>
      </div>
    </div>
  </section>

  <section class="block" id="work">
    <div class="container">
      <h2>Selected Projects</h2>
      <p class="section-sub">Filter by discipline and click any project card to inspect details.</p>
      <div class="pill-bar">
        <button type="button" class="pill active" data-pcat="All">All</button>
        <button type="button" class="pill" data-pcat="AI">AI</button>
        <button type="button" class="pill" data-pcat="Web">Web</button>
        <button type="button" class="pill" data-pcat="Systems">Systems</button>
      </div>
      <div id="project-grid" class="grid-3"></div>
    </div>
  </section>

  <section class="block" id="skills">
    <div class="container grid-2">
      <div class="card">
        <h2>Core Capabilities</h2>
        <div style="margin-top:12px;">
          <div class="item-meta"><span>Agentic AI &amp; Verification</span><strong>92%</strong></div>
          <div class="bar-track"><div class="bar-fill" style="width:92%;"></div></div>
        </div>
        <div style="margin-top:14px;">
          <div class="item-meta"><span>TypeScript / React / HTML</span><strong>90%</strong></div>
          <div class="bar-track"><div class="bar-fill" style="width:90%;"></div></div>
        </div>
        <div style="margin-top:14px;">
          <div class="item-meta"><span>Python / FastAPI / GraphRAG</span><strong>88%</strong></div>
          <div class="bar-track"><div class="bar-fill" style="width:88%;"></div></div>
        </div>
        <div style="margin-top:14px;">
          <div class="item-meta"><span>Docker &amp; Cloud Systems</span><strong>80%</strong></div>
          <div class="bar-track"><div class="bar-fill" style="width:80%;"></div></div>
        </div>
      </div>
      <div class="card" id="contact">
        <h2>Send a Message</h2>
        <form id="contact-form" novalidate>
          <div class="field">
            <label for="c-name">Your Name</label>
            <input id="c-name" type="text" required placeholder="e.g., Priya Sharma">
          </div>
          <div class="field">
            <label for="c-email">Email Address</label>
            <input id="c-email" type="email" required placeholder="you@company.com">
          </div>
          <div class="field">
            <label for="c-msg">Project Brief</label>
            <textarea id="c-msg" rows="3" required placeholder="Tell me about your product or role..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Send Inquiry</button>
          <div id="contact-feedback" role="status" aria-live="polite"></div>
        </form>
        <div id="sent-list" style="margin-top:12px;"></div>
      </div>
    </div>
  </section>
</main>
<div id="proj-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <div class="modal-card">
    <div class="item-meta" style="margin-top:0;">
      <h3 id="modal-title" style="margin:0;">Project</h3>
      <button type="button" class="btn btn-outline btn-sm" id="modal-close">Close</button>
    </div>
    <p id="modal-body" class="muted"></p>
    <div id="modal-meta" style="margin-top:12px;"></div>
  </div>
</div>
<footer class="site-footer">
  <div class="container">&copy; 2026 ${esc(brand)} &middot; Generated &amp; Verified by AgentForge</div>
</footer>`;

    const js = `
  var PROJECTS = ${safeJson(projects)};
  var messages = loadState('af_portfolio_v1', []);
  var pCat = 'All';
  function renderProjects() {
    var list = PROJECTS.filter(function (p) { return pCat === 'All' || p.cat === pCat; });
    document.getElementById('project-grid').innerHTML = list.map(function (p) {
      return '<article class="card">' +
        '<span class="badge">' + escapeHtml(p.cat) + '</span>' +
        '<h3 style="margin:8px 0 4px;font-size:1.05rem;">' + escapeHtml(p.title) + '</h3>' +
        '<p class="muted" style="margin:0 0 10px;">' + escapeHtml(p.desc) + '</p>' +
        '<div class="item-meta"><span class="muted" style="font-weight:700;">' + escapeHtml(p.impact) + '</span>' +
        '<button type="button" class="btn btn-outline btn-sm" data-open="' + escapeHtml(p.id) + '">Details</button></div>' +
      '</article>';
    }).join('');
  }
  function renderMessages() {
    document.getElementById('msg-count').textContent = String(messages.length);
    var box = document.getElementById('sent-list');
    box.innerHTML = messages.slice(0, 3).map(function (m) {
      return '<div class="list-row"><span><strong>' + escapeHtml(m.name) + '</strong>: ' + escapeHtml(m.msg.slice(0, 48)) + '</span><span class="badge badge-ok">Sent</span></div>';
    }).join('');
  }
  document.addEventListener('click', function (e) {
    var pc = e.target.closest('[data-pcat]');
    if (pc) {
      pCat = pc.getAttribute('data-pcat');
      document.querySelectorAll('[data-pcat]').forEach(function (b) { b.classList.toggle('active', b === pc); });
      renderProjects(); return;
    }
    var op = e.target.closest('[data-open]');
    if (op) {
      var proj = PROJECTS.find(function (p) { return p.id === op.getAttribute('data-open'); });
      if (proj) {
        document.getElementById('modal-title').textContent = proj.title;
        document.getElementById('modal-body').textContent = proj.desc;
        document.getElementById('modal-meta').innerHTML = '<span class="badge">' + escapeHtml(proj.stack) + '</span> <span class="badge badge-ok">' + escapeHtml(proj.impact) + '</span>';
        document.getElementById('proj-modal').classList.add('open');
      }
      return;
    }
    if (e.target.id === 'modal-close' || e.target.id === 'proj-modal') {
      document.getElementById('proj-modal').classList.remove('open');
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.getElementById('proj-modal').classList.remove('open');
  });
  document.getElementById('contact-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var fb = document.getElementById('contact-feedback');
    var name = document.getElementById('c-name').value.trim();
    var email = document.getElementById('c-email').value.trim();
    var msg = document.getElementById('c-msg').value.trim();
    if (name.length < 2) { fb.className = 'notice err'; fb.textContent = 'Please enter your name.'; return; }
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) { fb.className = 'notice err'; fb.textContent = 'Please enter a valid email address.'; return; }
    if (msg.length < 8) { fb.className = 'notice err'; fb.textContent = 'Please write at least 8 characters.'; return; }
    messages.unshift({ name: name, email: email, msg: msg });
    saveState('af_portfolio_v1', messages);
    e.target.reset();
    fb.className = 'notice'; fb.textContent = 'Thanks ' + name + '! Your message has been logged.';
    renderMessages();
  });
  renderProjects(); renderMessages();
`;
    return wrapDocument(brand + ' — Developer Portfolio', plan.palette, body, js);
  }

  // ---------- 4. EXPENSE TRACKER APP ----------
  function buildExpense(plan) {
    const brand = plan.brandName || 'LedgerFlow';
    const seed = [
      { id: 't1', type: 'income', title: 'Monthly Stipend', cat: 'Salary', amount: 25000, date: '2026-12-01' },
      { id: 't2', type: 'expense', title: 'Hostel Mess & Groceries', cat: 'Food', amount: 4200, date: '2026-12-03' },
      { id: 't3', type: 'expense', title: 'Metro & Bus Pass', cat: 'Transport', amount: 1100, date: '2026-12-05' },
      { id: 't4', type: 'expense', title: 'Cloud Lab Credits', cat: 'Tech', amount: 1850, date: '2026-12-08' },
      { id: 't5', type: 'expense', title: 'Reference Textbooks', cat: 'Study', amount: 1450, date: '2026-12-10' }
    ];
    const body = `
<header class="topbar">
  <div class="container topbar-inner">
    <a class="brand" href="#top"><span class="brand-mark" aria-hidden="true">&#8377;</span><span>${esc(brand)}</span></a>
    <nav class="nav-links" aria-label="Primary">
      <a href="#summary">Overview</a>
      <a href="#ledger">Transactions</a>
      <button type="button" class="btn btn-outline btn-sm" id="export-csv">Export CSV</button>
    </nav>
  </div>
</header>
<main id="top">
  <section class="block" id="summary">
    <div class="container">
      <span class="eyebrow">Smart Personal Finance</span>
      <h1 style="margin:8px 0 6px;">${esc(brand)} Expense Tracker</h1>
      <p class="section-sub">Track income and spending, inspect category breakdown charts live, filter entries, and export clean CSV reports offline.</p>
      <div class="grid-4">
        <div class="card kpi"><div class="kpi-label">Total Income</div><div class="kpi-val" id="kpi-inc">&#8377;0</div></div>
        <div class="card kpi"><div class="kpi-label">Total Expenses</div><div class="kpi-val" id="kpi-exp">&#8377;0</div></div>
        <div class="card kpi"><div class="kpi-label">Net Balance</div><div class="kpi-val" id="kpi-bal">&#8377;0</div></div>
        <div class="card kpi"><div class="kpi-label">Budget Used</div><div class="kpi-val" id="kpi-pct">0%</div></div>
      </div>
    </div>
  </section>

  <section class="block" id="ledger">
    <div class="container grid-2">
      <div class="card">
        <h2>Add Transaction</h2>
        <form id="tx-form" novalidate>
          <div class="grid-2">
            <div class="field">
              <label for="tx-type">Type</label>
              <select id="tx-type">
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div class="field">
              <label for="tx-cat">Category</label>
              <select id="tx-cat">
                <option value="Food">Food</option>
                <option value="Transport">Transport</option>
                <option value="Tech">Tech</option>
                <option value="Study">Study</option>
                <option value="Health">Health</option>
                <option value="Salary">Salary</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="tx-title">Description</label>
            <input id="tx-title" type="text" required placeholder="e.g., Coffee with team">
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="tx-amount">Amount (&#8377;)</label>
              <input id="tx-amount" type="number" min="1" step="0.01" required placeholder="250">
            </div>
            <div class="field">
              <label for="tx-date">Date</label>
              <input id="tx-date" type="date" required>
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Add Entry</button>
          <div id="tx-feedback" role="status" aria-live="polite"></div>
        </form>
      </div>

      <div class="card">
        <h2>Spending by Category</h2>
        <p class="section-sub">Auto-calculated inline SVG chart based on your live expense entries.</p>
        <div id="cat-chart" role="img" aria-label="Category spending bar chart"></div>
      </div>
    </div>

    <div class="container" style="margin-top:20px;">
      <div class="card">
        <div class="item-meta" style="margin-top:0;flex-wrap:wrap;">
          <h2 style="margin:0;">Transaction Ledger</h2>
          <div class="btn-row">
            <label for="tx-search" class="sr-only">Search transactions</label>
            <input id="tx-search" class="search-input" type="search" placeholder="Search description...">
            <label for="tx-filter" class="sr-only">Filter by category</label>
            <select id="tx-filter" class="search-input" style="min-width:140px;">
              <option value="All">All Categories</option>
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Tech">Tech</option>
              <option value="Study">Study</option>
              <option value="Health">Health</option>
              <option value="Salary">Salary</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
        <div id="tx-list" style="margin-top:10px;"></div>
      </div>
    </div>
  </section>
</main>
<footer class="site-footer">
  <div class="container">&copy; 2026 ${esc(brand)} &middot; Offline Ready &middot; Generated &amp; Verified by AgentForge</div>
</footer>`;

    const js = `
  var txs = loadState('af_expense_v1', ${safeJson(seed)});
  var q = '';
  var catFilter = 'All';
  function inr(n) { return '\u20B9' + Math.round(n).toLocaleString('en-IN'); }
  function renderAll() {
    var inc = 0, exp = 0;
    var byCat = {};
    txs.forEach(function (t) {
      if (t.type === 'income') inc += Number(t.amount);
      else {
        exp += Number(t.amount);
        byCat[t.cat] = (byCat[t.cat] || 0) + Number(t.amount);
      }
    });
    var bal = inc - exp;
    var pct = inc > 0 ? Math.min(999, Math.round((exp / inc) * 100)) : 0;
    document.getElementById('kpi-inc').textContent = inr(inc);
    document.getElementById('kpi-exp').textContent = inr(exp);
    document.getElementById('kpi-bal').textContent = inr(bal);
    document.getElementById('kpi-pct').textContent = pct + '%';

    var cats = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; });
    var chart = document.getElementById('cat-chart');
    if (!cats.length) {
      chart.innerHTML = '<div class="empty-state">Add an expense to see category bars.</div>';
    } else {
      var maxVal = Math.max.apply(null, cats.map(function (c) { return byCat[c]; }));
      var svgRows = cats.map(function (c, i) {
        var y = i * 40 + 10;
        var w = Math.max(8, Math.round((byCat[c] / maxVal) * 230));
        return '<text x="0" y="' + (y + 18) + '" font-size="12" font-weight="600" fill="currentColor">' + escapeHtml(c) + '</text>' +
          '<rect x="92" y="' + (y + 4) + '" width="230" height="20" rx="6" fill="var(--surface-alt)"></rect>' +
          '<rect x="92" y="' + (y + 4) + '" width="' + w + '" height="20" rx="6" fill="var(--accent)"></rect>' +
          '<text x="330" y="' + (y + 18) + '" font-size="12" font-weight="700" fill="currentColor">' + escapeHtml(inr(byCat[c])) + '</text>';
      }).join('');
      chart.innerHTML = '<svg viewBox="0 0 420 ' + (cats.length * 40 + 14) + '" width="100%" aria-hidden="true">' + svgRows + '</svg>';
    }

    var filtered = txs.filter(function (t) {
      var okCat = catFilter === 'All' || t.cat === catFilter;
      var okQ = !q || (t.title + ' ' + t.cat).toLowerCase().indexOf(q) !== -1;
      return okCat && okQ;
    });
    var list = document.getElementById('tx-list');
    if (!filtered.length) {
      list.innerHTML = '<div class="empty-state">No transactions match this filter.</div>';
    } else {
      list.innerHTML = filtered.map(function (t) {
        var sign = t.type === 'income' ? '+' : '&minus;';
        var bCls = t.type === 'income' ? 'badge badge-ok' : 'badge badge-danger';
        return '<div class="list-row">' +
          '<div><strong>' + escapeHtml(t.title) + '</strong> <span class="badge">' + escapeHtml(t.cat) + '</span>' +
          '<div class="muted">' + escapeHtml(t.date) + '</div></div>' +
          '<div class="btn-row" style="align-items:center;">' +
            '<span class="' + bCls + '">' + sign + inr(t.amount) + '</span>' +
            '<button type="button" class="btn btn-danger btn-sm" data-del-tx="' + escapeHtml(t.id) + '">Delete</button>' +
          '</div>' +
        '</div>';
      }).join('');
    }
  }
  document.addEventListener('click', function (e) {
    var d = e.target.closest('[data-del-tx]');
    if (d) {
      var id = d.getAttribute('data-del-tx');
      txs = txs.filter(function (t) { return t.id !== id; });
      saveState('af_expense_v1', txs); renderAll();
    }
  });
  document.getElementById('tx-search').addEventListener('input', function (e) { q = e.target.value.trim().toLowerCase(); renderAll(); });
  document.getElementById('tx-filter').addEventListener('change', function (e) { catFilter = e.target.value; renderAll(); });
  document.getElementById('tx-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var fb = document.getElementById('tx-feedback');
    var type = document.getElementById('tx-type').value;
    var cat = document.getElementById('tx-cat').value;
    var title = document.getElementById('tx-title').value.trim();
    var amount = Number(document.getElementById('tx-amount').value);
    var date = document.getElementById('tx-date').value;
    if (title.length < 2) { fb.className = 'notice err'; fb.textContent = 'Enter a short description.'; return; }
    if (!(amount > 0)) { fb.className = 'notice err'; fb.textContent = 'Enter an amount greater than 0.'; return; }
    if (!date) { fb.className = 'notice err'; fb.textContent = 'Select a transaction date.'; return; }
    txs.unshift({ id: 'tx-' + Date.now(), type: type, title: title, cat: cat, amount: amount, date: date });
    saveState('af_expense_v1', txs);
    document.getElementById('tx-title').value = '';
    document.getElementById('tx-amount').value = '';
    fb.className = 'notice'; fb.textContent = 'Added ' + type + ' of ' + inr(amount) + '.';
    renderAll();
  });
  document.getElementById('export-csv').addEventListener('click', function () {
    var rows = [['Date', 'Type', 'Category', 'Description', 'Amount'].map(csvCell).join(',')];
    txs.forEach(function (t) { rows.push([t.date, t.type, t.cat, t.title, t.amount].map(csvCell).join(',')); });
    var blob = new Blob([rows.join('\\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'expenses.csv';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  document.getElementById('tx-date').value = new Date().toISOString().slice(0, 10);
  renderAll();
`;
    return wrapDocument(brand + ' — Expense Tracker', plan.palette, body, js);
  }

  // ---------- 5. DYNAMIC MODULAR APP (remaining 8 eval domains + any custom prompt) ----------
  const DOMAIN_PRESETS = {
    cafe: {
      eyebrow: 'Small-Batch Roastery',
      cta: 'Browse Drinks',
      unit: 'order',
      cats: ['Espresso', 'Cold Brew', 'Tea'],
      seed: [
        { id: 'c1', title: 'Single-Origin Pour Over', cat: 'Espresso', meta: '₹220 · Hot', note: 'Floral Chikmagalur light roast' },
        { id: 'c2', title: 'Hazelnut Iced Latte', cat: 'Cold Brew', meta: '₹260 · Chilled', note: 'Smooth double-shot over oat milk' },
        { id: 'c3', title: 'Matcha Cream Cold Foam', cat: 'Tea', meta: '₹290 · Signature', note: 'Ceremonial matcha with sea salt cream' },
        { id: 'c4', title: 'Filter Kaapi Flight', cat: 'Espresso', meta: '₹180 · Classic', note: 'Traditional brass tumbler tasting set' }
      ],
      formTitle: 'Quick Table Order',
      itemLabel: 'Drink / Item Name',
      catLabel: 'Category',
      metaLabel: 'Table or Note'
    },
    restaurant: {
      eyebrow: 'Chef-Crafted Kitchen',
      cta: 'Explore Dishes',
      unit: 'dish',
      cats: ['Starters', 'Mains', 'Desserts'],
      seed: [
        { id: 'r1', title: 'Smoked Paneer Tikka', cat: 'Starters', meta: '₹310 · Veg', note: 'Charred cottage cheese with mint chutney' },
        { id: 'r2', title: 'Malabar Veg Dum Biryani', cat: 'Mains', meta: '₹360 · Signature', note: 'Slow-cooked saffron rice with raita' },
        { id: 'r3', title: 'Pepper Mushroom Roast', cat: 'Starters', meta: '₹280 · Spicy', note: 'South Indian style cracked pepper fry' },
        { id: 'r4', title: 'Filter Coffee Panna Cotta', cat: 'Desserts', meta: '₹240 · Chef Pick', note: 'Silky espresso custard with jaggery crisp' }
      ],
      formTitle: 'Add Custom Dish / Table Request',
      itemLabel: 'Dish or Request',
      catLabel: 'Course',
      metaLabel: 'Price / Guests'
    },
    grocery: {
      eyebrow: 'Farm-Fresh Essentials',
      cta: 'Shop Pantry',
      unit: 'item',
      cats: ['Produce', 'Dairy', 'Staples'],
      seed: [
        { id: 'g1', title: 'Organic Tomatoes (1 kg)', cat: 'Produce', meta: '₹65 · Local Farm', note: 'Picked fresh this morning' },
        { id: 'g2', title: 'A2 Farm Milk (1 L)', cat: 'Dairy', meta: '₹82 · Chilled', note: 'Glass bottle doorstep delivery' },
        { id: 'g3', title: 'Cold-Pressed Sesame Oil', cat: 'Staples', meta: '₹340 · 500ml', note: 'Wood-pressed pure gingelly oil' },
        { id: 'g4', title: 'Baby Spinach Bunch', cat: 'Produce', meta: '₹45 · Washed', note: 'Hydroponic pesticide-free greens' }
      ],
      formTitle: 'Add Grocery Item to List',
      itemLabel: 'Item Name',
      catLabel: 'Aisle',
      metaLabel: 'Qty / Budget'
    },
    fitness: {
      eyebrow: 'Movement & Conditioning',
      cta: 'View Classes',
      unit: 'class',
      cats: ['Strength', 'Yoga', 'Cardio'],
      seed: [
        { id: 'f1', title: 'Kettlebell Foundations', cat: 'Strength', meta: '07:00 AM · 45 min', note: 'Coach Arun · 6 spots left' },
        { id: 'f2', title: 'Sunrise Vinyasa Flow', cat: 'Yoga', meta: '06:30 AM · 60 min', note: 'Coach Meena · All levels' },
        { id: 'f3', title: 'HIIT Metabolic Sprint', cat: 'Cardio', meta: '06:00 PM · 35 min', note: 'Coach Rahul · 4 spots left' },
        { id: 'f4', title: 'Mobility & Core Reset', cat: 'Yoga', meta: '07:30 PM · 40 min', note: 'Coach Meena · Beginner friendly' }
      ],
      formTitle: 'Book a Studio Session',
      itemLabel: 'Member Name & Class',
      catLabel: 'Training Focus',
      metaLabel: 'Preferred Time'
    },
    events: {
      eyebrow: 'Live Sessions & RSVPs',
      cta: 'Browse Schedule',
      unit: 'session',
      cats: ['Keynote', 'Workshop', 'Demo'],
      seed: [
        { id: 'e1', title: 'Trustworthy AI Agents Keynote', cat: 'Keynote', meta: '10:00 AM · Hall A', note: 'Opening talk on verification gates' },
        { id: 'e2', title: 'GraphRAG Hands-On Lab', cat: 'Workshop', meta: '11:30 AM · Lab 2', note: 'Build knowledge graphs from scratch' },
        { id: 'e3', title: 'Startup Prototype Showcase', cat: 'Demo', meta: '02:30 PM · Atrium', note: 'Live 3-minute student demos' },
        { id: 'e4', title: 'Open Source Careers Panel', cat: 'Keynote', meta: '04:15 PM · Hall A', note: 'Q&A with alumni engineers' }
      ],
      formTitle: 'Register / RSVP for Session',
      itemLabel: 'Attendee Name & Talk',
      catLabel: 'Track',
      metaLabel: 'Seat / Email'
    },
    tasks: {
      eyebrow: 'Focused Productivity',
      cta: 'Manage Tasks',
      unit: 'task',
      cats: ['High', 'Medium', 'Low'],
      seed: [
        { id: 'k1', title: 'Finish AI Ethics literature notes', cat: 'High', meta: 'Due Today', note: 'Summarize 3 benchmark papers' },
        { id: 'k2', title: 'Practice DSA graph traversal', cat: 'Medium', meta: 'Tomorrow', note: 'Solve 4 BFS/DFS problems' },
        { id: 'k3', title: 'Submit OpenVerse demo slides', cat: 'High', meta: '28 Dec', note: 'Export PPTX + PDF backup' },
        { id: 'k4', title: 'Organize lab experiment logs', cat: 'Low', meta: 'This Week', note: 'Archive CSV runs cleanly' }
      ],
      formTitle: 'Add New Task',
      itemLabel: 'Task Title',
      catLabel: 'Priority',
      metaLabel: 'Due Date'
    },
    travel: {
      eyebrow: 'Day-by-Day Trip Planner',
      cta: 'Inspect Stops',
      unit: 'stop',
      cats: ['Stay', 'Transit', 'Activity'],
      seed: [
        { id: 'v1', title: 'Day 1 · Brihadeeswarar Temple', cat: 'Activity', meta: '07:30 AM · ₹0', note: 'Early morning sunrise architecture walk' },
        { id: 'v2', title: 'Day 1 · Heritage Courtyard Stay', cat: 'Stay', meta: 'Check-in 12:00 PM', note: 'Boutique inn near Palace Road' },
        { id: 'v3', title: 'Day 2 · Express Train to Chennai', cat: 'Transit', meta: '06:15 AM · ₹480', note: 'Coach C2 · Window seat booked' },
        { id: 'v4', title: 'Day 2 · Tanjore Art Gallery', cat: 'Activity', meta: '03:00 PM · ₹100', note: 'Bronze sculpture collection tour' }
      ],
      formTitle: 'Add Itinerary Stop',
      itemLabel: 'Place or Activity',
      catLabel: 'Type',
      metaLabel: 'Day / Budget'
    },
    invoice: {
      eyebrow: 'Instant Quotes & Totals',
      cta: 'Open Calculator',
      unit: 'line',
      cats: ['Design', 'Development', 'Consulting'],
      seed: [
        { id: 'i1', title: 'UI/UX Wireframes & Tokens', cat: 'Design', meta: '₹12,000', note: '8 screens + responsive specs' },
        { id: 'i2', title: 'Frontend Prototype Build', cat: 'Development', meta: '₹24,000', note: 'HTML/CSS/JS interactive delivery' },
        { id: 'i3', title: 'Verification & QA Audit', cat: 'Consulting', meta: '₹8,000', note: 'Security + accessibility checklist' }
      ],
      formTitle: 'Add Billable Line Item',
      itemLabel: 'Service Description',
      catLabel: 'Category',
      metaLabel: 'Fee (e.g. ₹5,000)'
    },
    library: {
      eyebrow: 'Community Reading Hub',
      cta: 'Browse Shelf',
      unit: 'book',
      cats: ['Fiction', 'Tech', 'Science'],
      seed: [
        { id: 'l1', title: 'Designing Data-Intensive Apps', cat: 'Tech', meta: 'Available · Martin K.', note: 'Shelf B-12 · Distributed systems classic' },
        { id: 'l2', title: 'The Pragmatic Programmer', cat: 'Tech', meta: 'Checked Out · Hunt', note: 'Return due in 4 days' },
        { id: 'l3', title: 'Cosmos', cat: 'Science', meta: 'Available · Carl Sagan', note: 'Shelf S-04 · Illustrated edition' },
        { id: 'l4', title: 'Malgudi Days', cat: 'Fiction', meta: 'Available · R.K. Narayan', note: 'Shelf F-09 · Complete collection' }
      ],
      formTitle: 'Add Book or Reserve Copy',
      itemLabel: 'Book Title',
      catLabel: 'Genre',
      metaLabel: 'Author / Status'
    }
  };

  function buildModular(plan) {
    const preset = DOMAIN_PRESETS[plan.appType] || DOMAIN_PRESETS.tasks;
    const brand = plan.brandName || 'ForgeApp Workspace';
    const isInvoice = plan.appType === 'invoice';
    const storeKey = 'af_mod_' + plan.appType + '_v1';

    const calcBlock = isInvoice ? `
      <div class="card" style="margin-bottom:20px;">
        <h2>Live Invoice Estimator</h2>
        <div class="grid-3">
          <div class="field"><label for="inv-qty">Hours / Units</label><input id="inv-qty" type="number" min="1" value="10"></div>
          <div class="field"><label for="inv-rate">Rate (&#8377;)</label><input id="inv-rate" type="number" min="1" value="1500"></div>
          <div class="field"><label for="inv-tax">GST (%)</label><input id="inv-tax" type="number" min="0" max="28" value="18"></div>
        </div>
        <div class="list-row" style="font-weight:800;"><span>Estimated Total (incl. GST)</span><span id="inv-total">&#8377;17,700</span></div>
      </div>` : '';

    const body = `
<header class="topbar">
  <div class="container topbar-inner">
    <a class="brand" href="#top"><span class="brand-mark" aria-hidden="true">${esc(brand.charAt(0).toUpperCase())}</span><span>${esc(brand)}</span></a>
    <nav class="nav-links" aria-label="Primary">
      <a href="#workspace">Workspace</a>
      <a href="#manage">Add Entry</a>
    </nav>
  </div>
</header>
<main id="top">
  <section class="hero">
    <div class="container hero-grid">
      <div>
        <span class="eyebrow">${esc(preset.eyebrow)}</span>
        <h1>${esc(brand)}</h1>
        <p>${esc(plan.appLabel)} tailored from your prompt. Search, filter by category, add new items with live validation, toggle completion, and delete entries anytime.</p>
        <div class="btn-row">
          <a class="btn btn-primary" href="#workspace">${esc(preset.cta)}</a>
          <a class="btn btn-outline" href="#manage">Add New</a>
        </div>
      </div>
      <div class="grid-2">
        <div class="card kpi"><div class="kpi-label">Total Items</div><div class="kpi-val" id="m-total">0</div></div>
        <div class="card kpi"><div class="kpi-label">Completed</div><div class="kpi-val" id="m-done">0</div></div>
        <div class="card kpi"><div class="kpi-label">Open</div><div class="kpi-val" id="m-open">0</div></div>
        <div class="card kpi"><div class="kpi-label">Categories</div><div class="kpi-val">${preset.cats.length}</div></div>
      </div>
    </div>
  </section>

  <section class="block" id="workspace">
    <div class="container">
      ${calcBlock}
      <div class="grid-2">
        <div class="card" id="manage">
          <h2>${esc(preset.formTitle)}</h2>
          <form id="mod-form" novalidate>
            <div class="field">
              <label for="m-title">${esc(preset.itemLabel)}</label>
              <input id="m-title" type="text" required placeholder="Enter title...">
            </div>
            <div class="grid-2">
              <div class="field">
                <label for="m-cat">${esc(preset.catLabel)}</label>
                <select id="m-cat">${preset.cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select>
              </div>
              <div class="field">
                <label for="m-meta">${esc(preset.metaLabel)}</label>
                <input id="m-meta" type="text" placeholder="Optional detail">
              </div>
            </div>
            <div class="field">
              <label for="m-note">Notes</label>
              <input id="m-note" type="text" placeholder="Brief summary or details">
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Save ${esc(preset.unit)}</button>
            <div id="mod-feedback" role="status" aria-live="polite"></div>
          </form>
        </div>

        <div class="card">
          <h2>Active Items</h2>
          <div class="pill-bar" style="margin-top:8px;">
            <button type="button" class="pill active" data-mcat="All">All</button>
            ${preset.cats.map((c) => `<button type="button" class="pill" data-mcat="${esc(c)}">${esc(c)}</button>`).join('')}
          </div>
          <div class="field">
            <label for="m-search" class="sr-only">Search items</label>
            <input id="m-search" type="search" placeholder="Search items...">
          </div>
          <div id="mod-list"></div>
        </div>
      </div>
    </div>
  </section>
</main>
<footer class="site-footer">
  <div class="container">&copy; 2026 ${esc(brand)} &middot; Generated &amp; Verified by AgentForge</div>
</footer>`;

    const calcJs = isInvoice ? `
  function updateCalc() {
    var qty = Math.max(0, Number(document.getElementById('inv-qty').value) || 0);
    var rate = Math.max(0, Number(document.getElementById('inv-rate').value) || 0);
    var tax = Math.max(0, Number(document.getElementById('inv-tax').value) || 0);
    var total = qty * rate * (1 + tax / 100);
    document.getElementById('inv-total').textContent = '\u20B9' + Math.round(total).toLocaleString('en-IN');
  }
  ['inv-qty', 'inv-rate', 'inv-tax'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', updateCalc);
  });
  updateCalc();` : '';

    const js = `
  var items = loadState(${safeJson(storeKey)}, ${safeJson(preset.seed.map((x) => ({ ...x, done: false })))});
  var activeCat = 'All';
  var q = '';
  function render() {
    var done = items.filter(function (i) { return i.done; }).length;
    document.getElementById('m-total').textContent = String(items.length);
    document.getElementById('m-done').textContent = String(done);
    document.getElementById('m-open').textContent = String(items.length - done);
    var filtered = items.filter(function (i) {
      var okCat = activeCat === 'All' || i.cat === activeCat;
      var okQ = !q || (i.title + ' ' + i.cat + ' ' + i.note).toLowerCase().indexOf(q) !== -1;
      return okCat && okQ;
    });
    var box = document.getElementById('mod-list');
    if (!filtered.length) {
      box.innerHTML = '<div class="empty-state">No entries match your filter.</div>';
      return;
    }
    box.innerHTML = filtered.map(function (i) {
      return '<div class="list-row">' +
        '<div>' +
          '<strong style="' + (i.done ? 'text-decoration:line-through;opacity:0.65;' : '') + '">' + escapeHtml(i.title) + '</strong> ' +
          '<span class="badge">' + escapeHtml(i.cat) + '</span>' +
          '<div class="muted">' + escapeHtml(i.meta || '') + (i.note ? ' &middot; ' + escapeHtml(i.note) : '') + '</div>' +
        '</div>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-outline btn-sm" data-tog="' + escapeHtml(i.id) + '">' + (i.done ? 'Undo' : 'Done') + '</button>' +
          '<button type="button" class="btn btn-danger btn-sm" data-del="' + escapeHtml(i.id) + '">Delete</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }
  document.addEventListener('click', function (e) {
    var cb = e.target.closest('[data-mcat]');
    if (cb) {
      activeCat = cb.getAttribute('data-mcat');
      document.querySelectorAll('[data-mcat]').forEach(function (b) { b.classList.toggle('active', b === cb); });
      render(); return;
    }
    var tg = e.target.closest('[data-tog]');
    if (tg) {
      var it = items.find(function (x) { return x.id === tg.getAttribute('data-tog'); });
      if (it) it.done = !it.done;
      saveState(${safeJson(storeKey)}, items); render(); return;
    }
    var dl = e.target.closest('[data-del]');
    if (dl) {
      var did = dl.getAttribute('data-del');
      items = items.filter(function (x) { return x.id !== did; });
      saveState(${safeJson(storeKey)}, items); render();
    }
  });
  document.getElementById('m-search').addEventListener('input', function (e) { q = e.target.value.trim().toLowerCase(); render(); });
  document.getElementById('mod-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var fb = document.getElementById('mod-feedback');
    var title = document.getElementById('m-title').value.trim();
    var cat = document.getElementById('m-cat').value;
    var meta = document.getElementById('m-meta').value.trim() || 'Added today';
    var note = document.getElementById('m-note').value.trim();
    if (title.length < 2) { fb.className = 'notice err'; fb.textContent = 'Please enter at least 2 characters.'; return; }
    items.unshift({ id: 'id-' + Date.now(), title: title, cat: cat, meta: meta, note: note, done: false });
    saveState(${safeJson(storeKey)}, items);
    e.target.reset();
    fb.className = 'notice'; fb.textContent = 'Saved "' + title + '" to ' + cat + '.';
    render();
  });
  ${calcJs}
  render();
`;
    return wrapDocument(brand + ' — ' + plan.appLabel, plan.palette, body, js);
  }

  /**
   * Optional controlled defect injection for demonstrating auto-repair loop
   * and Trust Gate blocking during judge demos & automated tests.
   */
  function injectDefect(html, defectType) {
    if (!defectType || defectType === 'none') return html;
    let out = html;
    if (defectType === 'xss_handler' || defectType === 'multi') {
      out = out.replace(
        '</body>',
        '<div class="sr-only"><button onclick="alert(\'xss-demo\')">Demo unsafe handler</button></div>\n</body>'
      );
    }
    if (defectType === 'missing_label' || defectType === 'multi') {
      out = out.replace(
        '</body>',
        '<section class="container" data-seeded="missing-label"><input id="seeded-notes" type="text" placeholder="Quick feedback"></section>\n</body>'
      );
    }
    if (defectType === 'external_script' || defectType === 'multi') {
      out = out.replace(
        '</head>',
        '<script src="https://untrusted-cdn.example/tracker.js"></script>\n</head>'
      );
    }
    if (defectType === 'unbalanced_tag') {
      out = out.replace('</main>', '<div class="seeded-unclosed"><span>Unclosed node\n</main>');
    }
    if (defectType === 'low_contrast') {
      out = out.replace(/--text:\s*#[0-9a-fA-F]{3,6};/, '--text: #94a3b8;').replace(/--bg:\s*#[0-9a-fA-F]{3,6};/, '--bg: #cbd5e1;');
    }
    return out;
  }

  function generate(plan, retrieval, options) {
    const opts = options || {};
    let html;
    if (plan.appType === 'bakery') html = buildBakery(plan);
    else if (plan.appType === 'clinic') html = buildClinic(plan);
    else if (plan.appType === 'portfolio') html = buildPortfolio(plan);
    else if (plan.appType === 'expense') html = buildExpense(plan);
    else html = buildModular(plan);

    if (opts.injectDefect && opts.injectDefect !== 'none') {
      html = injectDefect(html, opts.injectDefect);
    }

    const lines = html.split('\n').length;
    const kb = (html.length / 1024).toFixed(1);
    const compCount = retrieval ? retrieval.retrievedNodes.filter((n) => n.type === 'component').length : 4;

    return {
      html,
      lines,
      bytes: html.length,
      kb: Number(kb),
      filename: (plan.slug || 'agentforge-app') + '.html',
      injectedDefect: opts.injectDefect || 'none',
      summary: 'Built ' + lines + ' lines (' + kb + ' KB) standalone HTML5 app from ' + compCount + ' retrieved components.',
      toolCalls: [
        'select_template(domain="' + plan.appType + '")',
        'bind_palette(theme="' + plan.palette.key + '", wcag_target="AA")',
        'emit_single_file(lines=' + lines + ', kb=' + kb + ', external_deps=0)'
      ]
    };
  }

  return {
    generate,
    injectDefect
  };
});
