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
const link=(url,label,cls='')=>safeURL(url)?`<a class="${cls}" href="${esc(safeURL(url))}"${/^https?:/.test(url)?' target="_blank" rel="noopener noreferrer"':''}>${label}</a>`:'';
const paragraphs=s=>String(s||'').split(/\n\s*\n/).map(t=>`<p>${esc(t)}</p>`).join('');
const pubs=D.publications.filter(p=>p.visible&&['Published','Accepted','Preprint'].includes(p.status));
const research=D.research;
const doiURL=p=>p.doi?`https://doi.org/${p.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//,'')}`:'';
let topic='All topics', citation='', citationKey='citation';

function footer() {
  return `<div class="site-footer"><span>© ${new Date().getFullYear()} ${esc(P.name)}</span><div class="social">${link(P.scholar, 'Google Scholar')}${link(P.orcid, 'ORCID')}${link(P.linkedin, 'LinkedIn')}</div></div>`;
}
function researchImage(r) {
  return safeURL(r.illustration) ? `<img class="research-illustration" src="${esc(safeURL(r.illustration))}" alt="${esc(r.illustrationAlt || r.title)}" width="1536" height="1024" loading="lazy">` : '';
}
function selectedRow(p) {
  const title = link(doiURL(p) || p.pdfUrl, esc(p.title)) || esc(p.title);
  return `<article class="work-row"><time>${esc(p.year)}</time><div><h3>${title}</h3><p>${esc(p.venue)}</p></div></article>`;
}
function sectionHead(title, href, label) {
  return `<div class="section-head"><h2>${title}</h2><a class="text-link" href="${href}">${label}</a></div>`;
}
function home() {
  return `<div class="shell">
    <section class="profile-intro" aria-labelledby="profile-title">
      <div class="profile-text"><h1 id="profile-title">${esc(P.name)}</h1>
        <p class="affiliation">${esc(P.role)} at ${link(P.labUrl, esc(P.labShortName || P.lab)) || esc(P.labShortName || P.lab)}</p>
        <p class="profile-summary">${esc(P.summary)}</p>
        <div class="links">${link(P.cvUrl,'View CV','button')}<a class="text-link" href="#about">Biography</a>${link(P.scholar,'Google Scholar','text-link')}</div>
      </div>
      <img class="profile-photo" src="${esc(safeURL(P.portrait))}" width="413" height="531" alt="Portrait of ${esc(P.name)}">
    </section>
    <section class="section">${sectionHead('Research','#research','Research overview')}
      <div class="research-home">${research.map(r=>`<article><h3><a href="#research/${esc(r.id)}">${esc(r.title)}</a></h3><p>${esc(r.teaser)}</p></article>`).join('')}</div>
    </section>
    <section class="section">${sectionHead('Selected publications','#publications','All publications')}
      ${pubs.filter(p=>p.selected).map(selectedRow).join('')}
    </section>
    <section class="section">${sectionHead('Updates','#news','All updates')}
      ${D.news.slice(0,3).map(n=>`<article class="work-row"><time>${esc(n.date)}</time><h3><a href="#news/${esc(n.id)}">${esc(n.title)}</a></h3></article>`).join('')}
    </section>
  </div>`;
}
function researchPage() {
  return `<div class="shell"><div class="page-intro"><h1>Research</h1>
    ${P.researchIntroduction ? `<p class="lead">${esc(P.researchIntroduction)}</p>` : ''}</div>
    <div class="research-list">${research.map(r=>`<article><a href="#research/${esc(r.id)}" tabindex="-1" aria-hidden="true">${researchImage(r)}</a>
    <div><h2><a href="#research/${esc(r.id)}">${esc(r.title)}</a></h2><p>${esc(r.teaser)}</p><a class="text-link" href="#research/${esc(r.id)}" aria-label="Read about ${esc(r.title)}">Read more</a></div></article>`).join('')}</div></div>`;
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
      <p>Finite axial widths are shown within this example’s 3–10 [m] and ±20 [°] control ranges. Finite-depth focusing is not guaranteed for every array or distance. <a href="https://arxiv.org/abs/2306.12367" target="_blank" rel="noopener noreferrer">Background: finite beam depth</a></p></div>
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
  const stops = [[0, 245, 247, 241], [0.35, 215, 231, 215], [0.67, 79, 148, 136], [0.87, 30, 103, 98], [1, 234, 176, 72]];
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
  function axisLabel(ctx, text, x, y, align = 'center') { ctx.font = '13px "Latin Modern Math", serif'; ctx.fillStyle = '#48645c'; ctx.textAlign = align; ctx.fillText(text, x, y); }
  function drawMap() {
    const g = fitCanvas(field, fieldContext), ctx = fieldContext;
    const px = x => g.left + x / cfg.mapXMax * g.plotWidth;
    const py = y => g.top + (cfg.mapYMax - y) / (2 * cfg.mapYMax) * g.plotHeight;
    ctx.drawImage(plotBuffer, g.left, g.top, g.plotWidth, g.plotHeight);
    ctx.strokeStyle = '#b8cdc1'; ctx.lineWidth = 0.65;
    for (const x of [0, 5, 10, 15, 20]) { ctx.beginPath(); ctx.moveTo(px(x), g.top); ctx.lineTo(px(x), g.top + g.plotHeight); ctx.stroke(); axisLabel(ctx, String(x), px(x), g.top + g.plotHeight + 17); }
    for (const y of [-6, -3, 0, 3, 6]) { ctx.beginPath(); ctx.moveTo(g.left, py(y)); ctx.lineTo(g.left + g.plotWidth, py(y)); ctx.stroke(); axisLabel(ctx, String(y), g.left - 8, py(y) + 4, 'right'); }
    axisLabel(ctx, 'Downrange 𝑥 [m]', g.left + g.plotWidth / 2, g.height - 7);
    ctx.save(); ctx.translate(11, g.top + g.plotHeight / 2); ctx.rotate(-Math.PI / 2); axisLabel(ctx, 'Cross-range 𝑦 [m]', 0, 0); ctx.restore();
    // Array length is to scale. This line represents all 128 elements.
    ctx.strokeStyle = '#183f38'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px(0), py(-cfg.aperture / 2)); ctx.lineTo(px(0), py(cfg.aperture / 2)); ctx.stroke();
    const cos = Math.cos(target.angle), sin = Math.sin(target.angle);
    ctx.save(); ctx.beginPath(); ctx.rect(g.left, g.top, g.plotWidth, g.plotHeight); ctx.clip();
    ctx.strokeStyle = '#426e64'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(24 * cos), py(24 * sin)); ctx.stroke(); ctx.setLineDash([]);
    if (metrics.near !== null && metrics.far !== null) {
      ctx.strokeStyle = '#fffdf3'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px(metrics.near * cos), py(metrics.near * sin)); ctx.lineTo(px(metrics.far * cos), py(metrics.far * sin)); ctx.stroke();
      ctx.strokeStyle = '#b27521'; ctx.lineWidth = 2.4; ctx.stroke();
      for (const distance of [metrics.near, metrics.far]) { const x = px(distance * cos), y = py(distance * sin), nx = -Math.sin(target.angle), ny = -Math.cos(target.angle); ctx.beginPath(); ctx.moveTo(x - nx * 5, y - ny * 5); ctx.lineTo(x + nx * 5, y + ny * 5); ctx.stroke(); }
    }
    const fx = px(target.x), fy = py(target.y); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#143e35'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#183f38'; ctx.font = 'bold 11px Arial, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('Focus', fx + 9, fy - 10);
    ctx.restore();
  }
  function drawProfile() {
    const g = fitCanvas(profile, profileContext, true), ctx = profileContext;
    const px = distance => g.left + distance / 20 * g.plotWidth;
    const py = db => g.top + (0 - db) / 25 * g.plotHeight;
    ctx.fillStyle = '#f7f8f3'; ctx.fillRect(g.left, g.top, g.plotWidth, g.plotHeight);
    if (metrics.near !== null && metrics.far !== null) { ctx.fillStyle = '#f4e7c9'; ctx.fillRect(px(metrics.near), g.top, px(metrics.far) - px(metrics.near), g.plotHeight); }
    ctx.strokeStyle = '#d0ddd2'; ctx.lineWidth = 0.7;
    for (const db of [0, -10, -20]) { ctx.beginPath(); ctx.moveTo(g.left, py(db)); ctx.lineTo(g.left + g.plotWidth, py(db)); ctx.stroke(); axisLabel(ctx, String(db), g.left - 7, py(db) + 4, 'right'); }
    for (const distance of [0, 5, 10, 15, 20]) axisLabel(ctx, String(distance), px(distance), g.top + g.plotHeight + 17);
    ctx.strokeStyle = '#a86b21'; ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(g.left, py(-3)); ctx.lineTo(g.left + g.plotWidth, py(-3)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#936321'; ctx.font = '13px "Latin Modern Math", serif'; ctx.textAlign = 'right'; ctx.fillText('−3 [dB]', g.left + g.plotWidth - 4, py(-3) - 4);
    ctx.strokeStyle = '#246e64'; ctx.lineWidth = 1.8; ctx.beginPath();
    for (let i = 0; i <= 350; i++) { const distance = 0.05 + i / 350 * 19.95, db = Math.max(-25, 10 * Math.log10(Math.max(model.axialGain(distance, target), 1e-12))); if (!i) ctx.moveTo(px(distance), py(db)); else ctx.lineTo(px(distance), py(db)); }
    ctx.stroke();
    ctx.fillStyle = '#246e64'; ctx.beginPath(); ctx.arc(px(target.range), py(0), 3.3, 0, 2 * Math.PI); ctx.fill();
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

function authorText(s){return esc(s).replace(/H\. Park|Hyunwoo Park/g,'<strong>$&</strong>');}
function publication(p) {
  const doi = doiURL(p);
  const title = esc(p.title);
  return `<article class="publication" id="pub-${esc(p.cvRef)}"><div>
    <h3>${link(doi || p.pdfUrl, title) || title}</h3>
    <p class="authors">${authorText(p.authors)}</p>
    <p class="venue">${esc(p.citation || p.venue)}${p.status !== 'Published' ? ' · ' + esc(p.status) : ''}</p>
${p.summary ? `    <p class="paper-summary">${esc(p.summary)}</p>` : ''}
    <div class="pub-links">${link(doi, 'DOI')}${link(p.pdfUrl, 'PDF')}${link(p.codeUrl, 'Code')}${link(p.videoUrl, 'Video')}<button type="button" data-cite="${esc(p.cvRef)}" aria-label="View BibTeX for ${title}">BibTeX</button></div>
${p.contribution ? `    <details><summary>Research contribution</summary><p class="paper-summary">${esc(p.contribution)}</p></details>` : ''}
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
    <div class="filters">
      <label class="search-wrap"><span class="sr-only">Search publications</span><input id="pub-search" type="search" placeholder="Search title, author, topic, or venue…"></label>
      <label class="sr-only" for="pub-year">Publication year</label><select id="pub-year"><option value="">All years</option>${years.map(y => `<option>${esc(y)}</option>`).join('')}</select>
      <label class="sr-only" for="pub-type">Publication type</label><select id="pub-type"><option value="">All types</option>${types.map(type => `<option>${esc(type)}</option>`).join('')}</select>
    </div>
    <div class="filter-tags" aria-label="Research topic">${['All topics', ...topics].map(t => `<button class="filter-tag" data-topic="${esc(t)}" aria-pressed="${t === topic}">${esc(t)}</button>`).join('')}</div>
    <div class="results-bar"><span id="result-count" role="status" aria-live="polite">${pubs.length} of ${pubs.length} publications</span><button class="text-link" id="export-bib">Export displayed BibTeX</button></div>
    <div id="pub-results">${publicationRows([...pubs].sort(paperOrder))}</div></div>`;
}
function paperOrder(a, b) {
  return Number(b.year) - Number(a.year) || Number(a.type === 'Conference') - Number(b.type === 'Conference');
}
function getFiltered() {
  const q = document.querySelector('#pub-search').value.toLowerCase().trim();
  const year = document.querySelector('#pub-year').value;
  const type = document.querySelector('#pub-type').value;
  return pubs.filter(p => (!q || [p.title,p.authors,p.venue,p.citation,p.topic,p.summary].join(' ').toLowerCase().includes(q))
    && (!year || String(p.year) === year) && (!type || publicationType(p) === type)
    && (topic === 'All topics' || p.topic === topic)).sort(paperOrder);
}
function publicationRows(list) {
  if (!list.length) return '<div class="empty-state"><h3>No publications match.</h3><button id="reset-filters" class="button secondary">Reset filters</button></div>';
  let lastYear = null;
  return list.map(p => {
    const heading = lastYear === p.year ? '' : `<h2 class="pub-group-label">${esc(p.year)}</h2>`;
    lastYear = p.year;
    return heading + publication(p);
  }).join('');
}
function updatePubs() {
  const list = getFiltered();
  document.querySelector('#result-count').textContent = `${list.length} of ${pubs.length} publications`;
  document.querySelector('#pub-results').innerHTML = publicationRows(list);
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
function toast(s){const el=document.querySelector('#toast');el.textContent=s;el.classList.add('visible');setTimeout(()=>el.classList.remove('visible'),2500);}
async function copyText(s){try{await navigator.clipboard.writeText(s);toast('Citation copied.');}catch{let t=document.createElement('textarea');t.value=s;document.body.append(t);t.select();let ok=document.execCommand('copy');t.remove();toast(ok?'Citation copied.':'Please select the citation text and copy it.');}}
function cvBlock(category){const list=D.achievements.filter(a=>a.category===category);if(!list.length)return '';return `<section class="cv-block"><h2>${esc(category)}</h2><div>${list.map(a=>`<article class="cv-item"><time>${esc(a.date)}</time><div><h3>${esc(a.title)}</h3><p>${esc(a.description)}</p>${a.url?link(a.url,esc(a.linkText || 'Related resource'),'text-link'):''}</div></article>`).join('')}</div></section>`;}
function about(){return `<div class="shell"><div class="page-intro"><h1>Biography</h1></div><section class="about-hero"><div><img class="portrait" src="${esc(safeURL(P.portrait))}" alt="Portrait of ${esc(P.name)}" width="413" height="531"><div class="portrait-caption">${esc(P.location)}</div></div><div class="bio">${paragraphs(P.biography)}${link(P.cvUrl,'View CV','button')}</div></section>${['Experience','Education','Awards','Teaching','Talks','Service','Patents','Research Projects','Skills','Mentoring'].map(cvBlock).join('')}</div>`;}
function newsPage(id) {
  const entry = id && D.news.find(n => n.id === id);
  if (id && !entry) return notFound();
  if (entry) return `<div class="shell"><div class="page-intro"><h1>${esc(entry.title)}</h1></div>
    <article class="news-full"><time>${esc(entry.date)}</time>${paragraphs(entry.body || entry.text)}${renderMedia(entry.media)}</article>
    <a class="text-link return-link" href="#news">All updates</a></div>`;
  return `<div class="shell"><div class="page-intro"><h1>Updates</h1></div>
    <div class="news-full">${D.news.map(n => `<article><time>${esc(n.date)}</time><div>
      <h2><a href="#news/${esc(n.id)}">${esc(n.title)}</a></h2>${paragraphs(n.text || n.body)}</div></article>`).join('')}</div></div>`;
}
function renderMedia(media){return (media||[]).map(m=>{let url=safeURL(m.url||m.src);if(!url)return '';return /\.(mp4|webm)(\?|$)/i.test(url)?`<video controls playsinline preload="none" src="${esc(url)}" aria-label="${esc(m.title||m.caption||'Research video')}"></video>`:/\.(jpg|jpeg|png|webp)(\?|$)/i.test(url)?`<figure><img loading="lazy" src="${esc(url)}" alt="${esc(m.alt||m.caption||'Research image')}"><figcaption>${esc(m.caption||'')}</figcaption></figure>`:link(url,esc(m.title||m.caption||'Related media')+'','text-link');}).join('');}
function contact(){return `<div class="shell"><div class="page-intro"><h1>Contact</h1></div><div class="contact-grid"><div>${link('mailto:'+P.email,esc(P.email),'contact-email')}<p>For research inquiries, collaboration, and invited talks, please contact Hyunwoo Park at his MIT email address.</p><p>${esc(P.lab)}<br>${esc(P.department||"")}<br>${esc(P.institution||'Massachusetts Institute of Technology')}<br>${esc(P.location)}</p></div><div class="contact-links">${link(P.labUrl,esc(P.labShortName || P.lab))}${link(P.scholar,'Google Scholar ')}${link(P.orcid,'ORCID ')}${link(P.linkedin,'LinkedIn ')}${link(P.cvUrl,'View CV')}</div></div></div>`;}
function notFound(){return '<div class="shell"><div class="page-intro"><h1>Research page unavailable.</h1><p>This research page may have moved.</p><a class="button" style="margin-top:25px" href="#research">Explore research</a></div></div>';}
function renderStaticRoute(route) {
  const [section, id] = route.split('/');
  const views = {home, research: () => id ? researchDetail(id) : researchPage(),
    publications: publicationPage, about, news: () => newsPage(id), contact};
  return {main: Object.hasOwn(views, section) ? views[section]() : notFound(), footer: footer()};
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

function activatePage() {
  if (migrateLegacyLink()) return;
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
  if (document.body.dataset.route === 'publications') {
    for (const id of ['pub-search', 'pub-year', 'pub-type']) {
      document.getElementById(id).addEventListener(id === 'pub-search' ? 'input' : 'change', updatePubs);
    }
    document.querySelector('#export-bib').onclick = () => download(getFiltered().map(bib).join('\n\n'), 'hyunwoo-park-publications.bib', 'application/x-bibtex');
  }
  const example = main.querySelector('.interactive-example');
  if (example) example.addEventListener('toggle', () => { if (example.open) initLab(); });
document.addEventListener('click',e=>{const jump=e.target.closest('[data-scroll-to]');if(jump){const target=document.getElementById(jump.dataset.scrollTo);target?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});return;}if(e.target.closest('.skip')){e.preventDefault();main.focus();main.scrollIntoView();return;}const c=e.target.closest('[data-cite]');if(c){const p=pubs.find(p=>p.cvRef===c.dataset.cite);if(!p)return;citation=bib(p);citationKey=(citation.match(/@[a-z]+\s*[{(]\s*([^,\s]+)/i)||[])[1]||`Park${p.year}${p.cvRef}`;document.querySelector('#citation-text').textContent=citation;document.querySelector('#citation-dialog').showModal();}const t=e.target.closest('[data-topic]');if(t){topic=t.dataset.topic;document.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',b===t));updatePubs();}if(e.target.closest('#reset-filters')){topic='All topics';document.querySelectorAll('.filters input,.filters select').forEach(el=>el.value='');document.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.topic===topic));updatePubs();}});
document.querySelector('#copy-citation').onclick=()=>copyText(citation);document.querySelector('#download-citation').onclick=()=>download(citation,citationKey.replace(/[^a-z0-9._-]/gi,'-')+'.bib','application/x-bibtex');document.querySelector('.menu-toggle').onclick=e=>{const b=e.currentTarget,open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',open);document.querySelector('nav').classList.toggle('open',open);};document.addEventListener('keydown',e=>{if(e.key==='Escape'){const nav=document.querySelector('nav'),toggle=document.querySelector('.menu-toggle'),wasOpen=nav.classList.contains('open');nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');if(wasOpen)toggle.focus();}});
}
if (buildMode) window.renderStaticRoute = renderStaticRoute;
else activatePage();
