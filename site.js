/* Hyunwoo Park's portfolio. Content lives in data.js; no framework or service is required. */
'use strict';
const D = window.SITE_DATA;
const P = D.profile;
const buildMode = window.STATIC_BUILD === true;
const assetRoot = buildMode ? '' : (document.body.dataset.root || './');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function safeURL(value) {
  const url = String(value || '').trim();
  if (/^(https?:\/\/|mailto:)/i.test(url)) return url;
  if (url === 'cv.pdf' || (/^(assets|media|documents)\/[a-z0-9_./ -]+$/i.test(url) && !url.includes('..'))) {
    return assetRoot + url;
  }
  return '';
}
function link(url, label, cls = '') {
  const href = safeURL(url);
  if (!href) return '';
  const outside = /^https?:/i.test(href);
  const attrs = outside ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<a class="${esc(cls)}" href="${esc(href)}"${attrs}>${label}</a>`;
}
const paragraphs=s=>String(s||'').split(/\n\s*\n/).map(t=>`<p>${esc(t)}</p>`).join('');
const pubs=D.publications.filter(p=>p.visible&&['Published','Accepted','Preprint'].includes(p.status));
const research=D.research;
const doiURL=p=>p.doi?`https://doi.org/${p.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//,'')}`:'';
let topic='All topics', citation='', citationKey='citation';

const symbols = {
  cv: '<path d="M6 2.6h8l5 5V20a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V4.1A1.5 1.5 0 0 1 6.5 2.6Z"/><path d="M14 3v5h5M8.8 12.3h6.4m-6.4 3.5h5"/>',
  profile: '<circle cx="12" cy="7" r="4.1"/><path d="M4.2 21a7.8 7.8 0 0 1 15.6 0"/>',
  scholar: '<path d="m1 9 11-5 11 5-11 5zM5.4 11v5.5q6.6 5.8 13.2 0V11M22 10v6"/>',
  overview: '<rect x="3.4" y="3.4" height="6.5" width="6.5" rx="1.1"/><rect x="14.1" y="3.4" height="6.5" width="6.5" rx="1.1"/><rect x="3.4" y="14.1" height="6.5" width="6.5" rx="1.1"/><rect x="14.1" y="14.1" height="6.5" width="6.5" rx="1.1"/>',
  papers: '<rect x="7" y="3" width="13" height="15" rx="1.7"/><path d="M15 21H5a1.5 1.5 0 0 1-1.5-1.5V7M10.5 8h6m-6 4h4"/>',
  updates: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.4M3 12h.4M3 19h.4"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
  pin: '<path d="M19 10c0 5-7 12-7 12s-7-7-7-12a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',
  network: '<path d="M6 14v-4m12 4v-4M8 7l4 2 4-2m-4 2v5m-4 2 4-2 4 2"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6.5 9 6 9-6"/>',
  campus: '<path d="M2 10h20M4 8a8.5 8.5 0 0 1 16 0M3 20h18M6 13v4m4-4v4m4-4v4m4-4v4"/>',
  person: '<circle cx="12" cy="12" r="9.5"/><path d="M8 11v5m0-8v.3M11 8h1.6a4 4 0 0 1 0 8H11V8Z"/>',
  linkedin: '<rect x="2.7" y="2.7" width="18.6" height="18.6" rx="3"/><path d="M7.2 10.8v6m0-9.6v.2m4 9.4v-6m0 2.8c.3-3.7 5.7-4.8 5.7.3v3"/>',
  link: '<path d="M9.5 14.5l5-5m-2-4 1.4-1.4a4.3 4.3 0 0 1 6.1 6.1l-3.5 3.5a4.2 4.2 0 0 1-3.2 1.3m-2.6-6a4.2 4.2 0 0 0-3.2 1.3L4 13.8a4.3 4.3 0 0 0 6.1 6.1l1.4-1.4"/>',
  cite: '<path d="M8.8 6C5.6 7.3 3 10.5 3 14.4V18h6.5v-6H6m14-6c-3.2 1.3-5.8 4.5-5.8 8.4V18h6.5v-6h-3.5"/>'
};
function icon(name) {
  return `<svg class="icon icon-${name}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${symbols[name] || ''}</svg>`;
}
function profileLinks() {
  return link(P.scholar, icon('scholar') + 'Google Scholar') +
    link(P.orcid, icon('person') + 'ORCID') + link(P.linkedin, icon('linkedin') + 'LinkedIn');
}
function footer(section) {
  const social = section === 'contact' ? '' : `<div class="social">${profileLinks()}</div>`;
  return `<div class="site-footer"><span>© ${new Date().getFullYear()} ${esc(P.name)}</span>${social}</div>`;
}
function researchImage(r) {
  return safeURL(r.illustration) ? `<img class="research-illustration" src="${esc(safeURL(r.illustration))}" alt="${esc(r.illustrationAlt || r.title)}" width="1536" height="1024" loading="lazy">` : '';
}
function selectedRow(p) {
  const venue = link(doiURL(p) || p.pdfUrl, esc(p.venue)) || esc(p.venue);
  return `<article class="work-row selected-paper">
    <div class="work-meta"><time>${esc(p.year)}</time><span>${esc(p.status)}</span></div>
    <div><h3><a href="#publications#pub-${esc(p.cvRef)}">${esc(p.title)}</a></h3>
    <p class="authors">${authorText(p.authors)}</p><p class="journal-name">${venue}</p></div>
  </article>`;
}
function sectionHead(title, href, label) {
  const glyph = {'#research':'overview','#publications':'papers','#news':'updates'}[href];
  return `<div class="section-head"><h2>${title}</h2><a class="text-link" href="${href}">${icon(glyph)}${label}</a></div>`;
}
function topicMark(r) {
  const art = {'field-agnostic-beam':'focus','radio-sensing':'terrain','quantum-sensing':'orbital'}[r.id] || 'focus';
  return `<span class="topic-mark art-${art}" aria-hidden="true"></span>`;
}
function home() {
  return `<div class="shell home">
    <section class="profile-intro" aria-labelledby="profile-title">
      <div class="architecture" aria-hidden="true"></div>
      <div class="profile-text">
        <div class="identity">
          <span class="portrait-ring"><img class="profile-photo" src="${esc(safeURL(P.portrait))}" width="413" height="531" alt="Portrait of ${esc(P.name)}"></span>
          <div><h1 id="profile-title">${esc(P.name)}</h1>
          <p class="affiliation">${esc(P.role)} at ${link(P.labUrl, esc(P.labShortName || P.lab)) || esc(P.labShortName || P.lab)}</p></div>
        </div>
        <p class="profile-summary">${esc(P.summary)}</p>
        <div class="links">${link(P.cvUrl,icon('cv')+'View CV','button')}<a class="text-link" href="#publications">${icon('papers')}Publications</a><a class="text-link" href="#contact">${icon('mail')}Contact</a></div>
      </div>
    </section>
    <section class="section home-research">${sectionHead('Research','#research','Research overview')}
      <div class="research-home">${research.map(r=>`<article>${topicMark(r)}<h3><a href="#research/${esc(r.id)}">${esc(r.title)}</a></h3><p>${esc(r.teaser)}</p></article>`).join('')}</div>
    </section>
    <section class="section home-papers">${sectionHead('Selected publications','#publications','All publications')}
      <div class="work-list">${pubs.filter(p=>p.selected).map(selectedRow).join('')}</div>
    </section>
    <section class="section home-news">${sectionHead('Updates','#news','All updates')}
      <div class="work-list">${D.news.slice(0,3).map(n=>`<article class="work-row"><time>${esc(n.date)}</time><h3><a href="#news/${esc(n.id)}">${esc(n.brief || n.title)}</a></h3></article>`).join('')}</div>
    </section>
  </div>`;
}

function researchPage() {
  return `<div class="shell"><div class="page-intro"><h1>Research</h1>
    ${P.researchIntroduction ? `<p class="lead">${esc(P.researchIntroduction)}</p>` : ''}</div>
    <div class="research-list">${research.map(r=>`<article>
      <a class="research-card" href="#research/${esc(r.id)}" aria-labelledby="topic-${esc(r.id)}">
        <div class="study-image">${researchImage(r)}</div>
        <div class="study-copy"><h2 id="topic-${esc(r.id)}">${esc(r.title)}</h2>
          <p>${esc(r.teaser)}</p>${r.method ? `<p class="study-method">${esc(r.method)}</p>` : ''}
        </div>
      </a></article>`).join('')}</div></div>`;
}
function relatedPubs(r) {
  const refs = new Set(r.relatedIds || []);
  const dois = String(r.relatedDois || '').split('\n');
  return pubs.filter(p=>refs.has(p.cvRef) || refs.has(p.id) || dois.includes(p.doi) && p.doi);
}
function researchDetail(id) {
  const r=research.find(r=>r.id===id);
  if (!r) return notFound();
  const papers = relatedPubs(r);
  return `<div class="shell"><div class="page-intro"><h1>${esc(r.title)}</h1><p class="lead">${esc(r.question)}</p></div>
    <section class="research-reading" aria-label="Research overview"><div class="prose">${paragraphs(r.approach || r.details)}${paragraphs(r.evidence)}</div>
      ${safeURL(r.illustration)?`<figure>${researchImage(r)}${r.illustrationCaption?`<figcaption>${esc(r.illustrationCaption)}</figcaption>`:''}</figure>`:''}
    </section>${renderMedia(r.media)}
    ${r.id==='field-agnostic-beam'?`<details class="interactive-example"><summary>Explore near-field beam depth</summary>${labHTML()}</details>`:''}
    <section class="section">${sectionHead('Related publications','#publications','All publications')}${papers.slice(0,3).map(publication).join('')}
      ${papers.length > 3 ? `<details class="more-papers"><summary>More papers on this topic (${papers.length - 3})</summary>${papers.slice(3).map(publication).join('')}</details>` : ''}</section>
    <a href="#research" class="text-link return-link">All research</a></div>`;
}

const BeamFocusModel = (() => {
  const config = Object.freeze({ wavelength: 0.03, aperture: 1.6, elements: 128, threshold: Math.pow(10, -3 / 10), rangeMin: 3, rangeMax: 10, angleMin: -20, angleMax: 20, mapXMax: 20, mapYMax: 7, gridWidth: 260, gridHeight: 183 });
  const k = 2 * Math.PI / config.wavelength;
  const positions = Float64Array.from({ length: config.elements }, (_, n) => -config.aperture / 2 + n * config.aperture / (config.elements - 1));
  // Exact difference |p - a_n| - |p|, evaluated in a stable algebraic form.
  function pathDifference(x, y, elementY) {
    const distance = Math.hypot(x, y);
    return (elementY * elementY - 2 * y * elementY) / (Math.hypot(x, y - elementY) + distance);
  }
  function steering(range, angleDegrees) {
    const angle = angleDegrees * Math.PI / 180;
    const x = range * Math.cos(angle), y = range * Math.sin(angle);
    const phase = Float64Array.from(positions, e => k * pathDifference(x, y, e));
    return { range, angle, angleDegrees, x, y, phase, real: Float64Array.from(phase, Math.cos), imaginary: Float64Array.from(phase, Math.sin) };
  }
  function gainXY(x, y, target) {
    let real = 0, imaginary = 0;
    for (let n = 0; n < positions.length; n++) {
      const difference = target.phase[n] - k * pathDifference(x, y, positions[n]);
      real += Math.cos(difference); imaginary += Math.sin(difference);
    }
    return (real * real + imaginary * imaginary) / (positions.length * positions.length);
  }
  function axialGain(distance, target) { return gainXY(distance * Math.cos(target.angle), distance * Math.sin(target.angle), target); }
  function refineCrossing(a, b, target) {
    let fa = axialGain(a, target) - config.threshold;
    for (let n = 0; n < 40; n++) {
      const midpoint = (a + b) / 2, fm = axialGain(midpoint, target) - config.threshold;
      if ((fa >= 0) === (fm >= 0)) { a = midpoint; fa = fm; } else b = midpoint;
    }
    return (a + b) / 2;
  }
  // First crossings around the matched focus: the connected central axial lobe.
  function axialWidth(target) {
    const step = 0.025;
    let near = null, far = null;
    for (let r = target.range - step; r >= 0.05; r -= step) {
      if (axialGain(r, target) <= config.threshold) { near = refineCrossing(r, r + step, target); break; }
    }
    for (let r = target.range + step; r <= 200; r += step) {
      if (axialGain(r, target) <= config.threshold) { far = refineCrossing(r - step, r, target); break; }
    }
    return { near, far, width: near !== null && far !== null ? far - near : null };
  }
  return { config, positions, pathDifference, steering, gainXY, axialGain, axialWidth };
})();

function labHTML() {
  return `<section id="beam-section" class="section beam-section" aria-labelledby="beam-section-title">

    <h2 id="beam-section-title">A farther focus has greater depth.</h2>
    <p class="beam-intro">Keep the antenna aperture fixed and move the focus farther away. The high-response region stretches along the range direction.</p>
    <div class="beam-demo" id="beam-demo">
      <div class="beam-plots">
        <div class="beam-plot-heading"><h3>Where the array focuses</h3><span>Relative response [dB]</span></div>
        <canvas id="beam-lab" width="700" height="500" role="img" aria-label="Calculated normalized array-response map. The controls and numerical axial width below describe this graphic.">A calculated array-response map. Use the controls and read the axial width below.</canvas>
        <div class="beam-color-key" aria-label="Colour scale from minus 25 to zero decibels"><span>−25</span><span class="beam-gradient" aria-hidden="true"></span><span>0 [dB]</span></div>
        <p class="beam-map-key"><span class="beam-key-line" aria-hidden="true"></span>Gold segment: the axial −3 [dB] interval</p>
        <p class="beam-preparing" id="beam-preparing" role="status">Preparing the beam view…</p>
      </div>
      <div class="beam-controls">

        <div class="beam-control-group"><label for="focus-angle">Direction <output id="angle-value" for="focus-angle">0 [°]</output></label>
        <input id="focus-angle" type="range" min="-20" max="20" step="1" value="0" aria-describedby="beam-direction-help">
        <p class="beam-control-help" id="beam-direction-help">From the array’s broadside direction.</p></div>
        <div class="beam-control-group"><label for="focus-range">Range <output id="range-value" for="focus-range">6.0 [m]</output></label>
        <input id="focus-range" type="range" min="3" max="10" step="0.1" value="6" aria-describedby="beam-range-help">
        <p class="beam-control-help" id="beam-range-help">The aperture stays fixed at 1.6 [m].</p></div>
        <div class="beam-presets" role="group" aria-label="Compare three focal distances">
          <button type="button" data-beam-range="3">3 [m]</button><button type="button" data-beam-range="6" aria-pressed="true">6 [m]</button><button type="button" data-beam-range="10">10 [m]</button>
        </div>
        <div class="beam-metric"><span>Axial −3 [dB] width</span><strong id="beam-width">—</strong><p id="beam-boundaries">The interval around the selected focus.</p></div>
        <p class="beam-takeaway">At a larger range, the same displacement changes the wavefront curvature less. More positions stay closely matched to the focusing phases.</p>
        <p class="beam-disclaimer">Calculated ideal-array response, normalized to the selected focus. This shows focusing selectivity, not received power or measured performance.</p>
      </div>
      <div class="beam-profile-panel"><div class="beam-profile-heading"><h3>Along the selected direction</h3><span>Same spatial scale</span></div>
        <canvas id="beam-profile" width="700" height="190" role="img" aria-label="Calculated response versus radial distance. A shaded band marks the minus three decibel interval.">The shaded band spans the minus three decibel interval around the focus.</canvas>
      </div>
    </div>
    <div class="sr-only" id="beam-live" role="status" aria-live="polite" aria-atomic="true"></div>
    <details class="beam-model-note"><summary>What is being calculated?</summary>
      <div><p>An ideal uniform linear array has 128 equally weighted point elements across a fixed 1.6 [m] aperture. The wavelength is 0.03 [m]. Every element’s focusing phase uses its exact spherical distance to the chosen point.</p>
      <p>For a test position <math><mi>p</mi></math> and focus <math><msub><mi>p</mi><mn>0</mn></msub></math>, the relative response is</p>
      <div class="beam-formula" tabindex="0" aria-label="Normalized coherent array response">
      <math display="block"><mi>G</mi><mo stretchy="false">(</mo><mi>p</mi><mo stretchy="false">)</mo><mo>=</mo><msup><mrow><mo>|</mo><mfrac><mn>1</mn><mi>N</mi></mfrac><munder><mo>∑</mo><mi>n</mi></munder><msup><mi mathvariant="normal">e</mi><mrow><mi mathvariant="normal">i</mi><msub><mrow><mi mathvariant="normal">Δ</mi><mi>φ</mi></mrow><mi>n</mi></msub><mo stretchy="false">(</mo><mi>p</mi><mo stretchy="false">)</mo></mrow></msup><mo>|</mo></mrow><mn>2</mn></msup></math>
      <math display="block"><msub><mrow><mi mathvariant="normal">Δ</mi><mi>φ</mi></mrow><mi>n</mi></msub><mo stretchy="false">(</mo><mi>p</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mn>2</mn><mi>π</mi></mrow><mi>λ</mi></mfrac><mrow><mo>[</mo><msub><mi>d</mi><mi>n</mi></msub><mo stretchy="false">(</mo><msub><mi>p</mi><mn>0</mn></msub><mo stretchy="false">)</mo><mo>−</mo><msub><mi>d</mi><mi>n</mi></msub><mo stretchy="false">(</mo><mi>p</mi><mo stretchy="false">)</mo><mo>]</mo></mrow></math></div>
      <p>Here <math><msub><mi>d</mi><mi>n</mi></msub></math> is the distance to element <math><mi>n</mi></math>. The focus is normalized to 1, or 0 [dB]. The gold interval joins the nearest −3 [dB] crossings on either side of the focus, along the selected direction.</p>
      <p>This phase-only comparison deliberately omits <math><mfrac><mn>1</mn><mi>r</mi></mfrac></math> amplitude spreading, element patterns, mutual coupling, bandwidth, noise, and multipath. An absolute received-power plot could peak elsewhere and is not shown here. The map is spatially sampled; the interval endpoints use a separate, more precise numerical calculation. The diagram is a 2D slice, not a complete 3D radiation pattern.</p>
      <p>Finite axial widths are shown within this example’s 3–10 [m] and ±20 [°] control ranges. Finite-depth focusing is not guaranteed for every array or distance. ${link('https://arxiv.org/abs/2306.12367', 'Background on finite beam depth')}</p></div>
    </details>
  </section>`;
}

function initLab() {
  const root = document.getElementById('beam-demo');
  if (!root || root.dataset.initialized) return;
  root.dataset.initialized = 'true';
  const model = BeamFocusModel, cfg = model.config;
  const field = document.getElementById('beam-lab'), profile = document.getElementById('beam-profile');
  const angleInput = document.getElementById('focus-angle'), rangeInput = document.getElementById('focus-range');
  const angleOutput = document.getElementById('angle-value'), rangeOutput = document.getElementById('range-value');
  const widthOutput = document.getElementById('beam-width'), boundaries = document.getElementById('beam-boundaries');
  const preparing = document.getElementById('beam-preparing'), live = document.getElementById('beam-live');
  const plotBuffer = document.createElement('canvas'); plotBuffer.width = cfg.gridWidth; plotBuffer.height = cfg.gridHeight;
  const bufferContext = plotBuffer.getContext('2d'), fieldContext = field.getContext('2d'), profileContext = profile.getContext('2d');
  if (!bufferContext || !fieldContext || !profileContext) {
    preparing.textContent = 'This browser cannot display the interactive canvas. The model explanation is available below.';
    angleInput.disabled = true; rangeInput.disabled = true;
    root.querySelectorAll('[data-beam-range]').forEach(button => { button.disabled = true; });
    return;
  }
  const pixels = bufferContext.createImageData(cfg.gridWidth, cfg.gridHeight);
  const bins = 65536, phaseScale = bins / (2 * Math.PI), phaseMask = bins - 1;
  let phaseGrid = null, lookupReal = null, lookupImaginary = null;
  let ready = false, started = false, stopped = false, scheduled = 0, prepareFrame = 0, pendingAnnouncement = false;
  let lastRenderedState = '', target, metrics, resizeObserver, intersectionObserver;
  const palette = new Uint8ClampedArray(256 * 3);
  const stops = [[0, 246, 250, 255], [0.35, 205, 231, 249], [0.67, 57, 146, 210], [0.87, 6, 64, 130], [1, 245, 173, 44]];
  for (let i = 0; i < 256; i++) { const t = i / 255; let a = stops[0], b = stops[1]; for (let s = 1; s < stops.length; s++) { b = stops[s]; a = stops[s - 1]; if (t <= b[0]) break; } const f = (t - a[0]) / (b[0] - a[0]); for (let c = 0; c < 3; c++) palette[i * 3 + c] = a[c + 1] + f * (b[c + 1] - a[c + 1]); }
  function state() { return { angle: Number(angleInput.value), range: Number(rangeInput.value) }; }
  function updateNumbers(announce = false) {
    const s = state(); target = model.steering(s.range, s.angle); metrics = model.axialWidth(target);
    angleOutput.textContent = s.angle + ' [°]'; rangeOutput.textContent = s.range.toFixed(1) + ' [m]';
    angleInput.setAttribute('aria-valuetext', s.angle + ' degrees from broadside'); rangeInput.setAttribute('aria-valuetext', s.range.toFixed(1) + ' metres');
    widthOutput.textContent = metrics.width === null ? 'Outside this view' : metrics.width.toFixed(2) + ' [m]';
    boundaries.textContent = metrics.width === null ? 'A finite −3 [dB] interval was not found.' : metrics.near.toFixed(2) + '–' + metrics.far.toFixed(2) + ' [m] along the selected direction';
    root.querySelectorAll('[data-beam-range]').forEach(button => button.setAttribute('aria-pressed', Math.abs(Number(button.dataset.beamRange) - s.range) < 0.001));
    const description = 'Focus at ' + s.range.toFixed(1) + ' metres and ' + s.angle + ' degrees. Axial minus three decibel width ' + (metrics.width === null ? 'not finite within the search interval.' : metrics.width.toFixed(2) + ' metres, from ' + metrics.near.toFixed(2) + ' to ' + metrics.far.toFixed(2) + ' metres.');
    field.setAttribute('aria-label', 'Calculated normalized array-response map. ' + description);
    profile.setAttribute('aria-label', 'Calculated radial response profile. ' + description);
    if (announce) live.textContent = description;
  }
  function fitCanvas(canvas, context, chart = false) {
    const width = Math.max(230, canvas.getBoundingClientRect().width);
    const height = chart ? 176 : (width - 53) * (14 / 20) + 57;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.height = height + 'px';
    const targetWidth = Math.round(width * ratio), targetHeight = Math.round(height * ratio);
    if (canvas.width !== targetWidth || canvas.height !== targetHeight) { canvas.width = targetWidth; canvas.height = targetHeight; }
    context.setTransform(ratio, 0, 0, ratio, 0, 0); context.clearRect(0, 0, width, height);
    return { width, height, left: 37, top: 11, plotWidth: width - 53, plotHeight: height - 57 };
  }
  function axisLabel(ctx, text, x, y, align = 'center') { ctx.font = '13px "Latin Modern Math", serif'; ctx.fillStyle = '#3e576c'; ctx.textAlign = align; ctx.fillText(text, x, y); }
  function drawMap() {
    const g = fitCanvas(field, fieldContext), ctx = fieldContext;
    const px = x => g.left + x / cfg.mapXMax * g.plotWidth;
    const py = y => g.top + (cfg.mapYMax - y) / (2 * cfg.mapYMax) * g.plotHeight;
    ctx.drawImage(plotBuffer, g.left, g.top, g.plotWidth, g.plotHeight);
    ctx.strokeStyle = '#a8c3d8'; ctx.lineWidth = 0.65;
    for (const x of [0, 5, 10, 15, 20]) { ctx.beginPath(); ctx.moveTo(px(x), g.top); ctx.lineTo(px(x), g.top + g.plotHeight); ctx.stroke(); axisLabel(ctx, String(x), px(x), g.top + g.plotHeight + 17); }
    for (const y of [-6, -3, 0, 3, 6]) { ctx.beginPath(); ctx.moveTo(g.left, py(y)); ctx.lineTo(g.left + g.plotWidth, py(y)); ctx.stroke(); axisLabel(ctx, String(y), g.left - 8, py(y) + 4, 'right'); }
    axisLabel(ctx, 'Downrange 𝑥 [m]', g.left + g.plotWidth / 2, g.height - 7);
    ctx.save(); ctx.translate(11, g.top + g.plotHeight / 2); ctx.rotate(-Math.PI / 2); axisLabel(ctx, 'Cross-range 𝑦 [m]', 0, 0); ctx.restore();
    // Array length is to scale. This line represents all 128 elements.
    ctx.strokeStyle = '#081f3c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px(0), py(-cfg.aperture / 2)); ctx.lineTo(px(0), py(cfg.aperture / 2)); ctx.stroke();
    const cos = Math.cos(target.angle), sin = Math.sin(target.angle);
    ctx.save(); ctx.beginPath(); ctx.rect(g.left, g.top, g.plotWidth, g.plotHeight); ctx.clip();
    ctx.strokeStyle = '#36658b'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(24 * cos), py(24 * sin)); ctx.stroke(); ctx.setLineDash([]);
    if (metrics.near !== null && metrics.far !== null) {
      ctx.strokeStyle = '#fffdf3'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px(metrics.near * cos), py(metrics.near * sin)); ctx.lineTo(px(metrics.far * cos), py(metrics.far * sin)); ctx.stroke();
      ctx.strokeStyle = '#b36111'; ctx.lineWidth = 2.4; ctx.stroke();
      for (const distance of [metrics.near, metrics.far]) { const x = px(distance * cos), y = py(distance * sin), nx = -Math.sin(target.angle), ny = -Math.cos(target.angle); ctx.beginPath(); ctx.moveTo(x - nx * 5, y - ny * 5); ctx.lineTo(x + nx * 5, y + ny * 5); ctx.stroke(); }
    }
    const fx = px(target.x), fy = py(target.y); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#123660'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#081f3c'; ctx.font = '600 12px "DM Sans", Arial, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('Focus', fx + 9, fy - 10);
    ctx.restore();
  }
  function drawProfile() {
    const g = fitCanvas(profile, profileContext, true), ctx = profileContext;
    const px = distance => g.left + distance / 20 * g.plotWidth;
    const py = db => g.top + (0 - db) / 25 * g.plotHeight;
    ctx.fillStyle = '#f7fafe'; ctx.fillRect(g.left, g.top, g.plotWidth, g.plotHeight);
    if (metrics.near !== null && metrics.far !== null) { ctx.fillStyle = '#f4e7c9'; ctx.fillRect(px(metrics.near), g.top, px(metrics.far) - px(metrics.near), g.plotHeight); }
    ctx.strokeStyle = '#cdddea'; ctx.lineWidth = 0.7;
    for (const db of [0, -10, -20]) { ctx.beginPath(); ctx.moveTo(g.left, py(db)); ctx.lineTo(g.left + g.plotWidth, py(db)); ctx.stroke(); axisLabel(ctx, String(db), g.left - 7, py(db) + 4, 'right'); }
    for (const distance of [0, 5, 10, 15, 20]) axisLabel(ctx, String(distance), px(distance), g.top + g.plotHeight + 17);
    ctx.strokeStyle = '#9c530a'; ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(g.left, py(-3)); ctx.lineTo(g.left + g.plotWidth, py(-3)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#794205'; ctx.font = '13px "Latin Modern Math", serif'; ctx.textAlign = 'right'; ctx.fillText('−3 [dB]', g.left + g.plotWidth - 4, py(-3) - 4);
    ctx.strokeStyle = '#095993'; ctx.lineWidth = 1.8; ctx.beginPath();
    for (let i = 0; i <= 350; i++) { const distance = 0.05 + i / 350 * 19.95, db = Math.max(-25, 10 * Math.log10(Math.max(model.axialGain(distance, target), 1e-12))); if (!i) ctx.moveTo(px(distance), py(db)); else ctx.lineTo(px(distance), py(db)); }
    ctx.stroke();
    ctx.fillStyle = '#095993'; ctx.beginPath(); ctx.arc(px(target.range), py(0), 3.3, 0, 2 * Math.PI); ctx.fill();
    axisLabel(ctx, 'Radial distance [m]', g.left + g.plotWidth / 2, g.height - 7);
  }
  function renderHeatmap() {
    const targetIndex = Uint16Array.from(target.phase, phase => Math.round(phase * phaseScale) & phaseMask);
    const n = cfg.elements, normalization = 1 / (n * n);
    for (let point = 0; point < cfg.gridWidth * cfg.gridHeight; point++) {
      const offset = point * n; let real = 0, imaginary = 0;
      for (let element = 0; element < n; element++) { const phase = (targetIndex[element] - phaseGrid[offset + element]) & phaseMask; real += lookupReal[phase]; imaginary += lookupImaginary[phase]; }
      const gain = (real * real + imaginary * imaginary) * normalization;
      const db = Math.max(-25, Math.min(0, 10 * Math.log10(Math.max(gain, 1e-12))));
      const color = Math.round((db + 25) / 25 * 255) * 3, out = point * 4;
      pixels.data[out] = palette[color]; pixels.data[out + 1] = palette[color + 1]; pixels.data[out + 2] = palette[color + 2]; pixels.data[out + 3] = 255;
    }
    bufferContext.putImageData(pixels, 0, 0);
  }
  function paint() {
    scheduled = 0;
    if (stopped || !root.isConnected) return;
    const s = state(), key = s.angle + ':' + s.range;
    updateNumbers(pendingAnnouncement); pendingAnnouncement = false;
    if (ready) { if (lastRenderedState !== key) { renderHeatmap(); lastRenderedState = key; } drawMap(); }
    drawProfile();
  }
  function schedule(announce = false) { pendingAnnouncement = pendingAnnouncement || announce; if (!scheduled) scheduled = requestAnimationFrame(paint); }
  function prepare() {
    if (started || stopped || !root.isConnected) return;
    started = true;
    phaseGrid = new Uint16Array(cfg.gridWidth * cfg.gridHeight * cfg.elements);
    lookupReal = new Float32Array(bins); lookupImaginary = new Float32Array(bins);
    for (let i = 0; i < bins; i++) { lookupReal[i] = Math.cos(2 * Math.PI * i / bins); lookupImaginary[i] = Math.sin(2 * Math.PI * i / bins); }
    const factor = bins / cfg.wavelength; let row = 0;
    function chunk() {
      prepareFrame = 0;
      if (stopped || !root.isConnected) return;
      const endRow = Math.min(row + 8, cfg.gridHeight);
      for (; row < endRow; row++) {
        const y = cfg.mapYMax - row / (cfg.gridHeight - 1) * (2 * cfg.mapYMax);
        for (let col = 0; col < cfg.gridWidth; col++) {
          const x = col / (cfg.gridWidth - 1) * cfg.mapXMax, offset = (row * cfg.gridWidth + col) * cfg.elements;
          // No sample is exactly on an element because the even ULA has no centre element.
          for (let n = 0; n < cfg.elements; n++) phaseGrid[offset + n] = Math.round(model.pathDifference(x, y, model.positions[n]) * factor) & phaseMask;
        }
      }
      if (row < cfg.gridHeight) prepareFrame = requestAnimationFrame(chunk);
      else { ready = true; preparing.hidden = true; root.dataset.ready = 'true'; schedule(); }
    }
    prepareFrame = requestAnimationFrame(chunk);
  }
  angleInput.addEventListener('input', () => schedule()); rangeInput.addEventListener('input', () => schedule());
  angleInput.addEventListener('change', () => schedule(true)); rangeInput.addEventListener('change', () => schedule(true));
  root.querySelectorAll('[data-beam-range]').forEach(button => button.addEventListener('click', () => { rangeInput.value = button.dataset.beamRange; schedule(true); }));
  updateNumbers(); drawProfile();
  document.fonts?.load('13px "Latin Modern Math"').then(()=>{if(!stopped)schedule();});
  if ('ResizeObserver' in window) { resizeObserver = new ResizeObserver(() => schedule()); resizeObserver.observe(root.querySelector('.beam-plots')); }
  if ('IntersectionObserver' in window) { intersectionObserver = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { intersectionObserver.disconnect(); prepare(); } }, { rootMargin: '250px' }); intersectionObserver.observe(root); } else prepare();
  window.addEventListener('hashchange', () => { stopped = true; cancelAnimationFrame(scheduled); cancelAnimationFrame(prepareFrame); resizeObserver?.disconnect(); intersectionObserver?.disconnect(); phaseGrid = null; lookupReal = null; lookupImaginary = null; }, { once: true });
}

function authorText(value) {
  return esc(value).replace(/(^|, | and )(H\. Park|Hyunwoo Park)(?=,| and |$)/g, '$1<strong>$2</strong>');
}
function publication(p) {
  const doi = doiURL(p);
  const title = esc(p.title);
  const kind = publicationType(p);
  return `<article class="publication" tabindex="-1" id="pub-${esc(p.cvRef)}"><div>
    <div class="paper-heading"><h3>${link(doi || p.pdfUrl, title) || title}</h3>
      <span class="paper-type" data-type="${esc(kind)}">${esc(kind)}</span></div>
    <p class="authors">${authorText(p.authors)}</p>
    <p class="venue">${esc(p.citation || p.venue)}${p.status === 'Accepted' ? ' · Accepted' : ''}</p>
    ${p.summary ? `<p class="paper-summary">${esc(p.summary)}</p>` : ''}
    <div class="pub-links">${link(doi, 'DOI')}${link(p.pdfUrl,icon('cv') + 'PDF')}${link(p.codeUrl, 'Code')}${link(p.videoUrl, 'Video')}<button type="button" data-cite="${esc(p.cvRef)}" aria-haspopup="dialog" aria-label="View BibTeX for ${title}">${icon('cite')}BibTeX</button></div>
    ${p.contribution ? `<details><summary>Research contribution</summary><p class="paper-summary">${esc(p.contribution)}</p></details>` : ''}
  </div></article>`;
}
function publicationType(p) {
  return p.status === 'Preprint' ? 'Preprint' : p.type;
}
function publicationPage() {
  const years = [...new Set(pubs.map(p => p.year))].sort((a, b) => b - a);
  const topics = [...new Set(pubs.map(p => p.topic).filter(Boolean))];
  const types = [...new Set(pubs.map(publicationType).filter(Boolean))];
  return `<div class="shell"><div class="page-intro"><h1>Publications</h1></div>
    <div class="catalog"><div class="filters" role="search" aria-label="Find publications">
      <label class="search-wrap">${icon('search')}<span class="sr-only">Search title, author, topic, or venue</span><input id="pub-search" type="search" placeholder="Search publications"></label>
      <button type="button" id="filters-button" aria-expanded="false" aria-controls="filter-options">
        <svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.6" fill="none" aria-hidden="true"><path d="M1 6h4m4 0h10M1 14h10m4 0h4"/><circle cx="7" cy="6" r="2"/><circle cx="13" cy="14" r="2"/></svg>
        <span>Filters<span id="filters-count"></span></span></button>
      <div id="filter-options">
        <label class="sr-only" for="pub-year">Publication year</label><select id="pub-year"><option value="">All years</option>${years.map(y => `<option>${esc(y)}</option>`).join('')}</select>
        <label class="sr-only" for="pub-type">Publication type</label><select id="pub-type"><option value="">All types</option>${types.map(type => `<option>${esc(type)}</option>`).join('')}</select>
        <div class="filter-tags" role="group" aria-label="Research topic">${['All topics', ...topics].map(t => `<button type="button" class="filter-tag" data-topic="${esc(t)}" aria-pressed="${t === topic}">${esc(t)}</button>`).join('')}</div>
      </div>
    </div></div>
    <div class="results-bar">
      <span id="result-count" role="status" aria-live="polite">${pubs.length} of ${pubs.length} publications</span>
      <button type="button" class="text-link" id="export-bib" aria-label="Export displayed BibTeX">Export<span class="export-extra"> displayed</span> BibTeX</button>
    </div>
    <div id="pub-results">${publicationRows([...pubs].sort(paperOrder))}</div></div>`;
}
function paperOrder(a, b) {
  return Number(b.year) - Number(a.year) || Number(a.type === 'Conference') - Number(b.type === 'Conference');
}
function getFiltered() {
  const normalized = value => value.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase().replace(/[‐‑–—-]+/g, ' ').replace(/\s+/g,' ').trim();
  const q = normalized(document.querySelector('#pub-search').value);
  const year = document.querySelector('#pub-year').value;
  const type = document.querySelector('#pub-type').value;
  return pubs.filter(p => (!q || normalized([p.title,p.authors,p.venue,p.citation,p.topic,p.summary,p.contribution,p.doi].join(' ')).includes(q))
    && (!year || String(p.year) === year) && (!type || publicationType(p) === type)
    && (topic === 'All topics' || p.topic === topic)).sort(paperOrder);
}
function publicationRows(list) {
  if (!list.length) return '<div class="empty-state"><h3>No publications match.</h3><button id="reset-filters" class="button secondary">Reset filters</button></div>';
  const groups = new Map();
  for (const paper of list) {
    const year = String(paper.year);
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(paper);
  }
  return Array.from(groups, ([year, papers]) =>
    `<section class="pub-year"><h2 class="pub-group-label">${esc(year)}</h2><div>${papers.map(publication).join('')}</div></section>`).join('');

}
function updatePubs() {
  const list = getFiltered();
  const filters = Number(!!document.getElementById('pub-year').value)
    + Number(!!document.getElementById('pub-type').value) + Number(topic !== 'All topics');
  document.getElementById('filters-count').textContent = filters ? ` (${filters})` : '';
  document.getElementById('result-count').textContent = `${list.length} of ${pubs.length} publications`;
  document.getElementById('export-bib').disabled = !list.length;
  document.getElementById('pub-results').innerHTML = publicationRows(list);
}
function setupCatalog() {
  const button = document.getElementById('filters-button');
  const options = document.getElementById('filter-options');
  const small = matchMedia('(max-width:760px)');
  const search = document.getElementById('pub-search');
  function expand(on) {
    if (!on && options.contains(document.activeElement)) button.focus();
    button.setAttribute('aria-expanded', String(on));
  }
  small.addEventListener?.('change', () => expand(!small.matches || options.contains(document.activeElement)));
  expand(!small.matches);
  button.onclick = () => expand(button.getAttribute('aria-expanded') === 'false');
  options.addEventListener('keydown', event => {
    if (small.matches && event.key === 'Escape') expand(false);
  });
  search.addEventListener('input', updatePubs);
  for (const id of ['pub-year','pub-type']) document.getElementById(id).addEventListener('change', updatePubs);
  document.getElementById('export-bib').onclick = () =>
    download(getFiltered().map(bib).join('\n\n'), 'hyunwoo-park-publications.bib', 'application/x-bibtex');
  document.addEventListener('click', event => {
    const tag = event.target.closest('[data-topic]');
    const clear = event.target.closest('#reset-filters');
    if (!tag && !clear) return;
    if (clear) {
      document.querySelectorAll('.filters input,.filters select').forEach(el => el.value = '');
      search.focus();
    }
    topic = tag ? tag.dataset.topic : 'All topics';
    document.querySelectorAll('[data-topic]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.topic === topic)));
    updatePubs();
  });
  window.addEventListener('pageshow', event => {
    // Browsers may restore form values independently of the filtered markup.
    if (!event.persisted && !location.hash && getFiltered().length !== pubs.length) updatePubs();
  });
}
function bib(p) {
  // Preserve the author's BibTeX, including capitalization braces.
  if (typeof p.bibtex === 'string' && p.bibtex.trim()) {
    return p.bibtex.trim();
  }

  // Build a minimal citation from the available fields for new records.
  const escape = value => String(value ?? '')
    .replace(/(?<!\\)([&%_$#])/g, '\\$1');
  const protect = value => escape(value).replace(
    /(?<![A-Za-z{])(IEEE|ISAC|SLAM|MIMO|MISO|OFDM|FTM|RSSI|RSS|UAV|DRL|DQN|DNN|USRP|IR|UWB|AMC|DoA|DOA|LEO|UE|BS|ML|THz|mmWave|WiFi|6G|5G|MUSIC|STAP|Rydberg)(?![A-Za-z}])/g,
    '{$1}'
  );
  const authors = String(p.authors ?? '').replace(/,?\s+and\s+/g, ', ')
    .split(/,\s*/).filter(Boolean).map(escape).join(' and ');
  const type = p.type === 'Journal' ? 'article' : 'inproceedings';
  const fields = {
    author: authors,
    title: protect(p.title),
    [type === 'article' ? 'journal' : 'booktitle']: protect(p.venue),
    year: escape(p.year),
    doi: escape(p.doi)
  };
  return `@${type}{Park${p.year}${p.cvRef},\n` + Object.entries(fields)
    .filter(([, value]) => value.trim() !== '')
    .map(([name, value]) => `  ${name.padEnd(9)} = {${value}},`)
    .join('\n') + '\n}';
}
function download(text,name,type='text/plain'){const u=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);}
function toast(s){const el=document.querySelector('#toast');el.textContent=s;el.classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('visible'),2500);}
async function copyText(s){try{await navigator.clipboard.writeText(s);toast('Citation copied.');}catch{let t=document.createElement('textarea');t.value=s;(document.querySelector('dialog[open]')||document.body).append(t);t.select();let ok=document.execCommand('copy');t.remove();toast(ok?'Citation copied.':'Please select the citation text and copy it.');}}
function cvBlock(category){const list=D.achievements.filter(a=>a.category===category);if(!list.length)return '';return `<section class="cv-block"><h2>${esc(category)}</h2><div>${list.map(a=>`<article class="cv-item"><time>${esc(a.date)}</time><div><h3>${esc(a.title)}</h3><p>${esc(a.description)}</p>${a.url?link(a.url,esc(a.linkText || 'Related resource'),'text-link'):''}</div></article>`).join('')}</div></section>`;}
function about(){return `<div class="shell"><div class="page-intro"><h1>Biography</h1></div><section class="about-hero"><div><img class="portrait" src="${esc(safeURL(P.portrait))}" alt="Portrait of ${esc(P.name)}" width="413" height="531"><div class="portrait-caption">${icon("pin")}${esc(P.location)}</div></div><div class="bio">${paragraphs(P.biography)}${link(P.cvUrl,icon('cv')+'View CV','button')}</div></section>${['Experience','Education','Awards','Teaching','Talks','Service','Patents','Research Projects','Skills','Mentoring'].map(cvBlock).join('')}</div>`;}
function newsLinks(entry) {
  const links = (entry.relatedLinks || []).map(({href, label}) => {
    const path = String(href || '').trim();
    if (!label || !path) return '';
    if (/^https?:\/\//i.test(path)) return link(path, esc(label), 'related-resource');
    const [route, fragment] = path.replace(/^\/+/, '').split('#');
    const slug = route.replace(/\/+$/, '');
    const ref = fragment?.replace(/^pub-/, '');
    if (fragment && (slug !== 'publications' || !pubs.some(p => p.cvRef === ref))) return '';
    if (!['research', 'publications', 'about', 'contact', 'news'].includes(slug)
        && !research.some(r => slug === 'research/' + r.id) && !D.news.some(n => slug === 'news/' + n.id)) return '';
    const anchor = ref ? '#pub-' + ref : '';
    return `<a class="related-resource" href="#${esc(slug + anchor)}">${esc(label)}</a>`;
  }).join('');
  return links ? `<aside class="related-reading" aria-label="Related resources">${links}</aside>` : '';
}
function newsPage(id) {
  const tag = n => n.category ? `<span class="update-type">${esc(n.category)}</span>` : '';
  if (!id) return `<div class="shell"><div class="page-intro"><h1>Updates</h1></div>
    <div class="news-full timeline">${D.news.map(n => `<article><time>${esc(n.date)}</time>
      <div class="update-copy"><div class="update-heading"><h2><a href="#news/${esc(n.id)}">${esc(n.title)}</a></h2>${tag(n)}</div>
      ${paragraphs(n.text || n.body)}</div></article>`).join('')}</div></div>`;
  const index = D.news.findIndex(n => n.id === id);
  const entry = D.news[index];
  if (!entry) return notFound();
  const sibling = (item, direction) => item ? `<a href="#news/${esc(item.id)}" class="update-${direction.toLowerCase()}">
    <span>${direction === 'Older' ? '← Older' : 'Newer →'}</span>${esc(item.title)}</a>` : '';
  const neighbors = sibling(D.news[index + 1], 'Older') + sibling(D.news[index - 1], 'Newer');
  const publication = entry.titleRef && pubs.find(p => p.cvRef === entry.titleRef);
  const text = entry.body || entry.text || '';
  const body = publication ? text.replace(/“[^”]+”/, () => '“' + publication.title + '”') : text;
  return `<div class="shell"><div class="page-intro"><h1>${esc(entry.title)}</h1></div>
    <article class="news-full update-detail">
      <header class="update-meta"><a href="#news" class="text-link">← All updates</a>
        <div><time>${esc(entry.date)}</time>${tag(entry)}</div></header>
      ${paragraphs(body)}${renderMedia(entry.media)}${newsLinks(entry)}
      ${neighbors ? `<div class="update-nav" role="navigation" aria-label="Other updates">${neighbors}</div>` : ''}
    </article></div>`;
}
function renderMedia(media){return (media||[]).map(m=>{let url=safeURL(m.url||m.src);if(!url)return '';return /\.(mp4|webm)(\?|$)/i.test(url)?`<video controls playsinline preload="none" src="${esc(url)}" aria-label="${esc(m.title||m.caption||'Research video')}"></video>`:/\.(jpg|jpeg|png|webp)(\?|$)/i.test(url)?`<figure><img loading="lazy" src="${esc(url)}" alt="${esc(m.alt||m.caption||'Research image')}"><figcaption>${esc(m.caption||'')}</figcaption></figure>`:link(url,esc(m.title||m.caption||'Related media')+'','text-link');}).join('');}
function contact() {
  const affiliation = [P.department, P.institution, P.location].filter(Boolean).map(esc).join('<br>');
  return `<div class="shell"><div class="page-intro"><h1>Contact</h1></div>
    <div class="contact-grid">
      <section class="email-panel" aria-label="Email">
        <div class="email-row">${link('mailto:' + P.email, esc(P.email), 'contact-email')}
          <button type="button" class="copy-email">${icon('papers')}<span>Copy email</span></button>
        </div>
        <div id="copy-status" role="status" aria-live="polite"></div>
        <p>${esc(P.contactIntroduction || 'For research inquiries, collaboration, and invited talks, please reach out via email.')}</p>
      </section>
      <section class="contact-side" aria-label="Affiliation and profiles">
        <h2>${link(P.labUrl, esc(P.lab)) || esc(P.lab)}</h2>
        <p>${affiliation}</p>
        <div class="contact-links">${profileLinks()}${link(P.cvUrl, icon('cv') + 'View CV')}</div>
      </section>
    </div></div>`;
}
function setupEmailCopy() {
  const button = document.querySelector('.copy-email');
  if (!button) return;
  const label = button.querySelector('span');
  const status = document.getElementById('copy-status');
  let resetTimer;
  button.addEventListener('click', async () => {
    clearTimeout(resetTimer);
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(P.email);
      button.classList.add('copied');
      label.textContent = 'Copied';
      status.className = 'sr-only';
      status.textContent = 'Email address copied.';
      resetTimer = setTimeout(() => {
        label.textContent = 'Copy email';
        button.classList.remove('copied');
        status.textContent = '';
      }, 2500);
    } catch {
      label.textContent = 'Copy email';
      button.classList.remove('copied');
      status.className = 'copy-error';
      status.textContent = 'Select the email address and copy it manually.';
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('.contact-email'));
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  });
}
function notFound(){return '<div class="shell"><div class="page-intro"><h1>Research page unavailable.</h1><p>This research page may have moved.</p><a class="button" style="margin-top:25px" href="#research">Explore research</a></div></div>';}
function renderStaticRoute(route) {
  const [section, id] = route.split('/');
  const views = {home, research: () => id ? researchDetail(id) : researchPage(),
    publications: publicationPage, about, news: () => newsPage(id), contact};
  return {main: Object.hasOwn(views, section) ? views[section]() : notFound(), footer: footer(section)};
}

// Old emails and publications may still link to fragment-based pages.
function migrateLegacyLink() {
  if (!location.hash || document.URL.startsWith('about:')) return false;
  const legacy = location.hash.slice(1);
  const aliases = {
    'research/near-field-beam': 'research/field-agnostic-beam',
    'research/radio-learning': 'research/radio-sensing',
    'research/isac-experiments': 'research/radio-sensing',
    'research/learning-digital-twins': 'research/field-agnostic-beam'
  };
  const known = new Set(['home', 'research', 'publications', 'about', 'news', 'contact',
    ...research.map(r => 'research/' + r.id), ...D.news.map(n => 'news/' + n.id)]);
  const route = Object.hasOwn(aliases, legacy) ? aliases[legacy] : legacy;
  if (!known.has(route)) return false;
  const suffix = location.protocol === 'file:' ? 'index.html' : '';
  const target = new URL(assetRoot + (route === 'home' ? '' : route + '/') + suffix, location.href);
  target.search = location.search;
  location.replace(target.href);
  return true;
}

/* Keep the header usable with a keyboard and when changing screen orientation. */
function setupDesign() {
  const nav = document.getElementById('navigation');
  const toggle = document.querySelector('.menu-toggle');
  function closeNavigation() {
    if (!nav.classList.contains('open')) return;
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded','false');
  }
  document.addEventListener('pointerdown',event=>{
    if (!event.target.closest('.site-header')) closeNavigation();
  });
  document.addEventListener('focusin',event=>{
    if (!event.target.closest('.site-header')) closeNavigation();
  });
  const size = matchMedia('(max-width:940px)');
  size.addEventListener?.('change',closeNavigation);
  window.addEventListener('pagehide',closeNavigation);
  toggle.onclick = () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      closeNavigation();
      toggle.focus();
    }
  });
  const field = document.querySelector('.architecture');
  if (field) drawField(field);
}

/* The terrain remains visible beneath the animated field and without JavaScript. */
function drawField(host) {
  const canvas = document.createElement('canvas');
  canvas.className='phase-field';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  host.append(canvas);
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const narrow=matchMedia('(max-width:760px)');
  let width=0,height=0,frame=0,visible=true,last=0,start=0,until=0;
  let pointerX=.32,pointerY=0,focus=.32,lift=0,phase=0;
  function paint() {
    if(!width || !height) return;
    ctx.clearRect(0,0,width,height);
    const rows=20, cols=Math.ceil(width/5.15);
    const fade=ctx.createLinearGradient(0,0,width,0);
    fade.addColorStop(0,'rgba(77,165,218,.17)');
    fade.addColorStop(.17,'rgba(106,203,249,.68)');
    fade.addColorStop(.49,'rgba(93,199,254,.83)');
    fade.addColorStop(.78,'rgba(52,151,245,.35)');
    fade.addColorStop(1,'rgba(121,222,255,.08)');
    ctx.fillStyle=fade;
    for(let i=0;i<rows;i++){
      const depth=i/(rows-1);
      const scale=1+depth*.38;
      const amplitude=(.16-.13*depth)*height;
      const base=height*(.46+.45*depth*depth);
      const size=.5+depth*.38;
      ctx.globalAlpha=.3+.54*Math.pow(Math.cos(depth*3.35),2);
      ctx.beginPath();
      for(let j=0;j<cols*1.18;j++){
        const u=(j/cols-.48)*scale+.48;
        if (u<-.005 || u>1.005) continue;
        const x=u*width;
        const d=(u-focus)*6.8;
        const wave=Math.sin(10*u-1.18*depth+phase)*Math.cos(5*u+1.6*depth+.3);
        const left=Math.sin(17*u+2*depth-phase*.64)*.44;
        const y=base+(wave+left)*amplitude-height*lift*.3*(1-depth)*Math.exp(-d*d);
        ctx.moveTo(x+size,y);
        ctx.arc(x,y,size,0,Math.PI*2);
      }
      ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function tick(now) {
    frame=0;
    if(!visible || narrow.matches || document.hidden) return;
    if(now-last>32 || !last) {
      const step=Math.min(60,now-last)/1000;
      last=now;
      focus+=(pointerX-focus)*Math.min(1,step*6);
      lift+=(pointerY-lift)*Math.min(1,step*5);
      phase+=step*.65*Math.min(1,Math.max(0,until-now)/960);
      paint();
    }
    if(now<until && !motion.matches) frame=requestAnimationFrame(tick);
  }
  function wake(duration=1900) {
    if(motion.matches || narrow.matches || !visible || document.hidden) return;
    until=performance.now()+duration;
    if(!frame) frame=requestAnimationFrame(tick);
  }
  function fit() {
    const box=canvas.getBoundingClientRect();
    width=Math.round(box.width);
    height=Math.round(box.height);
    const dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    paint();
  }
  if('ResizeObserver' in window) new ResizeObserver(fit).observe(canvas);
  else window.addEventListener('resize',fit,{passive:true});
  if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible && !start) { start=performance.now(); wake(3600); }
  }).observe(host);
  const scene=host.parentElement;
  scene.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse' || motion.matches || narrow.matches) return;
    const box=host.getBoundingClientRect();
    pointerX=(e.clientX-box.left)/box.width;
    pointerY=Math.max(.1,(e.clientY-box.top)/box.height);
    wake();
  },{passive:true});
  scene.addEventListener('pointerleave',()=>{pointerY=0;wake()},{passive:true});
  fit();
}

function setupCitations() {
  const dialog = document.getElementById('citation-dialog');
  if (!dialog) return;
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => document.getElementById('toast').classList.remove('visible'));
  document.getElementById('copy-citation').onclick = () => copyText(citation);
  document.getElementById('download-citation').onclick = () =>
    download(citation, citationKey.replace(/[^a-z0-9._-]/gi,'-') + '.bib', 'application/x-bibtex');
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-cite]');
    if (!trigger) return;
    const paper = pubs.find(p => p.cvRef === trigger.dataset.cite);
    if (!paper) return;
    citation = bib(paper);
    citationKey = citation.match(/@[a-z]+\s*[{(]\s*([^,\s]+)/i)?.[1] || `Park${paper.year}${paper.cvRef}`;
    document.getElementById('citation-text').textContent = citation;
    dialog.showModal();
  });
}

function activatePage() {
  if (migrateLegacyLink()) return;
  setupDesign();
  const main = document.querySelector('#main');
  if (location.protocol === 'file:') {
    for (const anchor of document.querySelectorAll('a[href]')) {
      if (anchor.protocol === 'file:' && anchor.pathname.endsWith('/')) {
        const url = new URL(anchor.href);
        url.pathname += 'index.html';
        anchor.href = url.href;
      }
    }
  }
  window.addEventListener('hashchange', migrateLegacyLink);
  if (document.body.dataset.route === 'publications') setupCatalog();
  setupCitations();
  setupEmailCopy();
  const example = main.querySelector('.interactive-example');
  if (example) example.addEventListener('toggle', () => { if (example.open) initLab(); });
  document.addEventListener('click', event => {
    if (event.target.closest('.skip')) {
      event.preventDefault();
      main.focus();
      main.scrollIntoView();
    }
    const jump = event.target.closest('[data-scroll-to]');
    if (jump) document.getElementById(jump.dataset.scrollTo)?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth', block:'start'
    });
  });
}
if (buildMode) window.renderStaticRoute = renderStaticRoute;
else activatePage();
