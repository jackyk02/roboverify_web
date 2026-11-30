// RoboVerify project page: reveal-on-scroll, count-up numbers, bar charts, lazy autoplay videos, gallery tabs, BibTeX copy
(() => {
  const C = { ds: '#a9a9a9', rv: '#c8293a', as: '#3d3d3d', ink: '#1a1a1a', mut: '#6b6b6b', grid: '#dcdcdc' };
  const ease = t => 1 - Math.pow(1 - t, 3);

  // ---------- count-up (like the claim cards in the video) ----------
  function countUp(el) {
    const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0, t0 = performance.now(), D = 1400;
    const step = now => {
      const p = Math.min(1, (now - t0) / D);
      el.textContent = (to * ease(p)).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- bar charts ----------
  const SUITES = [
    { name: 'RoboDojo', gap: '85% of the gap closed', v: [25.0, 50.5, 55.0], c: ['$0.19', '$1.09', '$11.18'], x: '10.3× cheaper' },
    { name: 'RoboCasa', gap: '83% of the gap closed', v: [9.4, 33.3, 38.3], c: ['$0.25', '$1.69', '$13.76'], x: '8.1× cheaper' },
    { name: 'PolaRiS', gap: '80% of the gap closed', v: [25.8, 56.7, 64.2], c: ['$0.14', '$0.87', '$6.45'], x: '7.4× cheaper' },
  ];
  function bars(vals, labels, sub, opts = {}) {
    const W = opts.W || 320, H = opts.H || 250, top = 30, bot = opts.bot || 54, max = opts.max || 70;
    const n = vals.length, gw = (W - 20) / n, bw = Math.min(64, gw * 0.62);
    const y = v => top + (H - top - bot) * (1 - v / max);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img">`;
    for (let g = 0; g <= max; g += 20) s += `<line x1="10" x2="${W - 10}" y1="${y(g)}" y2="${y(g)}" stroke="${C.grid}" stroke-width="${g ? 1 : 1.6}"/>`;
    vals.forEach((v, i) => {
      const cx = 10 + gw * (i + 0.5), col = opts.cols ? opts.cols[i] : [C.ds, C.rv, C.as][i];
      s += `<rect class="bar" x="${cx - bw / 2}" y="${y(v)}" width="${bw}" height="${y(0) - y(v)}" rx="6" fill="${col}" style="transition-delay:${i * 0.18}s"/>`;
      s += `<text x="${cx}" y="${y(v) - 8}" text-anchor="middle" font-size="17" font-weight="700" fill="${i === 1 && !opts.cols ? C.rv : C.ink}">${v.toFixed(1)}%</text>`;
      if (labels) s += `<text x="${cx}" y="${H - bot + 22}" text-anchor="middle" font-size="15" font-weight="${i === 1 ? 700 : 400}" fill="${i === 1 ? C.rv : C.mut}">${labels[i]}</text>`;
      if (sub) s += `<text x="${cx}" y="${H - bot + 42}" text-anchor="middle" font-size="12.5" fill="${C.mut}">${sub[i]}</text>`;
    });
    return s + '</svg>';
  }
  const charts = document.getElementById('charts');
  if (charts) charts.innerHTML = SUITES.map(s =>
    `<div class="chart rv-in"><h4>${s.name}</h4><div class="gap">${s.gap} · ${s.x}</div>` +
    bars(s.v, s.c, ['per episode', 'per episode', 'per episode']) + '</div>').join('');

  const real = document.getElementById('realchart');
  if (real) {
    const T = ['Build roof', 'Fold cloth', 'Tidy into basket', 'All'];
    const V = { ds: [25.0, 12.5, 25.0, 20.8], rv: [62.5, 87.5, 75.0, 75.0], as: [75.0, 100.0, 62.5, 79.2] };
    const W = 520, H = 270, top = 26, bot = 40, max = 100, gw = (W - 20) / 4, bw = 30;
    const y = v => top + (H - top - bot) * (1 - v / max);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img">`;
    for (let g = 0; g <= max; g += 25) s += `<line x1="10" x2="${W - 10}" y1="${y(g)}" y2="${y(g)}" stroke="${C.grid}" stroke-width="${g ? 1 : 1.6}"/>`;
    T.forEach((t, j) => {
      const cx = 10 + gw * (j + 0.5);
      ['ds', 'rv', 'as'].forEach((m, i) => {
        const v = V[m][j], x = cx + (i - 1) * (bw + 5);
        s += `<rect class="bar" x="${x - bw / 2}" y="${y(v)}" width="${bw}" height="${y(0) - y(v)}" rx="4" fill="${C[m]}" style="transition-delay:${j * 0.12 + i * 0.1}s"/>`;
        if (m === 'rv') s += `<text x="${x}" y="${y(v) - 6}" text-anchor="middle" font-size="13" font-weight="700" fill="${C.rv}">${v.toFixed(1)}</text>`;
      });
      s += `<text x="${cx}" y="${H - bot + 24}" text-anchor="middle" font-size="14.5" font-weight="${j === 3 ? 700 : 400}" fill="${C.ink}">${t}</text>`;
    });
    real.innerHTML = s + '</svg>';
    real.closest('figure').classList.add('rv-in');
  }

  // ---------- simulation gallery ----------
  const GAL = {
    dojo: [
      { k: 'dojo_pack', t: 'Pack objects into a box', i: 'Place all the objects into the box with their front sides facing left.' },
      { k: 'dojo_tower', t: 'Build tower', i: 'Build a tower using the wooden blocks and wooden boards.' },
    ],
    casa: [
      { k: 'casa_drawer', t: 'Open drawer', i: 'Open the right drawer.', sq: 1 },
      { k: 'casa_toaster', t: 'Close toaster oven door', i: 'Close the toaster oven door.', sq: 1 },
    ],
    pol: [
      { k: 'pol_food', t: 'Bus food into a bowl', i: 'Put all the foods in the bowl.' },
    ],
  };
  const CAP = { dojo: 'One camera view, real time.', casa: 'One camera view, 1.4× speed.', pol: 'One camera view, 1.4× speed.' };
  const gal = document.getElementById('gallery'), galcap = document.getElementById('galcap');
  function showTab(name) {
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
    gal.innerHTML = GAL[name].map(c =>
      `<div class="realgrid"><div class="rowh">${c.t}<small>“${c.i}”</small></div>` +
      [['single', 'no', '✗ failure'], ['k5', 'ok', '✓ success'], ['astra', 'ok', '✓ success']].map(([m, b, l]) =>
        `<div class="tile${c.sq ? ' sq' : ''}"><video class="auto" muted loop playsinline preload="none" poster="static/poster/sim_${c.k}_${m}.jpg" src="static/video/sim_${c.k}_${m}.mp4"></video><span class="badge ${b}">${l}</span></div>`).join('') +
      '</div>').join('');
    galcap.textContent = CAP[name] + ' Each clip holds its last frame briefly before looping.';
    gal.querySelectorAll('video.auto').forEach(v => vio.observe(v));
  }
  document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));

  // ---------- lazy autoplay: play when visible, pause when not; diagrams restart from the top ----------
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      if (v.preload === 'none') { v.preload = 'auto'; }
      if (v.classList.contains('restart') && !v.dataset.seen) { v.currentTime = 0; v.dataset.seen = 1; }
      v.play().catch(() => {});
    } else { v.pause(); if (v.classList.contains('restart')) delete v.dataset.seen; }
  }), { threshold: 0.35 });
  document.querySelectorAll('video.auto').forEach(v => vio.observe(v));
  if (gal) showTab('dojo');

  // ---------- reveal on scroll ----------
  const rio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('.count').forEach(countUp);
    rio.unobserve(e.target);
  }), { threshold: 0.2 });
  document.querySelectorAll('.rv-in').forEach(el => rio.observe(el));

  // ---------- BibTeX copy ----------
  const btn = document.querySelector('.copy');
  if (btn) btn.addEventListener('click', () => {
    navigator.clipboard.writeText(document.querySelector('pre.bib code').textContent).then(() => {
      btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = 'Copy'), 1500);
    });
  });
})();
