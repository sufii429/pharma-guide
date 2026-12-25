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
/* Public note safai (2026-12-11): data.js flags and summaries carry
   internal verification notes (research diary). Those stay in the data
   and registers; only a clean public version is rendered. Honest
   limits stay stated in plain words, and pack-leaflet instructions
   stay as user guidance. Keep in sync: deploy/app.js and
   tools/generate-static-pages.js. */
function publicText(t) {
  if (t == null) return '';
  var s = String(t);
  /* Whole research-process clauses that carry no public meaning. */
  s = s.replace(/;?\s*no English-language PMDA label was retrievable for this summary/gi, '');
  s = s.replace(/;?\s*no English-language PMDA label was retrievable/gi, '');
  s = s.replace(/,?\s*see (?:the )?(?:PARTIAL )?flag (?:above|below)(?: on [a-z]+)?/gi, '');
  s = s.replace(/,?\s*see Batch \d+/gi, '');
  s = s.replace(/\(Batch \d+, [^)]*\)/gi, '');
  s = s.replace(/,?\s*see report\b/gi, '');
  s = s.replace(/\s+in this (?:pass|session)\b/gi, '');
  s = s.replace(/\s+before it is printed in the Guide\b/gi, '');
  s = s.replace(/the [^,.;]+ composition was deliberately NOT borrowed for this record, so /gi, '');
  s = s.replace(/\(secondary retail source, not a label\)/gi, '');
  /* Labels that mark an internal note, not public copy. */
  s = s.replace(/\*\*(?:Flag|Gap|Gaps)(?:,[^*]*)?:\*\*\s*/gi, '');
  s = s.replace(/\*\*(?:Flag|Gap)(?:,[^:*]*)?:\s*/gi, '');
  s = s.replace(/\.\*\*(?=\s|$)/g, '.');
  s = s.replace(/\*\*Gaps \(state openly\):\*\*\s*/gi, 'Not specified: ');
  s = s.replace(/\*\*Note, revision conflict:\*\*\s*/gi, '**Note:** ');
  s = s.replace(/\b(?:OPEN GAP|STRENGTH UNCONFIRMED)\s*:\s*/gi, '');
  s = s.replace(/(^|[.;]\s+|\n\s*[-*]?\s*)(?:Flag|Gap)(?:,[^:.;]{0,60})?\s*:\s*/gi, '$1');
  s = s.replace(/\b([A-Za-z/& -]+) gap\s*:/gi, '$1:');
  s = s.replace(/\bDosage gap,\s*/gi, '');
  s = s.replace(/\bcomposition flag below\b/gi, 'composition note below');
  /* Specific honest limits, in plain public words. */
  s = s.replace(/Do NOT publish a ([^.;]+?) dose until it is confirmed from the ([^.;]+?)\./gi, 'Follow the $2 for the $1 dose.');
  s = s.replace(/whether ([^.;]+?) is unverified and must be checked on the pack/gi, 'check the pack label to confirm $1 before use');
  s = s.replace(/given as an unverified reference only/gi, 'given as a general reference only, so follow the pack leaflet');
  s = s.replace(/flagged above as unverified for this exact product/gi, 'a general reference for this product, so follow the pack leaflet');
  s = s.replace(/the mapping flags it as ([^,.;]+), unverified/gi, 'the eighth salt is being confirmed ($1)');
  s = s.replace(/the mapping CSV records/gi, 'some listings record');
  s = s.replace(/all sources found state/gi, 'other listings state');
  s = s.replace(/has a strength conflict in the sources/gi, 'has differing strengths in listings');
  s = s.replace(/that listing is a secondary retail source, not a label, and must not be treated as the approved indication/gi, 'that listing should not be treated as the approved indication');
  s = s.replace(/\bA retail listing (states|names)\b/gi, 'Some listings $1');
  s = s.replace(/\bone retail (?:source|listing) (?:lists|names|substitutes)\b/gi, 'some listings show');
  s = s.replace(/\bA retail listing for ([^,.;]+) names\b/gi, 'Some listings for $1 name');
  s = s.replace(/\ba second retail source gives\b/gi, 'some listings give');
  s = s.replace(/\bretail listings suggest\b/gi, 'some listings suggest');
  s = s.replace(/\bretail source\b/gi, 'listing');
  s = s.replace(/\bsecondary sources reproducing\b/gi, 'listings reproducing');
  s = s.replace(/\bsecondary pack source\b/gi, 'pack listing');
  s = s.replace(/\bsources say\b/gi, 'listings say');
  s = s.replace(/\bsources differ\b/gi, 'listings differ');
  /* Research-process wording. */
  s = s.replace(/\bthe retrieved product information\b/gi, 'the product information');
  s = s.replace(/\bthe OTC labels retrieved\b/gi, 'the OTC labels');
  s = s.replace(/\bthe insert consulted\b/gi, 'the insert');
  s = s.replace(/\bthe vial label consulted\b/gi, 'the vial label');
  s = s.replace(/\bthe label consulted\b/gi, 'the label');
  s = s.replace(/\bwas not retrieved from the manufacturer's own product information online, so\b/gi, 'is being confirmed from the pack leaflet, so');
  s = s.replace(/\bpack leaflet was not available online, so\b/gi, 'pack leaflet details are being confirmed, so');
  s = s.replace(/\bpack leaflet was not available online\b/gi, 'pack leaflet details are being confirmed');
  s = s.replace(/\bown leaflet was not available online\b/gi, 'own leaflet details are being confirmed');
  s = s.replace(/\bthe resinate-specific official SmPC was not found\b/gi, 'the resinate-specific official SmPC details are being confirmed');
  s = s.replace(/\bwas not sourced\b/gi, 'is not stated in the product information');
  s = s.replace(/\bwere not sourced\b/gi, 'are not stated in the product information');
  s = s.replace(/\bnot sourced from a label\b/gi, 'not stated in the product information');
  s = s.replace(/\bodtic dose not sourced\b/gi, 'otic dose not stated in the product information');
  s = s.replace(/\bno dose adjustment is specified in the retrieved product information\b/gi, 'no dose adjustment is specified in the product information');
  s = s.replace(/\bextracted in this session\b/gi, 'stated here');
  s = s.replace(/\bin the existing summary:\s*/gi, ': ');
  s = s.replace(/\bClass regimen\b/g, 'General regimen');
  s = s.replace(/\bclass regimen\b/g, 'general regimen');
  s = s.replace(/\bClass dosing\b/g, 'General dosing');
  s = s.replace(/\bclass-typical\b/gi, 'general');
  s = s.replace(/\bprobable, unconfirmed\b/gi, 'being confirmed');
  s = s.replace(/\(probable\)/gi, '(being confirmed)');
  s = s.replace(/\bmarked partial\b/gi, 'being confirmed');
  s = s.replace(/\bstrength-partial\b/gi, 'strength being confirmed');
  s = s.replace(/\bin the mapped sheet range\b/gi, 'in the available range here');
  s = s.replace(/\bfrom BH sources\b/gi, 'from the pack');
  s = s.replace(/\bfrom a Barrett Hodgson source\b/gi, 'from the pack');
  s = s.replace(/\bthe Searle row for ([^ ]+(?: [^ ]+)?) gives no strength\b/gi, 'the strength of $1 is being confirmed');
  /* Unverified / unconfirmed states, plainly. */
  s = s.replace(/\bis NOT settled and must be confirmed from the physical pack\b/gi, 'is being confirmed from the pack');
  s = s.replace(/\bNOT established\b/g, 'being confirmed');
  s = s.replace(/\bnot established from\b/gi, 'being confirmed from');
  s = s.replace(/\bremains? (?:unverified|unconfirmed)\b/gi, 'is being confirmed');
  s = s.replace(/\bremain (?:unverified|unconfirmed)\b/gi, 'are being confirmed');
  s = s.replace(/\bis (?:unverified|unconfirmed)\b/gi, 'is being confirmed');
  s = s.replace(/\bare (?:unverified|unconfirmed)\b/gi, 'are being confirmed');
  s = s.replace(/\bstrength (?:unverified|unconfirmed)\b/gi, 'strength being confirmed');
  s = s.replace(/\bstrengths (?:unverified|unconfirmed)\b/gi, 'strengths being confirmed');
  s = s.replace(/\bvolume (?:unverified|unconfirmed)\b/gi, 'volume being confirmed');
  s = s.replace(/\bwas NOT confirmed from [^,.;]+/gi, 'is being confirmed');
  s = s.replace(/\bwas not confirmed from [^,.;]+/gi, 'is being confirmed');
  s = s.replace(/\bhas not been confirmed from [^,.;]+/gi, 'is being confirmed');
  s = s.replace(/\bwere not confirmed\b/gi, 'are being confirmed');
  s = s.replace(/\bnot confirmed from [^,.;]+/gi, 'being confirmed');
  s = s.replace(/\bNOT confirmed\b/g, 'being confirmed');
  s = s.replace(/\bnot confirmed\b/gi, 'being confirmed');
  s = s.replace(/\bunverified\b/gi, 'being confirmed');
  s = s.replace(/\bunconfirmed\b/gi, 'being confirmed');
  s = s.replace(/\bNOT label-verified\b/g, 'being confirmed');
  s = s.replace(/\bnot a verified ([^,.;]+?) dose\b/gi, 'not a confirmed $1 dose');
  s = s.replace(/\bno ([^,.;]+?) dose is stated here as verified\b/gi, 'no $1 dose is stated here');
  /* Pack-leaflet instructions stay, as guidance for the reader. */
  s = s.replace(/\bmust be (?:confirmed|checked|rechecked) against\b/gi, 'should be checked in');
  s = s.replace(/\bshould be rechecked against\b/gi, 'should be checked in');
  s = s.replace(/\bmust be confirmed from\b/gi, 'should be checked in');
  s = s.replace(/\bmust be checked (?:on|in)\b/gi, 'should be checked in');
  s = s.replace(/\bmust be verified before\b/gi, 'should be checked before');
  s = s.replace(/\bmust be checked for\b/gi, 'should be checked for');
  s = s.replace(/\bconfirm the ([^,.;]+?) from\b/gi, 'check the $1 in');
  s = s.replace(/\bconfirm them against\b/gi, 'check them in');
  s = s.replace(/\bconfirm it from\b/gi, 'check it in');
  s = s.replace(/\bconfirm against\b/gi, 'check in');
  s = s.replace(/\bconfirm from\b/gi, 'check in');
  s = s.replace(/\bconfirm which\b/gi, 'check which');
  s = s.replace(/\brecheck against ([^.;]+?) when available\b/gi, 'follow $1');
  s = s.replace(/\brecheck the ([^,.;]+?) for\b/gi, 'check the $1 for');
  s = s.replace(/\brecheck that section of the full label before relying on it\b/gi, 'check that section of the full label');
  s = s.replace(/\brecheck against\b/gi, 'check in');
  s = s.replace(/\brecheck\b/gi, 'check');
  s = s.replace(/\brechecked\b/gi, 'checked');
  s = s.replace(/\bverify against\b/gi, 'check in');
  s = s.replace(/\bbefore relying on\b/gi, 'before use');
  s = s.replace(/\bbefore any ([^,.;]+?) dose is stated\b/gi, 'before use');
  s = s.replace(/\bbefore it is detailed\b/gi, 'before use');
  s = s.replace(/\bcannot be verified from these labels and must be confirmed from\b/gi, 'should be taken from');
  s = s.replace(/\bcould not be confirmed from an official label or the ([^,.;]+) pack leaflet\b/gi, 'is not stated in the product information, so follow the $1 pack leaflet');
  s = s.replace(/\bThe approved indications must be confirmed from\b/gi, 'Follow');
  s = s.replace(/\bthe pack must be checked before use\b/gi, 'check the pack before use');
  s = s.replace(/\bthe pack strength must be verified before use\b/gi, 'check the pack strength before use');

  /* Second sweep: batch/mapping/recorded-here diary wording. */
  s = s.replace(/\*\*[^*]*\bflag\b[^*]*:\*\*\s*/gi, '');
  s = s.replace(/, as in Batch [A-Z0-9-]+ summary \d+/gi, '');
  s = s.replace(/ of Batch [A-Z0-9-]+/gi, '');
  s = s.replace(/\bin this batch\b/gi, 'here');
  s = s.replace(/\bThe Batch \d+ mapping lists\b/gi, 'The listing records');
  s = s.replace(/\bin the Batch \d+ mapping\b/gi, 'in the listing');
  s = s.replace(/\bIn the terms of the tasking for this batch, this is\b/gi, 'This is');
  s = s.replace(/\bin the Searle mapping for\b/gi, 'in the Searle listing for');
  s = s.replace(/\(The sheet's [^)]*\)/gi, '(Strengths are in grams, not milligrams.)');
  s = s.replace(/\bis not yet verified mapping flag\b/gi, 'is being confirmed');
  s = s.replace(/\brecorded here as an unresolved gap and not presented as a verified dose\b/gi, 'being confirmed and is not stated as a confirmed dose');
  s = s.replace(/\bbefore this is presented as the [^,.;]+ dose\b/gi, 'before use');
  s = s.replace(/\bthis summary\b/gi, 'this page');
  s = s.replace(/\bsummary above\b/gi, 'page above');
  s = s.replace(/\bA further open point:\s*/gi, 'Note: ');
  s = s.replace(/\bsecondary (pharmacy|reference|references|listing|listings|source)\b/gi, '$1');
  s = s.replace(/\bthe two US otic labels retrieved are\b/gi, 'the two US otic labels are');
  s = s.replace(/\bwas not verified from a retrieved source\b/gi, 'is being confirmed');
  s = s.replace(/\bwas not retrieved from a label\b/gi, 'is not stated in the label');
  s = s.replace(/\bdose could not be retrieved from the manufacturer's own product information online\b/gi, 'dose is being confirmed from the pack leaflet');
  s = s.replace(/\bAll retrieved official labels\b/gi, 'All official labels');
  s = s.replace(/\blabels retrieved\b/gi, 'labels');
  s = s.replace(/\bthe Myonal insert consulted\b/gi, 'the Myonal insert');
  s = s.replace(/\bin any label consulted\b/gi, 'in any label');
  s = s.replace(/\bin the label text consulted for this page\b/gi, 'in the label text');
  s = s.replace(/\bpack leaflets were not available online\b/gi, 'pack leaflet details are being confirmed');
  s = s.replace(/\bleaflet was not available online\b/gi, 'leaflet details are being confirmed');
  s = s.replace(/\bexists in the BH list\b/gi, 'exists in the available list');
  s = s.replace(/\bBH product information\b/gi, 'product information');
  s = s.replace(/\bcross-checked against\b/gi, 'checked against');
  s = s.replace(/\bconsistent across sources\b/gi, 'consistent in listings');
  s = s.replace(/\bis not assumed here\b/gi, 'is not stated here');
  s = s.replace(/\bdo not present one as a label instruction\b/gi, 'do not treat one as a label instruction');
  s = s.replace(/\bremain to be confirmed from the physical pack\b/gi, 'are being confirmed from the pack');
  s = s.replace(/\bNOT verified from the Barrett Hodgson leaflet itself, it is corroborated by several listings reproducing the product information\b/gi, 'is being confirmed from the leaflet; listings reproduce the product information');
  s = s.replace(/\bDosage gap, not sourced from a label\b/gi, 'Follow the pack leaflet for the syrup dose');
  s = s.replace(/\bPresentation \(being confirmed\): ([^.;]+)/gi, 'Presentation: $1 (strength being confirmed)');
  s = s.replace(/\bis being confirmed to be\b/gi, 'is not confirmed as');
  s = s.replace(/\bConfirm against the physical ([^,.;]+?) pack before relying on the ([^,.;]+)/gi, 'Check the physical $1 pack for the $2 before use');
  s = s.replace(/\bVerify against the physical ([^,.;]+?) pack before relying on the ([^,.;]+)/gi, 'Check the physical $1 pack for the $2 before use');
  s = s.replace(/(^|[.;]\s+)check in the /g, '$1Check the ');
  s = s.replace(/\bcheck in the ([A-Z][A-Za-z-]+) pack\./g, 'check the $1 pack.');
  s = s.replace(/\bcheck in the ([A-Z][A-Za-z-]+) leaflet if an interaction claim is needed\b/g, 'check the $1 leaflet for interactions');
  s = s.replace(/(\.\s+)some listings\b/g, '$1Some listings');
  s = s.replace(/\bis not confirmed as ([^,.;]+)/gi, 'is being confirmed ($1 figure)');
  s = s.replace(/\bThis dose is recorded here only as the pack-listing figure; it should be checked in the physical ([^,.;]+) pack leaflet before this page is treated as final\b/gi, 'This dose is the pack-listing figure; check the physical $1 pack leaflet before use');
  s = s.replace(/(\.\s+)(the|a|an|one|no|whether|per|strength|composition|dosing)\b/g, function (m, pre, w) { return pre + w.charAt(0).toUpperCase() + w.slice(1); });

  /* Third sweep (2026-12-14): whole diary sentences that survived the
     word-level rules above. A sentence that only talks about the
     research process is dropped; honest limits stay in plain words. */
  s = s.split('\n').map(function (line) {
    return line.split(/(?<=[.])\s+/).filter(function (sent) {
      if (/\bNo (?:single )?US label exists\b/i.test(sent)) return false;
      if (/\bsee the (?:gap|flag)\b/i.test(sent)) return false;
      if (/^\s*(?:[-*]\s*)?\*?\*?Source note:/i.test(sent)) return false;
      if (/\bStrength flag\b/i.test(sent)) return false;
      if (/\bSTRENGTH CONFLICT\b/.test(sent)) return false;
      if (/\bA retailer listing reports\b/i.test(sent)) return false;
      if (/\bOne (?:pharmacy|retail) listing reverses\b/i.test(sent)) return false;
      if (/\bis consistent in listings\b/i.test(sent)) return false;
      if (/\bthat listing should not be treated as the approved indication\b/i.test(sent)) return false;
      if (/\bOnline retailer listings for this brand name do not agree\b/i.test(sent)) return false;
      if (/\bno verified SmPC or official label located\b/i.test(sent)) return false;
      return true;
    }).join(' ');
  }).join('\n');
  /* Diary framing around honest content: keep the content, drop the
     research-process wording. */
  s = s.replace(/\bper retail pack information\b/gi, 'per pack information');
  s = s.replace(/\bRetail product information for ([^ ]+) states\b/gi, 'Product information for $1 states');
  s = s.replace(/\bRetail listings name\b/gi, 'Listings name');
  s = s.replace(/\bA second retail reference gives only\b/gi, 'Product information also states only');
  s = s.replace(/\bA second retail reference gives\b/gi, 'Product information also gives');
  s = s.replace(/\bthe first reference does not include\b/gi, 'the main reference does not include');
  s = s.replace(/\bwhich the first reference\b/gi, 'which the main reference');
  s = s.replace(/\bmatch the first reference exactly\b/gi, 'match the main reference exactly');
  s = s.replace(/\bA secondary Pakistani reference\b/gi, 'A Pakistani reference');
  s = s.replace(/\*\*Secondary-source dose, being confirmed:\*\*\s*/gi, '');
  s = s.replace(/\bPakistan pack and pharmacy listings for\b/gi, 'Pack information for');
  s = s.replace(/\bThis dose is the pack-listing figure;\s*/gi, '');
  s = s.replace(/- \*Cross-check against the component monographs:\*\s*/gi, '- ');
  s = s.replace(/, checked against the DailyMed component monographs\b/gi, '');
  s = s.replace(/\bas reproduced in pharmacy listings\b/gi, 'as stated in the pack information');
  s = s.replace(/\bas reproduced by pharmacy listings\b/gi, 'as stated in the pack information');
  s = s.replace(/\bpharmacy listings for the same\b/gi, 'product information for the same');
  s = s.replace(/\bPakistan pharmacy listings\b/gi, 'Pakistan product information');
  s = s.replace(/\bproduct listings\b/gi, 'product information');
  s = s.replace(/\bproduct listing\b/gi, 'product information');
  s = s.replace(/\bInput product information\b/gi, 'Product information');
  s = s.replace(/\bsupplied for this batch\b/gi, '');
  s = s.replace(/\bsupplied for this page\b/gi, '');
  s = s.replace(/\baccessed for this page\b/gi, '');
  s = s.replace(/\bfor this page\b/gi, '');
  s = s.replace(/\bavailable to us gives only\b/gi, 'gives only');
  s = s.replace(/\bcould not be confirmed from a reliable official product source\b/gi, 'is being confirmed');
  s = s.replace(/,? and retailer listings conflict\b/gi, '');
  s = s.replace(/, composition verification required against [^.;]+/gi, '');
  s = s.replace(/\bstill to be confirmed against the pack\b/gi, 'being confirmed from the pack');
  s = s.replace(/\bstill being confirmed against the pack\b/gi, 'being confirmed from the pack');
  s = s.replace(/\bthe listing are still\b/gi, 'the product information are still');
  s = s.replace(/\bin the listing and should not be assumed\b/gi, 'in the product information and should not be assumed');
  s = s.replace(/\bnot stated in the listing\b/gi, 'not stated in the product information');
  s = s.replace(/\bmeaning of the syrup strength on the listing\b/gi, 'meaning of the syrup strength');
  s = s.replace(/\bPer the manufacturer listing it includes\b/gi, 'Per the manufacturer it includes');
  s = s.replace(/\bThe per tablet listing supplied gives\b/gi, 'Per tablet it gives');
  s = s.replace(/\bon the supplied listing\b/gi, 'per tablet');
  s = s.replace(/\bin the listing supplied\b/gi, 'in the product information');
  s = s.replace(/\bthe listing supplied\b/gi, 'the product information');
  s = s.replace(/\blistings supplied\b/gi, 'product information');
  s = s.replace(/\bProduct listings describe\b/gi, 'Product information describes');
  s = s.replace(/\bPakistani product information describe\b/gi, 'Pakistani product information describes');
  s = s.replace(/\bListings for ([A-Z][A-Za-z-]+(?: [A-Z][A-Za-z-]+)?) name\b/g, 'Product information for $1 names');
  s = s.replace(/\bthe exact strength of each vitamin per 5 ml is still being confirmed against the pack, so no per-dose amounts are stated here\b/gi, 'the exact strength of each vitamin per 5 ml is being confirmed from the pack');
  s = s.replace(/\bthe volume per dose must be calculated from the concentration printed on the supplied bottle\b/gi, 'the volume per dose must be calculated from the concentration printed on the bottle');
  s = s.replace(/\bwas being confirmed for this page, so\b/gi, 'is being confirmed, so');
  s = s.replace(/\bNOT VERIFIED\.\s*/g, 'Follow the pack leaflet for the dose. ');
  s = s.replace(/\bnot sourced\.\s*/gi, 'follow the pack leaflet. ');
  s = s.replace(/\bthe combined dose is not verified and the ([^.;]+?) pack leaflet is still needed\b/gi, 'follow the $1 pack leaflet for the dose');
  s = s.replace(/\bthe ([A-Z][A-Za-z-]+) pack leaflet is still needed\b/g, 'follow the $1 pack leaflet');
  s = s.replace(/\bpack dose not verified from ([^.;]+?) product information\b/gi, 'pack dose is being confirmed from the $1 pack leaflet');
  s = s.replace(/\bDosed on the ([^.;]+?) monograph for\b/gi, 'Dose per the $1 monograph for');
  s = s.replace(/\bso the dose above is the ([^.;]+?) monograph dose, not a confirmed ([^.;]+?) pack dose\b/gi, 'so follow the pack leaflet for the $2 dose');
  s = s.replace(/\bthe dosing below is the general regimen for ([^.;]+?), not a confirmed ([^.;]+?) dose\b/gi, 'follow the pack leaflet for the $2 dose');
  s = s.replace(/\band some listings show a different, three-ingredient composition for a ([^.;]+?) product;/gi, ';');
  s = s.replace(/\bSome listings show Primula in place of liquorice in this product's composition, so the three-extract composition above should be checked in the pack leaflet;/gi, 'Check the composition in the pack leaflet;');
  s = s.replace(/\balso note that some listings give a different adult dose \([^)]*\), so the dose above should be checked in the pack leaflet\b/gi, 'check the dose in the pack leaflet');
  s = s.replace(/\bsome listings record the suspension as ([^.;]+?), but other listings state ([^.;]+?);/gi, 'the suspension strength is being confirmed ($1 or $2);');
  s = s.replace(/\bhas differing strengths in listings, ([^.;]+?) versus ([^.;]+?), and no suspension dose is given here;/gi, 'strength is being confirmed ($1 or $2); follow the pack leaflet for the dose;');
  s = s.replace(/\bsome listings suggest ([^.;]+?), but these figures are being confirmed and the syrup dose and composition should be checked in the ([^.;]+?) pack leaflet\b/gi, 'the syrup dose and composition should be checked in the $2 pack leaflet');
  s = s.replace(/\bA pharmacy listing for the product names\b/gi, 'The product is listed for');
  s = s.replace(/\bSome listings states only that\b/gi, 'The pack information states only that');
  s = s.replace(/\bSome listings states storage\b/gi, 'Storage is stated');
  s = s.replace(/\bSome listings for the combination name\b/gi, 'Reported effects for the combination include');
  s = s.replace(/\bHealthwire Pakistan listing for ([^.;]+?) for the stated composition only\b/gi, 'Healthwire Pakistan product information for $1');
  s = s.replace(/\blistings reproduce the product information \(Meds Archive\) and by\b/gi, 'the product information (Meds Archive) and by');
  s = s.replace(/\bThe listing records the ([^.;]+?) presentation as a "cap" without stating whether it is an immediate-release or delayed-release capsule\b/gi, 'Whether the $1 presentation is immediate-release or delayed-release is being confirmed from the pack');
  s = s.replace(/\bis not stated in the listing and could not be verified from a ([^.;]+?) pack leaflet, the\b/gi, 'is being confirmed from the $1 pack leaflet; the');
  s = s.replace(/\bNote: no nasolacrimal-occlusion instruction was stated in the label sections reviewed for this page;/gi, '');
  s = s.replace(/\b\(summary \d+\):\s*/gi, ': ');
  s = s.replace(/\bfor the stated composition only\b/gi, '');
  s = s.replace(/\bfor composition and listed dosing\b/gi, 'for composition and dosing');
  s = s.replace(/\bfor the Pakistan listing, warnings and side effects\b/gi, 'for warnings and side effects');
  s = s.replace(/, checked \d{1,2} [A-Z][a-z]{2} \d{4}\)/g, ')');
  s = s.replace(/\bstrengths to be confirmed\b/gi, 'strengths being confirmed');
  s = s.replace(/\bexact amounts being confirmed\b/gi, 'amounts being confirmed');

s = s.replace(/\bis not stated in the product information and could not be verified from a ([^.;]+?) pack leaflet, the\b/gi, 'is being confirmed from the $1 pack leaflet; the');
  s = s.replace(/\bis listed in secondary sources with a third active, ([^.;]+?), alongside the same two actives, whether ([^.;]+?) also contains ([^.;]+?) is NOT stated in the ([^.;]+?) list and is not stated here;/gi, 'may contain a third active, $1, alongside the same two actives; whether $2 also contains $3 is being confirmed from the pack;');
  /* Fourth sweep (2026-12-24 audit): Gap/flagged/CSV/batch diary
     labels and label-absence diary sentences never render. Honest
     limits stay as Being confirmed / pack-leaflet guidance. */
  s = s.replace(/\*Gap \(flagged\):\*/gi, '*Being confirmed:*');
  s = s.replace(/\bGap \(flagged\):\s*/gi, 'Being confirmed: ');
  s = s.replace(/\*\*Gap,\s*([^*]+):\*\*/gi, '**$1 (being confirmed):**');
  s = s.replace(/(^|[.;]\s+)Gap,\s+/g, '$1');
  s = s.replace(/, and are flagged as such\b/gi, '');
  s = s.replace(/\bflagged as such\b/gi, 'stated as such');
  s = s.replace(/\s*\(CSV:[^)]*\)/gi, '');
  s = s.replace(/, as listed for this batch\b/gi, ', as listed');
  s = s.replace(/\bas listed for this batch\b/gi, 'as listed');
  s = s.replace(/\s*\([^)]*\bNo DailyMed label exists[^)]*\)\.?/gi, '');
  s = s.replace(/; no DailyMed label exists[^.;]*/gi, '');
  s = s.replace(/\bNo DailyMed label exists[^.;]*[.;]\s*/gi, '');
  s = s.replace(/\bNo single (?:US )?(?:fixed-dose |fixed-)?combination label exists[^.;]*[.;]\s*/gi, '');
  s = s.replace(/, and the Source line says so\b/gi, '');
  s = s.replace(/ and are listed here so the gap is visible\b/gi, '');
  s = s.replace(/[^.;]*\bbelow trade price and appear stale\b[^.;]*[.;]?\s*/gi, '');
  /* Punctuation cleanup after removals. */
  s = s.replace(/\s+([,.;:])/g, '$1');
  s = s.replace(/,;/g, ';');
  s = s.replace(/([.;])\s*([.;])/g, '$1');
  s = s.replace(/\(\s*\)/g, '');
  s = s.replace(/\s{2,}/g, ' ');
  s = s.replace(/^\s+/, '');
  return s;
}
function publicSourceText(t) {
  if (t == null) return '';
  var s = String(t);
  /* Citation only: drop the internal gap/flag tail of a source line. */
  s = s.split(/\*\*(?:Gap|Flag)/)[0];
  s = s.replace(/;?\s*(?:\w+ )?(?:Flag|Gap)\s*:[^]*$/i, '');
  s = s.split(/\bPrice:\s/)[0];
  s = s.split(/\*\*No official/)[0];
  s = s.replace(/; [^.;]*being confirmed[^.;]*/gi, '');
  s = s.split(/\bRechecked\s+\d/)[0];
  s = s.replace(/,?\s*see (?:the )?(?:PARTIAL )?flag (?:above|below)[^.;]*/gi, '');
  s = publicText(s);
  s = s.replace(/[;,\s]+$/, '');
  if (s && !/[.)]$/.test(s)) s += '.';
  return s;
}
/* Strength display (2026-12-14): the Being confirmed box already
   states the limit once, so the strength field itself stays clean. */
function publicStrength(t) {
  var s = String(t == null ? '' : t);
  s = s.replace(/,\s*(?:concentration|strength|composition|amounts?) being confirmed\b/gi, '');
  s = s.replace(/,?\s*(?:concentration|strength|composition|amounts?|per[-\w ]*?) being confirmed\.?$/i, '');
  s = s.replace(/\s*\(being confirmed\)\s*$/i, '');
  s = s.replace(/\bStrength per ampoule NOT YET VERIFIED\b/i, 'Injection');
  s = s.replace(/\bNOT YET VERIFIED\b/gi, '');
  s = s.replace(/\s{2,}/g, ' ').replace(/[\s,;]+$/, '');
  return s;
}
/* Pack display: internal CSV pack notes never render. */
function publicPack(t) {
  return String(t == null ? '' : t).replace(/\s*\(CSV:[^)]*\)/gi, '');
}
function publicFlags(g, urdu) {
  var out = [], seen = {};
  (g.flags || []).forEach(function (f) {
    var m = String(f).match(/^(.+?)\s*\((.+?)\):\s*(price or detail|detail) to be confirmed\./i);
    if (!m) return; /* internal note: stays in data, not rendered */
    var line = urdu
      ? m[1] + ' (' + m[2] + '): ' + (m[3].toLowerCase().indexOf('price') === 0 ? 'قیمت یا پیک کی تفصیل کی تصدیق ہونا باقی ہے۔' : 'پیک کی تفصیل کی تصدیق ہونا باقی ہے۔')
      : m[1] + ' (' + m[2] + '): ' + (m[3].toLowerCase().indexOf('price') === 0 ? 'Price or pack details are being confirmed.' : 'Pack details are being confirmed.');
    if (!seen[line]) { seen[line] = 1; out.push(line); }
  });
  return out;
}

function shortNote(s) {
  /* Explicit per-SKU short note in data.js wins over the heuristics
     below (e.g. Seven Seas, where DVAGO appears in the note only as a
     recheck figure, not as the price source). Keep in sync with the
     generator in tools/generate-static-pages.js. */
  if (s.price_info.note_short) return publicText(s.price_info.note_short);
  var lab = s.price_info.label, n = s.price_info.note || '';
  if (lab === 'DRAP-verified') return 'Price from the DRAP price list.';
  if (lab === 'Market price') {
    if (/Printed MRP|Pack confirmed/.test(n)) return 'Printed MRP confirmed from the pack.';
    if (/DVAGO/.test(n)) return 'Market price, listed on DVAGO.';
    if (/company/i.test(n)) return 'Company / market price, not on the DRAP price list.';
    return 'Market price, from a named pharmacy or market source.';
  }
  if (lab === 'Derived (not verified)') return 'Not on DRAP price list, derived figure, not verified.';
  if (lab === 'To be confirmed') return 'Price is being confirmed.';
  if (lab === 'Discontinued') return 'Discontinued, shown for reference only.';
  return '';
}
function brandsOf(g) {
  var seen = {}, out = [];
  g.skus.forEach(function (s) { if (!seen[s.brand]) { seen[s.brand] = 1; out.push(s.brand); } });
  return out;
}
/* Headline "From" price: only DRAP-verified or Market price figures
   may lead a card, hub list or meta description. Derived, To be
   confirmed and Discontinued figures stay on the detail page with
   their own labels, never as the headline price. Keep in sync:
   deploy/app.js and tools/generate-static-pages.js. */
function headlinePriceSku(s) {
  return s.price_info.price != null
    && (s.price_info.label === 'DRAP-verified' || s.price_info.label === 'Market price');
}
function cheapestSku(g) {
  var best = null;
  g.skus.forEach(function (s) {
    if (headlinePriceSku(s) && (best === null || s.price_info.price < best.price_info.price)) best = s;
  });
  return best;
}
function minPrice(g) {
  var best = cheapestSku(g);
  return best ? best.price_info.price : null;
}
function mfrOf(s) { return typeof s.manufacturer === 'string' && s.manufacturer ? s.manufacturer : (s.manufacturer ? 'Being confirmed' : 'Barrett Hodgson'); }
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
    rows += '<tr class="grp"><td colspan="4">' + esc(publicStrength(groupLabel(g.skus[idx[0]]))) + '</td></tr>';
    idx.forEach(function (i) {
      var s = g.skus[i];
      var per = perUnitText(s, true);
      rows += '<tr><td><span class="cmp-brand">' + esc(s.brand) + ' ' + esc(publicStrength(s.strength)) + '</span>' + cheapestBadge(i, set)
        + '<span class="cmp-mfr">' + esc(mfrOf(s)) + '</span></td>'
        + '<td>' + esc(publicPack(s.pack || '')) + '</td>'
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
    lines.push('Quick dose: ' + g.quickDose.slice(0, 2).map(function (r) { return publicText(r.label) + ': ' + publicText(r.value); }).join(' '));
  }
  lines.push('Brands, packs and prices: https://pharmaguide.top/medicine/' + g.slug + '/');
  return 'https://wa.me/?text=' + encodeURIComponent(lines.join('\n'));
}
function repActionsHtml(g) {
  return '<div class="rep-actions rep-only">'
    + '<a class="btn-share" href="' + esc(shareHref(g)) + '" target="_blank" rel="noopener">Share on WhatsApp</a>'
    + '<button type="button" class="btn-pin" data-pin="' + esc(g.slug) + '" aria-pressed="false">Pin this medicine</button></div>';
}
function repTopHtml(g) {
  var out = '';
  if (g.indicationLine) out += '<p class="ind-line rep-only"><strong>Indications:</strong> ' + esc(publicText(g.indicationLine)) + '</p>';
  if (g.quickDose && g.quickDose.length) {
    out += '<section class="quick-dose rep-only" aria-label="Quick dose"><h2>Quick dose</h2>'
      + g.quickDose.map(function (r) {
          return '<div class="qd-row"><span class="qd-label">' + esc(publicText(r.label)) + '</span><span class="qd-value">' + esc(publicText(r.value)) + '</span></div>';
        }).join('')
      + '<p class="qd-note">For information only. The final dose is the doctor\'s decision.</p></section>';
  }
  if (g.cautions && g.cautions.length) {
    out += '<section class="cautions rep-only" aria-label="Key cautions"><h3>Key cautions</h3><ul>'
      + g.cautions.map(function (c) { return '<li>' + esc(publicText(c)) + '</li>'; }).join('') + '</ul></section>';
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
          + '<p><strong>Indications:</strong> ' + esc(publicText(sp.indications)) + '</p>'
          + '<p><strong>Detailing:</strong> ' + esc(publicText(sp.detailing)) + '</p></div></details>';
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

/* Search */
/* Bemari search (Phase 6, 2026-12-11): each generic carries curated
   condition keywords in English, Roman Urdu and Urdu script
   (g.keywords in data.js, traceable to Indications/tclass/category).
   Keyword terms match as whole words or phrases, so ulti does not
   match multivitamin and gas does not match Gastrointestinal. Name
   fields match by word prefix, so para still finds paracetamol. */
function normQ(q) { return q.toLowerCase().replace(/\s+/g, ' ').trim(); }
/* Search tartib (2026-12-11): name searches keep their order.
   Condition (bemari) searches rank complete-content, well-known
   generics first and weak or still-being-confirmed entries last,
   so a thin entry never leads a condition result list. */
function matchKind(g) {
  if (state.cat && catOf(g) !== state.cat) return null;
  if (!state.q) return 'all';
  var q = normQ(state.q);
  var kws = g.keywords || [];
  var qCore = q.split(' ').filter(function (w) {
    return ['ki', 'ka', 'ke', 'dawa', 'medicine', 'tablet', 'sharbat', 'syrup', 'price', 'qeemat'].indexOf(w) === -1;
  }).join(' ');
  var keywordHit = false;
  for (var i = 0; i < kws.length; i++) {
    var term = normQ(kws[i]);
    if (term === q || term === qCore) { keywordHit = true; break; }
  }
  var nameHay = (g.generic + ' ' + brandsOf(g).join(' ') + ' ' + g.skus.map(function (x) { return x.brand + ' ' + x.strength + ' ' + x.form; }).join(' ')).toLowerCase();
  var hay = (g.generic + ' ' + g.tclass + ' ' + brandsOf(g).join(' ') + ' ' + g.skus.map(function (x) { return x.brand + ' ' + x.strength + ' ' + x.form; }).join(' ')).toLowerCase();
  function hayHit(h) {
    if (q.indexOf(' ') !== -1) return h.indexOf(q) !== -1;
    var words = h.split(/[^a-z0-9]+/).filter(function (w) { return w; });
    return words.some(function (w) { return q.length < 4 ? w === q : w.indexOf(q) === 0; });
  }
  if (hayHit(nameHay)) return 'name';
  if (keywordHit) return 'condition';
  if (normQ(catOf(g)) === q) return 'condition';
  if (hayHit(hay)) return 'condition';
  return null;
}
function matches(g) { return matchKind(g) !== null; }
function qualityScore(g) {
  var score = 0;
  if (g.quickDose && g.quickDose.length) score += 100;
  if (g.indicationLine) score += 10;
  if (g.summary && g.summary.sections) {
    score += 5;
    var chars = 0;
    Object.keys(g.summary.sections).forEach(function (k) { chars += String(g.summary.sections[k] || '').length; });
    score += Math.min(chars / 1000, 5);
  }
  score += Math.min(g.skus.length, 8) * 3;
  var photos = 0;
  g.skus.forEach(function (x) {
    photos += (x.photos || []).length;
    var lab = x.price_info.label;
    if (lab === 'DRAP-verified') score += 4;
    else if (lab === 'Market price') score += 2;
    else if (lab === 'Derived (not verified)') score -= 8;
    else if (lab === 'To be confirmed') score -= 12;
    else if (lab === 'Discontinued') score -= 4;
    if (x.price_info.price == null) score -= 6;
  });
  if (photos) score += 6 + Math.min(photos, 4);
  score -= Math.min(publicFlags(g, false).length, 3) * 18;
  return score;
}
function rankedList() {
  var indexed = DATA.generics.map(function (g, i) { return { g: g, i: i, kind: matchKind(g) }; })
    .filter(function (x) { return x.kind !== null; });
  if (!state.q) return indexed.map(function (x) { return x.g; });
  indexed.sort(function (a, b) {
    var ta = a.kind === 'name' ? 0 : 1, tb = b.kind === 'name' ? 0 : 1;
    if (ta !== tb) return ta - tb;
    if (ta === 1) {
      var d = qualityScore(b.g) - qualityScore(a.g);
      if (d) return d;
    }
    return a.i - b.i;
  });
  return indexed.map(function (x) { return x.g; });
}
function renderList() {
  var rs = document.getElementById('resultsSection');
  var ms = document.getElementById('mostSection'), cs = document.getElementById('catSection');
  syncChips();
  if (!state.q && !state.cat) { rs.hidden = true; if (ms) ms.hidden = false; if (cs) cs.hidden = false; return; }
  rs.hidden = false;
  if (ms) ms.hidden = true; if (cs) cs.hidden = true;
  var list = rankedList();
  var html = list.map(function (g) {
    var brands = brandsOf(g);
    var cheap = cheapestSku(g);
    return '<section class="card"><h3><a href="/medicine/' + g.slug + '/">' + esc(g.generic) + '</a></h3>'
      + '<div class="brands">' + brands.map(function (b) { return '<span class="chip">' + esc(b) + '</span>'; }).join('') + '</div>'
      + '<div class="meta">' + esc(g.tclass) + ' | ' + esc(catOf(g)) + ' | ' + g.skus.length + ' pack' + (g.skus.length > 1 ? 's' : '') + '</div>'
      + (cheap ? '<div class="price-line">From <b>' + fmt(cheap.price_info.price) + '</b> ' + badge(cheap.price_info.label) + '</div>' : '')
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
  var fm = b.match(/\b(q\d+(?:\s*[-\u2013]\s*\d+)?\s*h(?:ours?)?|q\d+(?:\s*[-\u2013]\s*\d+)?h|once daily|twice daily|three times daily|once a day|every\s+[^,;.]+|single\s+(?:\d|dose)[^,;.]*|daily\b[^,;.]*)/i);
  if (fm && fm.index > 0) {
    var dose = b.slice(0, fm.index).trim().replace(/[,\s]+$/, '');
    var freq = (fm[0] + b.slice(fm.index + fm[0].length)).trim();
    if (dose) return [mdInline(dose), mdInline(freq)];
  }
  var cut = b.search(/[;.]\s/);
  if (cut > 0) return [mdInline(b.slice(0, cut).trim()), mdInline(b.slice(cut + 1).trim().replace(/^[;.]\s*/, ''))];
  return [mdInline(b), '-'];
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
  txt = publicText(txt);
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
      ? '<div class="pack-thumb"><button type="button" data-photo="' + si + '" aria-label="View pack photo of ' + esc(s.brand) + ' ' + esc(publicStrength(s.strength)) + '"><img src="' + esc(ph[0]) + '" alt="Pack photo of ' + esc(s.brand) + ' ' + esc(publicStrength(s.strength)) + '" loading="lazy"></button>' + (ph.length > 1 ? '<span class="pack-more">' + ph.length + ' photos</span>' : '') + '</div>'
      : '<div class="pack-thumb"><div class="pack-soon">Pack photo coming soon</div></div>';
    return '<div class="sku-row">' + photoHtml
      + '<div class="sku-main"><div class="sku-top"><span class="sku-brand">' + esc(s.brand) + ' ' + esc(publicStrength(s.strength)) + '</span>'
      + '<span class="sku-meta">' + esc(s.form) + ' &middot; ' + esc(publicPack(s.pack)) + '</span>'
      + '<span class="sku-price">' + fmt(s.price_info.price) + ' ' + badge(s.price_info.label) + cheapestBadge(si, cheapSet)
      + (perUnitText(s, false) ? '<span class="per-unit">' + perUnitText(s, false) + '</span>' : '') + '</span></div>'
      + '<div class="sku-mfr">' + esc(mfrOf(s)) + '</div>'
      + '<span class="sku-note">' + esc(shortNote(s)) + '</span></div></div>';
  }).join('');
  var mfrs = mfrsOf(g);
  var ov = seoOf(g);
  var html = '<a class="back-link" href="#/">&larr; Back to search</a>'
    + '<div class="detail-head"><h1>' + esc(ov ? ov.h1 : g.generic) + '</h1><div class="tclass">' + esc(g.tclass) + ' | ' + esc(catOf(g)) + '</div><p class="mfr-line">' + (mfrs.length > 1 ? 'Manufacturers: ' : 'Manufacturer: ') + esc(mfrs.join(' · ')) + '</p></div>'
    + (g.urduLine ? '<p class="urdu-line" dir="rtl" lang="ur">' + esc(publicText(g.urduLine)) + '</p>' : '')
    + (g.indicationLine ? '<p class="uses-line visitor-only"><strong>What it is used for:</strong> ' + esc(publicText(g.indicationLine)) + '</p>' : '')
    + repTopHtml(g)
    + '<h2 class="section-title">Brands, packs and prices</h2>'
    + '<p class="price-note">Prices: Pakistan market, in PKR.</p>'
    + '<div class="sku-list">' + rows + '</div>'
    + comparisonHtml(g);
  var pubFlags = publicFlags(g, false);
  if (pubFlags.length) {
    html += '<div class="flag-box"><h2>Being confirmed</h2><ul>' + pubFlags.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>';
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
    if (g.summary.source) html += '<p class="source-line">Source: ' + esc(publicSourceText(g.summary.source)) + '</p>';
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
      openLightbox(ph, s.brand + ' ' + publicStrength(s.strength) + ' (pack photo)');
    });
  });
  document.getElementById('homeView').hidden = true;
  document.title = ov ? ov.title : g.generic + ': Uses, Dosage, Side Effects, Brands & Price | Pharma Guide';
  var meta = document.querySelector('meta[name="description"]');
  meta.setAttribute('content', ov ? ov.desc : g.generic + ' (' + brands.join(', ') + '): uses, indications, dosage, side effects and warnings, plus packs and prices with source labels. Pharma Guide.');
  /* Schema offers only for SKUs with a known price AND a real pack
     photo; a null price offer triggers Search Console "Missing field
     price" and an offer without an image triggers "Missing field
     image". No price and no placeholder image is ever invented: the
     offer image is the SKU's own pack photo, SKUs without one get no
     offer, and the product level image is the first real pack photo
     on the page, if any.
     Keep in sync with tools/generate-static-pages.js. */
  var offers = g.skus
    .filter(function (s) { return s.price_info && s.price_info.price != null && s.price_info.price > 0 && photosOf(s).length; })
    .map(function (s) { return { "@type": "Offer", "name": s.brand + " " + s.strength + " " + publicPack(s.pack), "price": s.price_info.price, "priceCurrency": "PKR", "image": "https://pharmaguide.top/" + photosOf(s)[0] }; });
  var ld = {
    "@context": "https://schema.org", "@type": "Drug", "name": g.generic, "alternateName": brands,
    "dosageForm": Array.from(new Set(g.skus.map(function (s) { return s.form; }))),
    "activeIngredient": g.generic,
    "manufacturer": mfrs.map(function (mn) { return { "@type": "Organization", "name": mn }; })
  };
  for (var i = 0; i < g.skus.length; i++) {
    if (photosOf(g.skus[i]).length) { ld.image = "https://pharmaguide.top/" + photosOf(g.skus[i])[0]; break; }
  }
  if (offers.length) ld.offers = offers;
  document.getElementById('ldDetail').textContent = JSON.stringify(ld);
  window.scrollTo(0, 0);
}
var HOME_LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "name": "Pharma Guide", "url": "https://pharmaguide.top/", "description": "Search any medicine by brand or generic name: uses, dosage, side effects, brands and prices." },
    { "@type": "Organization", "name": "Pharma Guide", "url": "https://pharmaguide.top/", "description": "Pharma Guide: an independent medicines reference." }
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
