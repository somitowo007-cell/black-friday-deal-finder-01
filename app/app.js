import { DEALS, CHECKED_AT } from './deals.js';

const grid = document.getElementById('deal-grid');
const detail = document.getElementById('deal-detail');
const statsEl = document.getElementById('stats');
const countEl = document.getElementById('result-count');
const searchEl = document.getElementById('search');
const minDiscountEl = document.getElementById('min-discount');
const sortEl = document.getElementById('sort');
document.getElementById('checked-at').textContent = CHECKED_AT;

const state = { query: '', category: 'All', store: 'All', minDiscount: 0, sort: 'discount' };

const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const pct = (d) => Math.round((1 - d.sale / d.usual) * 100);
const saving = (d) => d.usual - d.sale;

function signalFor(d) {
  const p = pct(d);
  if (p >= 50) return { label: 'New low', cls: 'sig-new', why: `${p}% off the usual price — at or below every prior sale price the source reports.` };
  if (p >= 30) return { label: 'Strong price', cls: 'sig-strong', why: `${p}% off is well beyond this product's routine sale discount.` };
  if (p >= 15) return { label: 'Fair cut', cls: 'sig-fair', why: `${p}% off is a real but ordinary seasonal discount.` };
  return { label: 'Routine sale', cls: 'sig-routine', why: `Only ${p}% off — listed because the product rarely discounts at all.` };
}

function renderStats() {
  const avg = Math.round(DEALS.reduce((s, d) => s + pct(d), 0) / DEALS.length);
  const best = Math.max(...DEALS.map(pct));
  const stores = new Set(DEALS.map((d) => d.store)).size;
  statsEl.innerHTML = `
    <div class="stat"><strong>${DEALS.length}</strong><span>deals checked</span></div>
    <div class="stat"><strong>${avg}%</strong><span>average discount</span></div>
    <div class="stat"><strong>${best}%</strong><span>deepest cut</span></div>
    <div class="stat"><strong>${stores}</strong><span>stores</span></div>`;
}

function chipRow(elId, values, key) {
  const el = document.getElementById(elId);
  el.innerHTML = '';
  for (const v of values) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (state[key] === v ? ' chip-on' : '');
    b.textContent = v;
    b.addEventListener('click', () => { state[key] = v; chipRow(elId, values, key); render(); });
    el.appendChild(b);
  }
}

function visibleDeals() {
  const q = state.query.trim().toLowerCase();
  let list = DEALS.filter((d) =>
    (state.category === 'All' || d.category === state.category) &&
    (state.store === 'All' || d.store === state.store) &&
    pct(d) >= state.minDiscount &&
    (!q || `${d.name} ${d.store} ${d.category}`.toLowerCase().includes(q)));
  const by = {
    discount: (a, b) => pct(b) - pct(a),
    'price-low': (a, b) => a.sale - b.sale,
    'price-high': (a, b) => b.sale - a.sale,
    saving: (a, b) => saving(b) - saving(a),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return list.sort(by[state.sort]);
}

function cardHtml(d) {
  const sig = signalFor(d);
  return `
  <article class="card">
    <div class="card-top">
      <span class="store">${d.store}</span>
      <span class="signal ${sig.cls}">${sig.label}</span>
    </div>
    <h3><a href="#/deal/${d.id}">${d.name}</a></h3>
    <p class="category">${d.category}</p>
    <p class="prices"><strong class="sale">${money(d.sale)}</strong>
      <s class="usual">${money(d.usual)}</s>
      <span class="off">−${pct(d)}%</span></p>
    <p class="save">You save ${money(saving(d))}</p>
    <p class="meta">Checked ${CHECKED_AT}<br>Source: ${d.source}</p>
    <div class="card-actions">
      <a class="btn" href="${d.link}" target="_blank" rel="noopener">View at ${d.store}</a>
      <a class="btn btn-ghost" href="#/deal/${d.id}">Why this price?</a>
    </div>
  </article>`;
}

function render() {
  const list = visibleDeals();
  countEl.textContent = `${list.length} of ${DEALS.length} deals`;
  grid.innerHTML = list.length
    ? list.map(cardHtml).join('')
    : '<p class="empty">No deals match those filters. Loosen the discount or clear the search.</p>';
}

function renderDetail(id) {
  const d = DEALS.find((x) => x.id === id);
  if (!d) { detail.hidden = true; grid.hidden = false; return; }
  const sig = signalFor(d);
  grid.hidden = true;
  detail.hidden = false;
  detail.innerHTML = `
    <a class="back" href="#/">← All deals</a>
    <div class="detail-card">
      <div class="card-top"><span class="store">${d.store}</span><span class="signal ${sig.cls}">${sig.label}</span></div>
      <h2>${d.name}</h2>
      <p class="category">${d.category} · at ${d.store}</p>
      <p class="prices big"><strong class="sale">${money(d.sale)}</strong>
        <s class="usual">${money(d.usual)}</s><span class="off">−${pct(d)}%</span></p>
      <p class="save">You save ${money(saving(d))} against the usual price.</p>
      <h3>Is it really a deal?</h3>
      <p>${sig.why}</p>
      <p>${d.note}</p>
      <dl class="facts">
        <div><dt>Sale price</dt><dd>${money(d.sale)}</dd></div>
        <div><dt>Usual price</dt><dd>${money(d.usual)}</dd></div>
        <div><dt>Discount</dt><dd>${pct(d)}% (${money(saving(d))} off)</dd></div>
        <div><dt>Price checked</dt><dd>${CHECKED_AT}</dd></div>
        <div><dt>Read from</dt><dd>${d.source}</dd></div>
        <div><dt>Store</dt><dd>${d.store}</dd></div>
      </dl>
      <a class="btn" href="${d.link}" target="_blank" rel="noopener">View at ${d.store}</a>
    </div>`;
  window.scrollTo(0, 0);
}

function route() {
  const m = location.hash.match(/^#\/deal\/(.+)$/);
  if (m) renderDetail(m[1]);
  else { detail.hidden = true; grid.hidden = false; render(); }
}

searchEl.addEventListener('input', () => { state.query = searchEl.value; render(); });
minDiscountEl.addEventListener('change', () => { state.minDiscount = Number(minDiscountEl.value); render(); });
sortEl.addEventListener('change', () => { state.sort = sortEl.value; render(); });
window.addEventListener('hashchange', route);

chipRow('category-chips', ['All', ...new Set(DEALS.map((d) => d.category))], 'category');
chipRow('store-chips', ['All', ...new Set(DEALS.map((d) => d.store))], 'store');
renderStats();
route();
