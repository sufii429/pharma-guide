/* Pharma Guide: single-page app logic.
   Data comes from data.js (var DATA, var CATEGORY_OF, CATEGORY_ORDER,
   MOST_SEARCHED). No em dashes are used anywhere in this file. */

var SEC_ORDER = ['Drug Class', 'Indications', 'Contraindications', 'Dosage & Administration', 'Adverse Effects', 'Warnings & Precautions'];
var state = { q: '', cat: '' };

/* FIX 1 (SEO audit, Dec 2026): per-slug keyword overrides, kept in sync
   with tools/generate-static-pages.js SEO_OVERRIDES so the SPA detail
   view shows the same title, description and H1 as the static page.
   Prices in the descriptions are copied from data.js, never invented. */
var SEO_OVERRIDES = {
  'ferric-carboxymaltose-iron-as-ferric-carboxymaltose': {
    title: 'Baromalt Price in Pakistan | Pharma Guide',
    h1: 'Ferric Carboxymaltose Price in Pakistan (iron as ferric carboxymaltose)',
    desc: 'Baromalt price in Pakistan: Rs 4,585 for the 500mg/10ml injection. Ferric carboxymaltose brands Baromalt, Ferinject and Injecfer, with packs and prices.'
  },
  'phloroglucinol-trimethylphloroglucinol': {
    title: 'Spasrid Price in Pakistan | Pharma Guide',
    h1: 'Spasrid Price in Pakistan (Phloroglucinol + Trimethylphloroglucinol)',
    desc: 'Spasrid price in Pakistan: Tab Rs 450, Inj Rs 480. Phloroglucinol + Trimethylphloroglucinol brands, packs and prices with source labels.'
  },
  'iron-sucrose-complex': {
    title: 'Ivefer Price in Pakistan | Pharma Guide',
    h1: 'Ivefer Price in Pakistan (Iron Sucrose Complex)',
    desc: 'Ivefer price in Pakistan: Rs 2,250 for the 100mg/5ml injection, 5 ampoules. Iron Sucrose Complex brands, packs and prices.'
  },
  'montelukast-sodium': {
    title: 'Montelukast Price in Pakistan | Pharma Guide',
    h1: 'Montelukast Price in Pakistan (Montelukast Sodium)',
    desc: 'Montelukast price in Pakistan: Aerokast 10mg Rs 480. Uses, dosage, side effects and brands, with packs and prices.'
  },
  'drotaverine-hydrochloride': {
    title: 'Drotaverine Price in Pakistan | Pharma Guide',
    h1: 'Drotaverine Price in Pakistan (Drotaverine Hydrochloride)',
    desc: 'Drotaverine price in Pakistan: Relispa Tab Rs 235.30. Uses, dosage, side effects and brands, with packs and prices.'
  },
  'semaglutide': {
    title: 'Semaglutide Price in Pakistan | Pharma Guide',
    h1: 'Semaglutide Price in Pakistan',
    desc: 'Semaglutide price in Pakistan: Semavi 3mg Rs 1,800, 7mg Rs 3,300. Uses, dosage, side effects and brands, with packs and prices.'
  }
};
function seoOf(g) { return SEO_OVERRIDES[g.slug] || null; }

function catOf(g) { return CATEGORY_OF[g.slug] || 'Other'; }

var bySlug = {};
DATA.generics.forEach(function (g) { bySlug[g.slug] = g; });

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function fmt(n) {
  if (n == null) return 'Price on request';
  return 'Rs ' + Number(n).toLocaleString('en-PK', { minimumFractionDigits: (n % 1 ? 2 : 0), maximumFractionDigits: 2 });
}
function badge(label) {
  var cls = label === 'DRAP-verified' ? 'badge-drap'
    : label === 'Market price' ? 'badge-market'
    : label === 'Discontinued' ? 'badge-disc'
    : label === 'To be confirmed' ? 'badge-flag'
    : 'badge-derived';
  return '<span class="badge ' + cls + '">' + esc(label) + '</span>';
}
function shortNote(s) {
  /* Explicit per-SKU short note in data.js wins over the heuristics
     below (e.g. Seven Seas, where DVAGO appears in the note only as a
     recheck figure, not as the price source). Keep in sync with the
     generator in tools/generate-static-pages.js. */
  if (s.price_info.note_short) return s.price_info.note_short;
  var lab = s.price_info.label, n = s.price_info.note || '';
  if (lab === 'DRAP-verified') return 'Price from the DRAP price list.';
  if (lab === 'Market price') {
    if (/Printed MRP|Pack confirmed/.test(n)) return 'Printed MRP confirmed from the pack.';
    if (/DVAGO/.test(n)) return 'Market price, listed on DVAGO.';
    if (/company/i.test(n)) return 'Company / market price, not on the DRAP price list.';
    return 'Market price, from a named pharmacy or market source.';
  }
  if (lab === 'Derived (not verified)') return 'Not on DRAP price list, derived figure, not verified.';
  if (lab === 'To be confirmed') return 'Price to be confirmed, sources differ.';
  if (lab === 'Discontinued') return 'Discontinued, shown for reference only.';
  return '';
}
function brandsOf(g) {
  var seen = {}, out = [];
  g.skus.forEach(function (s) { if (!seen[s.brand]) { seen[s.brand] = 1; out.push(s.brand); } });
  return out;
}
function cheapestSku(g) {
  var best = null;
  g.skus.forEach(function (s) {
    if (s.price_info.price != null && (best === null || s.price_info.price < best.price_info.price)) best = s;
  });
  return best || g.skus[0];
}
function minPrice(g) {
  var ps = g.skus.map(function (s) { return s.price_info.price; }).filter(function (x) { return x != null; });
  return ps.length ? Math.min.apply(null, ps) : null;
}
function mfrOf(s) { return s.manufacturer || 'Barrett Hodgson'; }
function mfrsOf(g) {
  var seen = {}, out = [];
  g.skus.forEach(function (s) { var m = mfrOf(s); if (!seen[m]) { seen[m] = 1; out.push(m); } });
  return out;
}
function photosOf(s) { return s.photos || []; }
function urduKeyOf(sections) {
  for (var k in sections) { if (/[؀-ۿ]/.test(k)) return k; }
  return null;
}

/* Combined update (2026-12-11): two views, per-unit price, cheapest
   badge, price comparison table, quick dose, cautions, specialty
   detailing, WhatsApp share and pin. Approved Azithromycin sample
   design. Content fields in data.js: quickDose, indicationLine,
   urduLine, cautions, specialtyDetailing. Pages without content keep
   the clean visitor layout plus the comparison table, no empty boxes.
   Keep per-unit logic in sync with deploy/app.js. */
function formFamily(form) {
  var f = String(form || '').toLowerCase();
  if (/eye drops|ophthalmic/.test(f) && !/ointment/.test(f)) return 'Eye drops';
  if (/eye ointment|lubricating eye/.test(f)) return 'Eye ointment';
  if (/ear drops/.test(f)) return 'Ear drops';
  if (/vaginal tablet/.test(f)) return 'Vaginal tablet';
  if (/tablet/.test(f)) return 'Tablet';
  if (/capsule|softgel/.test(f)) return 'Capsule';
  if (/sachet/.test(f)) return 'Sachet';
  if (/suspension/.test(f)) return 'Suspension';
  if (/syrup/.test(f)) return 'Syrup';
  if (/infusion/.test(f)) return 'Infusion';
  if (/injection|lyophilis/.test(f)) return 'Injection';
  if (/cream/.test(f)) return 'Cream';
  if (/ointment/.test(f)) return 'Ointment';
  if (/gel|jelly/.test(f)) return 'Gel';
  if (/drops/.test(f)) return 'Drops';
  if (/solution|liquid/.test(f)) return 'Solution';
  return String(form || 'Pack');
}
function strengthKey(s) {
  return String(s.strength || '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}
function groupKey(s) { return strengthKey(s) + '|' + formFamily(s.form).toLowerCase(); }
function groupLabel(s) {
  var st = String(s.strength || '').replace(/\s*\(chewable\)/i, '').trim();
  return (st ? st + ' ' : '') + formFamily(s.form);
}
/* Pack units for per-unit price. Returns {units, noun, show} or null
   when the pack size is not stated clearly enough to divide. */
function packUnits(s) {
  var pack = String(s.pack || '').trim();
  var form = String(s.form || '').toLowerCase();
  if (!pack) return null;
  var fam = formFamily(s.form);
  var noun = fam === 'Tablet' || fam === 'Vaginal tablet' ? 'tablet'
    : fam === 'Capsule' ? 'capsule'
    : fam === 'Sachet' ? 'sachet'
    : /amp/.test(pack.toLowerCase() + ' ' + form) ? 'ampoule'
    : /vial/.test(pack.toLowerCase()) ? 'vial'
    : fam === 'Injection' || fam === 'Infusion' ? 'injection'
    : 'unit';
  var m;
  /* 5's (5 amp x 5ml), 6's (4ml amp), 25s (25 ampoules): leading count */
  m = pack.match(/^(\d+)\s*(?:'s|s)?\s*\(/i);
  if (m) return { units: Number(m[1]), noun: noun, show: Number(m[1]) > 1 };
  /* 3x10's, 2x7's, 1x10's, 10X10, 3x10: strips of tablets/capsules.
     Only when no ml/gm follows, so 5 x 2ml stays an ampoule count. */
  m = pack.match(/^(\d+)\s*x\s*(\d+)\s*(?:'s|s)?$/i);
  if (m) return { units: Number(m[1]) * Number(m[2]), noun: noun, show: true };
  /* 5 x 2ml, 5x4ml, 5 x 3ml: ampoules of a stated volume */
  m = pack.match(/^(\d+)\s*x\s*[\d.]+\s*ml$/i);
  if (m) return { units: Number(m[1]), noun: 'ampoule', show: Number(m[1]) > 1 };
  /* 1 (5x2ml): count inside the bracket */
  m = pack.match(/\((\d+)\s*x\s*[\d.]+\s*ml\)/i);
  if (m) return { units: Number(m[1]), noun: 'ampoule', show: Number(m[1]) > 1 };
  /* Liquids and topicals by volume or weight */
  m = pack.match(/^(\d+(?:\.\d+)?)\s*ml$/i);
  if (m) return { units: Number(m[1]), noun: 'ml', show: true };
  m = pack.match(/^(\d+(?:\.\d+)?)\s*(?:gm|g)(?:\s+tube)?$/i);
  if (m) return { units: Number(m[1]), noun: 'gram', show: true };
  m = pack.match(/^(\d+(?:\.\d+)?)\s*(?:gm|g)\s*\(/i);
  if (m) return { units: Number(m[1]), noun: 'gram', show: true };
  /* Plain counts: 10's, 10s, 1's, 1, 1 vial, 2ml vial (single vial) */
  m = pack.match(/^(\d+)\s*(?:'s|s)?(?:\s+vial)?$/i);
  if (m) return { units: Number(m[1]), noun: noun, show: Number(m[1]) > 1 };
  m = pack.match(/^(\d+)\s+vial\b/i);
  if (m) return { units: Number(m[1]), noun: 'vial', show: Number(m[1]) > 1 };
  m = pack.match(/^[\d.]+\s*ml\s+vial$/i);
  if (m) return { units: 1, noun: 'vial', show: false };
  if (/^1\s+bottle$/i.test(pack)) return { units: 1, noun: 'bottle', show: false };
  return null;
}
function perUnit(s) {
  if (s.price_info.price == null || s.price_info.label === 'Discontinued') return null;
  var pu = packUnits(s);
  if (!pu || !pu.units) return null;
  return { value: s.price_info.price / pu.units, noun: pu.noun, show: pu.show };
}
function perUnitText(s, withBreak) {
  var pu = perUnit(s);
  if (!pu || !pu.show) return '';
  return 'Rs ' + pu.value.toFixed(2) + (withBreak ? '<br>' : ' ') + 'per ' + pu.noun;
}
/* Cheapest within each strength + form group, by per-unit price.
   Badge only when at least two SKUs in the group are comparable. */
function cheapestSet(g) {
  var groups = {};
  g.skus.forEach(function (s, i) {
    /* Cheapest is a claim: only DRAP-verified or market prices compete.
       Derived and to-be-confirmed figures never carry the badge. */
    if (s.price_info.label !== 'DRAP-verified' && s.price_info.label !== 'Market price') return;
    var pu = perUnit(s);
    if (!pu) return;
    var k = groupKey(s);
    (groups[k] = groups[k] || []).push({ i: i, v: pu.value });
  });
  var out = {};
  Object.keys(groups).forEach(function (k) {
    var arr = groups[k];
    if (arr.length < 2) return;
    var best = arr.slice().sort(function (a, b) { return a.v - b.v; })[0];
    out[best.i] = true;
  });
  return out;
}
function cheapestBadge(i, set) {
  return set[i] ? ' <span class="badge badge-cheapest">Cheapest</span>' : '';
}
function comparisonHtml(g) {
  var set = cheapestSet(g);
  var order = [], byGroup = {};
  g.skus.forEach(function (s, i) {
    var k = groupKey(s);
    if (!byGroup[k]) { byGroup[k] = []; order.push(k); }
    byGroup[k].push(i);
  });
  var rows = '';
  order.forEach(function (k) {
    var idx = byGroup[k].slice().sort(function (a, b) {
      var pa = perUnit(g.skus[a]), pb = perUnit(g.skus[b]);
      if (pa && pb) return pa.value - pb.value;
      if (pa) return -1;
      if (pb) return 1;
      return (g.skus[a].price_info.price || 0) - (g.skus[b].price_info.price || 0);
    });
    rows += '<tr class="grp"><td colspan="4">' + esc(groupLabel(g.skus[idx[0]])) + '</td></tr>';
    idx.forEach(function (i) {
      var s = g.skus[i];
      var per = perUnitText(s, true);
      rows += '<tr><td><span class="cmp-brand">' + esc(s.brand) + ' ' + esc(s.strength) + '</span>' + cheapestBadge(i, set)
        + '<span class="cmp-mfr">' + esc(mfrOf(s)) + '</span></td>'
        + '<td>' + esc(s.pack || '') + '</td>'
        + '<td class="num">' + fmt(s.price_info.price) + '</td>'
        + '<td class="num">' + (per || '') + '</td></tr>';
    });
  });
  return '<div class="cmp-wrap rep-only"><table class="cmp">'
    + '<colgroup><col class="c-brand"><col class="c-pack"><col class="c-price"><col class="c-per"></colgroup>'
    + '<thead><tr><th>Brand</th><th>Pack</th><th class="num">Pack price</th><th class="num">Per unit</th></tr></thead><tbody>'
    + rows + '</tbody></table></div>'
    + '<p class="spec-note rep-only">Prices: Pakistan market, in PKR. Cheapest is marked within each strength and form group, by per-unit price.</p>';
}
function shareHref(g) {
  var brands = brandsOf(g);
  var lines = [g.generic + ' (' + brands.join(', ') + ')'];
  if (g.quickDose && g.quickDose.length) {
    lines.push('Quick dose: ' + g.quickDose.slice(0, 2).map(function (r) { return r.label + ': ' + r.value; }).join(' '));
  }
  lines.push('Brands, packs and prices: https://pharma-guide.netlify.app/medicine/' + g.slug + '/');
  return 'https://wa.me/?text=' + encodeURIComponent(lines.join('\n'));
}
function repActionsHtml(g) {
  return '<div class="rep-actions rep-only">'
    + '<a class="btn-share" href="' + esc(shareHref(g)) + '" target="_blank" rel="noopener">Share on WhatsApp</a>'
    + '<button type="button" class="btn-pin" data-pin="' + esc(g.slug) + '" aria-pressed="false">Pin this medicine</button></div>';
}
function repTopHtml(g) {
  var out = '';
  if (g.indicationLine) out += '<p class="ind-line rep-only"><strong>Indications:</strong> ' + esc(g.indicationLine) + '</p>';
  if (g.quickDose && g.quickDose.length) {
    out += '<section class="quick-dose rep-only" aria-label="Quick dose"><h2>Quick dose</h2>'
      + g.quickDose.map(function (r) {
          return '<div class="qd-row"><span class="qd-label">' + esc(r.label) + '</span><span class="qd-value">' + esc(r.value) + '</span></div>';
        }).join('')
      + '<p class="qd-note">For information only. The final dose is the doctor\'s decision.</p></section>';
  }
  if (g.cautions && g.cautions.length) {
    out += '<section class="cautions rep-only" aria-label="Key cautions"><h3>Key cautions</h3><ul>'
      + g.cautions.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></section>';
  }
  out += repActionsHtml(g);
  return out;
}
function specialtyHtml(g) {
  if (!g.specialtyDetailing || !g.specialtyDetailing.length) return '';
  return '<h2 class="section-title rep-only">Detailing by specialty</h2>'
    + '<p class="spec-note rep-only">Label indications only, grouped by the doctor you are visiting. Tap a specialty to open its detailing points.</p>'
    + g.specialtyDetailing.map(function (sp) {
        return '<details class="acc rep-only"><summary>' + esc(sp.specialty) + '</summary><div class="acc-body">'
          + '<p><strong>Indications:</strong> ' + esc(sp.indications) + '</p>'
          + '<p><strong>Detailing:</strong> ' + esc(sp.detailing) + '</p></div></details>';
      }).join('');
}

/* Therapeutic categories + most searched */
function catCounts() {
  var c = {};
  DATA.generics.forEach(function (g) { var k = catOf(g); c[k] = (c[k] || 0) + 1; });
  return c;
}
function syncChips() {
  document.querySelectorAll('[data-cat]').forEach(function (b) {
    b.setAttribute('aria-pressed', b.getAttribute('data-cat') === state.cat ? 'true' : 'false');
  });
}
function selectCategory(cat) {
  state.cat = (state.cat === cat) ? '' : cat;
  renderList();
  if (state.cat) {
    var rs = document.getElementById('resultsSection');
    if (rs) rs.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
(function buildCategoryChips() {
  var counts = catCounts();
  function chip(cat, cls) {
    return '<button class="' + cls + '" type="button" data-cat="' + esc(cat) + '" aria-pressed="false">' + esc(cat) + ' <span class="n">(' + (counts[cat] || 0) + ')</span></button>';
  }
  document.getElementById('catGrid').innerHTML = CATEGORY_ORDER.filter(function (c) { return counts[c]; }).map(function (c) { return chip(c, 'cat-btn'); }).join('');
  document.getElementById('mostRow').innerHTML = MOST_SEARCHED.filter(function (c) { return counts[c]; }).map(function (c) { return chip(c, 'cat-btn'); }).join('');
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]');
    if (!b) return;
    selectCategory(b.getAttribute('data-cat'));
  });
})();

/* Combined update: pharma worker view toggle, remembered on device. */
function setView(v, save) {
  document.body.setAttribute('data-view', v);
  var t = document.getElementById('viewToggle');
  if (t) t.checked = (v === 'rep');
  if (save) { try { localStorage.setItem('pg-view', v); } catch (e) {} }
}
(function viewToggle() {
  var params = new URLSearchParams(location.search);
  var initial = params.get('view');
  if (initial !== 'rep' && initial !== 'visitor') {
    try { initial = localStorage.getItem('pg-view'); } catch (e) { initial = null; }
  }
  setView(initial === 'rep' ? 'rep' : 'visitor', false);
  var toggle = document.getElementById('viewToggle');
  if (toggle) toggle.addEventListener('change', function () {
    setView(toggle.checked ? 'rep' : 'visitor', true);
  });
})();

/* Greeting: the visitor enters their name once; it is kept only in this
   browser (localStorage) so later visits can greet them by name. */
(function greeting() {
  var KEY = 'pharmaGuideName';
  var greet = document.getElementById('greetText'), promptBox = document.getElementById('namePrompt'),
      input = document.getElementById('nameInput'), changeBtn = document.getElementById('changeNameBtn');
  function stored() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function viewStored() { try { return localStorage.getItem('pg-view') || ''; } catch (e) { return ''; } }
  function show() {
    var n = stored();
    if (n) { greet.textContent = 'Hello, ' + n; changeBtn.hidden = false; }
    else { greet.textContent = 'Hello'; changeBtn.hidden = true; }
    promptBox.hidden = !!(n && viewStored());
  }
  function save() {
    var v = input.value.trim();
    if (!v) { input.focus(); return; }
    try { localStorage.setItem(KEY, v); } catch (e) {}
    show();
  }
  function answerView(v) {
    var val = input.value.trim();
    if (val) { try { localStorage.setItem(KEY, val); } catch (e) {} }
    setView(v, true);
    show();
  }
  var fvRep = document.getElementById('fvRep'), fvVisitor = document.getElementById('fvVisitor');
  if (fvRep) fvRep.addEventListener('click', function () { answerView('rep'); });
  if (fvVisitor) fvVisitor.addEventListener('click', function () { answerView('visitor'); });
  document.getElementById('nameSave').addEventListener('click', save);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); save(); } });
  changeBtn.addEventListener('click', function () { input.value = stored(); promptBox.hidden = false; changeBtn.hidden = true; input.focus(); });
  show();
})();

/* Search */
/* Bemari search (Phase 6, 2026-12-11): each generic carries curated
   condition keywords in English, Roman Urdu and Urdu script
   (g.keywords in data.js, traceable to Indications/tclass/category).
   Keyword terms match as whole words or phrases, so ulti does not
   match multivitamin and gas does not match Gastrointestinal. Name
   fields match by word prefix, so para still finds paracetamol. */
function normQ(q) { return q.toLowerCase().replace(/\s+/g, ' ').trim(); }
function matches(g) {
  if (state.cat && catOf(g) !== state.cat) return false;
  if (!state.q) return true;
  var q = normQ(state.q);
  var kws = g.keywords || [];
  /* Filler words are stripped for keyword matching, so bukhar ki dawa
     matches the bukhar term, while gala dard stays a gala dard search
     and plain dard does not pull in compound terms. */
  var qCore = q.split(' ').filter(function (w) {
    return ['ki', 'ka', 'ke', 'dawa', 'medicine', 'tablet', 'sharbat', 'syrup', 'price', 'qeemat'].indexOf(w) === -1;
  }).join(' ');
  for (var i = 0; i < kws.length; i++) {
    var term = normQ(kws[i]);
    if (term === q || term === qCore) return true;
  }
  if (normQ(catOf(g)) === q) return true;
  var hay = (g.generic + ' ' + g.tclass + ' ' + brandsOf(g).join(' ') + ' ' + g.skus.map(function (s) { return s.brand + ' ' + s.strength + ' ' + s.form; }).join(' ')).toLowerCase();
  if (q.indexOf(' ') !== -1) return hay.indexOf(q) !== -1;
  var words = hay.split(/[^a-z0-9]+/).filter(function (w) { return w; });
  return words.some(function (w) { return q.length < 4 ? w === q : w.indexOf(q) === 0; });
}
function renderList() {
  var rs = document.getElementById('resultsSection');
  var ms = document.getElementById('mostSection'), cs = document.getElementById('catSection');
  syncChips();
  if (!state.q && !state.cat) { rs.hidden = true; if (ms) ms.hidden = false; if (cs) cs.hidden = false; return; }
  rs.hidden = false;
  if (ms) ms.hidden = true; if (cs) cs.hidden = true;
  var list = DATA.generics.filter(matches);
  var html = list.map(function (g) {
    var brands = brandsOf(g);
    return '<section class="card"><h3><a href="/medicine/' + g.slug + '/">' + esc(g.generic) + '</a></h3>'
      + '<div class="brands">' + brands.map(function (b) { return '<span class="chip">' + esc(b) + '</span>'; }).join('') + '</div>'
      + '<div class="meta">' + esc(g.tclass) + ' | ' + esc(catOf(g)) + ' | ' + g.skus.length + ' pack' + (g.skus.length > 1 ? 's' : '') + '</div>'
      + '<div class="price-line">From <b>' + fmt(minPrice(g)) + '</b> ' + badge(cheapestSku(g).price_info.label) + '</div>'
      + '<a class="open-link" href="/medicine/' + g.slug + '/">View brands, prices and summary</a></section>';
  }).join('');
  document.getElementById('cards').innerHTML = html;
  document.getElementById('emptyBox').hidden = list.length > 0;
  var countText = list.length + ' result' + (list.length === 1 ? '' : 's') + (state.cat ? (' in ' + state.cat) : '') + (state.q ? (' for \u201C' + state.q + '\u201D') : '');
  if (/^(hamal|pregnancy|pregnant|\u062d\u0645\u0644)$/.test(normQ(state.q))) {
    countText += '. Listing here does not mean a medicine is safe in pregnancy. Ask your doctor.';
  }
  document.getElementById('resultCount').textContent = countText;
  document.getElementById('listTitle').textContent = state.cat ? state.cat : 'Search results';
}

var qInput = document.getElementById('q');
qInput.addEventListener('input', function () { state.q = qInput.value.trim(); renderList(); });
document.getElementById('searchForm').addEventListener('submit', function (e) {
  e.preventDefault();
  state.q = qInput.value.trim();
  renderList();
  var rs = document.getElementById('resultsSection');
  if (rs && !rs.hidden) rs.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
document.getElementById('clearBtn').addEventListener('click', function () {
  qInput.value = ''; state.q = ''; state.cat = ''; renderList(); qInput.focus();
});

/* Summary markdown: the source uses *bold* / *italic* markers; render
   them, never show raw asterisks. */
function mdInline(t) {
  var h = esc(t);
  h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  h = h.replace(/\*([^*]+)\*/g, function (mm, inner) {
    return /:\s*$/.test(inner) || inner.length > 42 ? '<strong>' + inner + '</strong>' : '<em>' + inner + '</em>';
  });
  h = h.replace(/\*/g, '');
  return h;
}
function splitItems(body) {
  return body.split(/;\s*/).map(function (x) { return x.trim().replace(/\.$/, ''); }).filter(function (x) { return x; });
}
function mdHtml(text) {
  var blocks = String(text || '').split(/\n{2,}/);
  return blocks.map(function (block) {
    var lines = block.split(/\n/).map(function (x) { return x.trim(); }).filter(function (x) { return x; });
    var isList = lines.length > 0 && lines.every(function (x) { return /^[-•]/.test(x); });
    if (isList) return '<ul>' + lines.map(function (x) { return '<li>' + mdInline(x.replace(/^[-•]\s*/, '')) + '</li>'; }).join('') + '</ul>';
    return '<p>' + lines.map(function (x) { return mdInline(x.replace(/^[-•]\s*/, '')); }).join('<br>') + '</p>';
  }).join('');
}
/* Split a labelled dosage segment into Dose | Frequency/Notes without
   changing any wording. */
function splitDose(body) {
  var b = body.trim().replace(/\.$/, '');
  var fm = b.match(/\b(q\d+(?:\s*[-–]\s*\d+)?\s*h(?:ours?)?|q\d+(?:\s*[-–]\s*\d+)?h|once daily|twice daily|three times daily|once a day|every\s+[^,;.]+|single\s+(?:\d|dose)[^,;.]*|daily\b[^,;.]*)/i);
  if (fm && fm.index > 0) {
    var dose = b.slice(0, fm.index).trim().replace(/[,\s]+$/, '');
    var freq = (fm[0] + b.slice(fm.index + fm[0].length)).trim();
    if (dose) return [mdInline(dose), mdInline(freq)];
  }
  var cut = b.search(/[;.]\s/);
  if (cut > 0) return [mdInline(b.slice(0, cut).trim()), mdInline(b.slice(cut + 1).trim().replace(/^[;.]\s*/, ''))];
  return [mdInline(b), '–'];
}
function doseTable(rows) {
  if (!rows.length) return '';
  return '<table class="dose-table"><thead><tr><th>Indication</th><th>Dose</th><th>Frequency / Notes</th></tr></thead><tbody>'
    + rows.map(function (r) {
        var d = splitDose(r[1]);
        return '<tr><td>' + mdInline(r[0]) + '</td><td>' + d[0] + '</td><td>' + d[1] + '</td></tr>';
      }).join('')
    + '</tbody></table>';
}
function sentenceList(text) {
  var parts = String(text).split(/(?<=[.;])\s+(?=[A-Z0-9(])/).map(function (x) { return x.trim(); }).filter(function (x) { return x; });
  if (parts.length < 2) return mdHtml(text);
  return '<ul class="clean-list">' + parts.map(function (x) { return '<li>' + mdInline(x.replace(/^[-•]\s*/, '')) + '</li>'; }).join('') + '</ul>';
}
function renderDosage(text) {
  var t = String(text || '').trim().replace(/^[-•]\s*/, '');
  var re = /\*([^*]+?):\*\s*/g, marks = [], mm;
  while ((mm = re.exec(t)) !== null) marks.push({ label: mm[1].trim(), start: mm.index, bodyStart: re.lastIndex });
  if (marks.length < 2) return sentenceList(t);
  var out = '';
  var preamble = t.slice(0, marks[0].start).trim();
  if (preamble) out += '<p class="dose-intro">' + mdInline(preamble) + '</p>';
  var main = [], paed = [], renal = [], prep = [];
  marks.forEach(function (mk, i) {
    var body = t.slice(mk.bodyStart, i + 1 < marks.length ? marks[i + 1].start : t.length).trim();
    var low = mk.label.toLowerCase();
    if (/prepar|reconstit|administ/.test(low)) prep.push(body);
    else if (/paediatric|pediatric|children|child\b/.test(low)) paed.push([mk.label, body]);
    else if (/renal|dialysis|creatinine|hepatic|elderly|pregnan|lactat/.test(low)) renal.push([mk.label, body]);
    else main.push([mk.label, body]);
  });
  if (main.length) out += doseTable(main);
  if (paed.length) out += '<h4 class="dose-sub">Paediatric dosing</h4>' + doseTable(paed);
  renal.forEach(function (r) {
    out += '<h4 class="dose-sub">' + mdInline(r[0]) + '</h4>';
    var body = r[1];
    if (/Clcr|CrCl/i.test(body)) {
      var intro = body.split(/(?=Clcr|CrCl)/i)[0].trim();
      if (intro && !/^(Clcr|CrCl)/i.test(intro)) out += '<p>' + mdInline(intro) + '</p>';
      var chunks = body.split(/(?=Clcr\s|CrCl\s)/i).filter(function (x) { return /^(Clcr|CrCl)/i.test(x.trim()); });
      var rows = chunks.map(function (c) {
        var ci = c.indexOf(':');
        if (ci > 0) return [c.slice(0, ci).trim(), c.slice(ci + 1).trim()];
        return [r[0], c.trim()];
      });
      if (rows.length) { out += doseTable(rows); return; }
    }
    out += sentenceList(body);
  });
  prep.forEach(function (body) { out += '<h4 class="dose-sub">Preparation / Administration</h4>' + sentenceList(body); });
  return out;
}
function renderAdverse(text) {
  var t = String(text || '').trim().replace(/^[-•]\s*/, '');
  var re = /\*([^*]+?):\*\s*/g, marks = [], mm;
  while ((mm = re.exec(t)) !== null) {
    if (/common|serious|paediatric|pediatric/i.test(mm[1])) marks.push({ label: mm[1].trim(), start: mm.index, bodyStart: re.lastIndex });
  }
  if (!marks.length) return sentenceList(t);
  var out = '';
  var pre = t.slice(0, marks[0].start).trim();
  if (pre) out += mdHtml(pre);
  marks.forEach(function (mk, i) {
    var body = t.slice(mk.bodyStart, i + 1 < marks.length ? marks[i + 1].start : t.length).trim().replace(/\.$/, '');
    var items = splitItems(body);
    out += '<div class="adv-group"><h4>' + mdInline(mk.label) + '</h4><ul>'
      + items.map(function (x) { return '<li>' + mdInline(x) + '</li>'; }).join('') + '</ul></div>';
  });
  return out;
}
function renderSection(sec, txt) {
  if (sec === 'Dosage & Administration') return renderDosage(txt);
  if (sec === 'Adverse Effects') return renderAdverse(txt);
  return mdHtml(txt);
}

/* Detail view */
function renderDetail(g) {
  var brands = brandsOf(g);
  var cheapSet = cheapestSet(g);
  var rows = g.skus.map(function (s, si) {
    var ph = photosOf(s);
    var photoHtml = ph.length
      ? '<div class="pack-thumb"><button type="button" data-photo="' + si + '" aria-label="View pack photo of ' + esc(s.brand) + ' ' + esc(s.strength) + '"><img src="' + esc(ph[0]) + '" alt="Pack photo of ' + esc(s.brand) + ' ' + esc(s.strength) + '" loading="lazy"></button>' + (ph.length > 1 ? '<span class="pack-more">' + ph.length + ' photos</span>' : '') + '</div>'
      : '<div class="pack-thumb"><div class="pack-soon">Pack photo coming soon</div></div>';
    return '<div class="sku-row">' + photoHtml
      + '<div class="sku-main"><div class="sku-top"><span class="sku-brand">' + esc(s.brand) + ' ' + esc(s.strength) + '</span>'
      + '<span class="sku-meta">' + esc(s.form) + ' &middot; ' + esc(s.pack) + '</span>'
      + '<span class="sku-price">' + fmt(s.price_info.price) + ' ' + badge(s.price_info.label) + cheapestBadge(si, cheapSet)
      + (perUnitText(s, false) ? '<span class="per-unit">' + perUnitText(s, false) + '</span>' : '') + '</span></div>'
      + '<div class="sku-mfr">' + esc(mfrOf(s)) + '</div>'
      + '<span class="sku-note">' + esc(shortNote(s)) + '</span></div></div>';
  }).join('');
  var mfrs = mfrsOf(g);
  var ov = seoOf(g);
  var html = '<a class="back-link" href="#/">&larr; Back to search</a>'
    + '<div class="detail-head"><h1>' + esc(ov ? ov.h1 : g.generic) + '</h1><div class="tclass">' + esc(g.tclass) + ' | ' + esc(catOf(g)) + '</div><p class="mfr-line">' + (mfrs.length > 1 ? 'Manufacturers: ' : 'Manufacturer: ') + esc(mfrs.join(' · ')) + '</p></div>'
    + (g.urduLine ? '<p class="urdu-line" dir="rtl" lang="ur">' + esc(g.urduLine) + '</p>' : '')
    + (g.indicationLine ? '<p class="uses-line visitor-only"><strong>What it is used for:</strong> ' + esc(g.indicationLine) + '</p>' : '')
    + repTopHtml(g)
    + '<h2 class="section-title">Brands, packs and prices</h2>'
    + '<p class="price-note">Prices: Pakistan market, in PKR.</p>'
    + '<div class="sku-list">' + rows + '</div>'
    + comparisonHtml(g);
  if (g.flags && g.flags.length) {
    html += '<div class="flag-box"><h2>To be confirmed</h2><ul>' + g.flags.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>';
  }
  html += specialtyHtml(g);
  if (g.summary && g.summary.sections) {
    html += '<h2 class="section-title">Clinical summary</h2>';
    var firstDone = false;
    var uk = urduKeyOf(g.summary.sections);
    var order = SEC_ORDER.slice();
    if (uk) order.splice(2, 0, uk);
    order.forEach(function (sec) {
      var txt = g.summary.sections[sec];
      if (txt) {
        var isUrdu = sec === uk;
        html += '<details class="acc' + (isUrdu ? ' acc-urdu' : '') + '"' + (firstDone ? '' : ' open') + '><summary>' + (isUrdu ? '<span lang="ur">' + esc(sec) + '</span>' : esc(sec)) + '</summary><div class="acc-body' + (isUrdu ? ' urdu-body' : '') + '"' + (isUrdu ? ' dir="rtl" lang="ur"' : '') + '>' + renderSection(sec, txt) + '</div></details>';
        firstDone = true;
      }
    });
    if (g.summary.source) html += '<p class="source-line">Source: ' + esc(g.summary.source) + '</p>';
  } else {
    html += '<div class="empty"><strong>Clinical summary to be confirmed.</strong><p>No verified summary is available for this generic yet.</p></div>';
  }
  html += '<p class="source-line">General information only, not medical advice. Prices: Pakistan market prices in PKR, DRAP-verified where labelled; others are market prices or derived figures, so verify with your distributor.</p>';
  var dv = document.getElementById('detailView');
  dv.innerHTML = html;
  dv.hidden = false;
  dv.querySelectorAll('[data-pin]').forEach(function (pin) {
    var slug = pin.getAttribute('data-pin');
    function pins() { try { return JSON.parse(localStorage.getItem('pg-pins') || '[]'); } catch (e) { return []; } }
    function paint() {
      var on = pins().indexOf(slug) !== -1;
      pin.setAttribute('aria-pressed', on ? 'true' : 'false');
      pin.textContent = on ? 'Pinned' : 'Pin this medicine';
    }
    paint();
    pin.addEventListener('click', function () {
      var list = pins(), i = list.indexOf(slug);
      if (i === -1) list.push(slug); else list.splice(i, 1);
      try { localStorage.setItem('pg-pins', JSON.stringify(list)); } catch (e) {}
      paint();
    });
  });
  dv.querySelectorAll('[data-photo]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var s = g.skus[Number(btn.getAttribute('data-photo'))];
      var ph = photosOf(s);
      if (!ph.length) return;
      openLightbox(ph, s.brand + ' ' + s.strength + ' (pack photo)');
    });
  });
  document.getElementById('homeView').hidden = true;
  document.title = ov ? ov.title : g.generic + ': Uses, Dosage, Side Effects, Brands & Price | Pharma Guide';
  var meta = document.querySelector('meta[name="description"]');
  meta.setAttribute('content', ov ? ov.desc : g.generic + ' (' + brands.join(', ') + '): uses, indications, dosage, side effects and warnings, plus packs and prices with source labels. Pharma Guide.');
  var ld = {
    "@context": "https://schema.org", "@type": "Drug", "name": g.generic, "alternateName": brands,
    "dosageForm": Array.from(new Set(g.skus.map(function (s) { return s.form; }))),
    "activeIngredient": g.generic,
    "manufacturer": mfrs.map(function (mn) { return { "@type": "Organization", "name": mn }; }),
    "offers": g.skus.map(function (s) { return { "@type": "Offer", "name": s.brand + " " + s.strength + " " + s.pack, "price": s.price_info.price, "priceCurrency": "PKR" }; })
  };
  document.getElementById('ldDetail').textContent = JSON.stringify(ld);
  window.scrollTo(0, 0);
}
var HOME_LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "name": "Pharma Guide", "url": "https://pharma-guide.netlify.app/", "description": "Search any medicine by brand or generic name: uses, dosage, side effects, brands and prices." },
    { "@type": "Organization", "name": "Pharma Guide", "url": "https://pharma-guide.netlify.app/", "description": "Pharma Guide: an independent medicines reference." }
  ]
};
function renderHome() {
  document.getElementById('detailView').hidden = true;
  document.getElementById('homeView').hidden = false;
  document.title = 'Pharma Guide | Medicine Uses, Dosage, Side Effects, Brands & Prices';
  document.getElementById('ldDetail').textContent = JSON.stringify(HOME_LD);
}
function route() {
  var h = location.hash || '#/';
  var m = h.match(/^#\/medicine\/(.+)$/);
  if (m && bySlug[decodeURIComponent(m[1])]) {
    /* Legacy hash URL: send the visitor to the real static page. */
    location.replace('/medicine/' + decodeURIComponent(m[1]) + '/');
    return;
  }
  renderHome();
}
window.addEventListener('hashchange', route);

/* Deep link query: index.html#/?q=baromalt or /?q=baromalt (the static
   medicine pages submit their search form here). */
(function () {
  var m = (location.hash || '').match(/[?&]q=([^&]+)/);
  if (!m) m = (location.search || '').match(/[?&]q=([^&]+)/);
  if (m) { qInput.value = decodeURIComponent(m[1].replace(/\+/g, ' ')); state.q = qInput.value.trim(); }
})();
renderList();
route();
if (state.q) {
  var rsDeep = document.getElementById('resultsSection');
  if (rsDeep && !rsDeep.hidden) rsDeep.scrollIntoView();
}

/* Pack photo lightbox */
var lightbox = document.getElementById('lightbox'), lightboxImg = document.getElementById('lightboxImg'), lightboxCap = document.getElementById('lightboxCap');
var lbPhotos = [], lbIdx = 0, lbCap = '';
function showLb() {
  lightboxImg.src = lbPhotos[lbIdx];
  lightboxImg.alt = lbCap;
  lightboxCap.textContent = lbCap + (lbPhotos.length > 1 ? ', photo ' + (lbIdx + 1) + ' of ' + lbPhotos.length + ', tap the photo for the next one.' : '');
}
function openLightbox(photos, cap) {
  lbPhotos = photos; lbIdx = 0; lbCap = cap;
  showLb();
  lightbox.hidden = false;
  document.getElementById('lightboxClose').focus();
}
lightboxImg.addEventListener('click', function () { if (lbPhotos.length > 1) { lbIdx = (lbIdx + 1) % lbPhotos.length; showLb(); } });
function closeLightbox() { lightbox.hidden = true; lightboxImg.removeAttribute('src'); }
document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lightbox.hidden) closeLightbox(); });

/* PWA install */
var deferredPrompt = null;
window.addEventListener('beforeinstallprompt', function (e) {
  e.preventDefault();
  deferredPrompt = e;
  document.getElementById('installBtn').hidden = false;
  document.getElementById('installNote').hidden = true;
});
document.getElementById('installBtn').addEventListener('click', function () {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(function () {
    deferredPrompt = null;
    document.getElementById('installBtn').hidden = true;
  });
});
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  });
}
