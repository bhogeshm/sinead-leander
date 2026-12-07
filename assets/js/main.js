{
  const $ = id => document.getElementById(id);
  const WEDDING = new Date('2027-01-07T14:30:00+05:30');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* two versions of the card, as printed */
  const V = {
    bride: { inv: 'With great joy, we, Lorna Ignatius and Rohan Ignatius, request the honour of your presence and blessings at the Marriage of our beloved daughter', n1: 'Sinead Ignatius', n2: 'Leander D’Mello', par: 'Son of Grace D’Mello and Michael D’Mello' },
    groom: { inv: 'With great joy, we, Grace D’Mello and Michael D’Mello, request the honour of your presence and blessings at the Marriage of our beloved son', n1: 'Leander D’Mello', n2: 'Sinead Ignatius', par: 'Daughter of Lorna Ignatius and Rohan Ignatius' }
  };
  const side = () => location.hash === '#groom' ? 'groom' : 'bride';
  const fill = () => {
    const v = V[side()];
    $('inv').textContent = v.inv; $('n1').textContent = v.n1; $('n2').textContent = v.n2; $('par').textContent = v.par;
    $('sw-bride').setAttribute('aria-current', side() === 'bride'); $('sw-groom').setAttribute('aria-current', side() === 'groom');
  };
  fill(); addEventListener('hashchange', () => { if (/^#(bride|groom)$/.test(location.hash)) fill(); });

  /* music: Pachelbel's Canon in D, played softly on a harp-like synth */
  let ctx, master, timer, next = 0, step = 0, synthOn = false;
  const BEAT = .82;
  const chords = [[62,66,69],[61,64,69],[62,66,71],[61,66,69],[62,67,71],[62,66,69],[62,67,71],[61,64,69]];
  const bass = [50,45,47,42,43,38,43,45];
  const v1 = [78,76,74,73,71,69,71,73], v2 = [86,85,83,81,79,78,79,76];
  const v3 = [74,78,81,79,78,74,78,76,74,71,74,81,79,83,81,79];
  const plan = [null, v1, v2, v3, v1, v3];
  const impulse = s => { const n = ctx.sampleRate * s, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; } return b; };
  const initAudio = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600;
    const rev = ctx.createConvolver(); rev.buffer = impulse(3);
    const wet = ctx.createGain(); wet.gain.value = .45;
    master.connect(lp); lp.connect(ctx.destination); lp.connect(rev); rev.connect(wet); wet.connect(ctx.destination);
  };
  const pluck = (m, t, dur, vol) => {
    const f = 440 * 2 ** ((m - 69) / 12), g = ctx.createGain(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2; g2.gain.value = .2;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(master);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
  };
  const schedule = () => {
    while (next < ctx.currentTime + .5) {
      const e = step % 32, cyc = Math.floor(step / 32) % plan.length, ci = Math.floor(e / 4), mel = plan[cyc];
      if (e % 4 === 0) pluck(bass[ci], next, 3.2, .16);
      pluck(chords[ci][[0, 1, 2, 1][e % 4]], next, 1.6, .06);
      if (mel && mel.length === 8 && e % 4 === 0) pluck(mel[ci], next, 2.8, .15);
      if (mel && mel.length === 16 && e % 2 === 0) pluck(mel[e / 2], next, 1.8, .14);
      next += BEAT / 2; step++;
    }
  };
  const startSynth = () => {
    if (!ctx) initAudio();
    ctx.resume(); next = ctx.currentTime + .1;
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(.9, ctx.currentTime + 2.5);
    clearInterval(timer); timer = setInterval(schedule, 120); schedule(); synthOn = true;
  };
  const stopSynth = () => {
    if (!ctx || !synthOn) return; synthOn = false;
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + .8);
    setTimeout(() => { if (!synthOn) { clearInterval(timer); ctx.suspend(); } }, 900);
  };
  const own = $('own'); let useOwn = false;
  const setUI = on => { $('music').classList.toggle('playing', on); $('mbtn').setAttribute('aria-pressed', on); $('mbtn').setAttribute('aria-label', on ? 'Pause music' : 'Play music'); };
  const play = () => { if (useOwn) own.play().catch(() => {}); else startSynth(); setUI(true); };
  const pause = () => { own.pause(); stopSynth(); setUI(false); };
  $('mbtn').addEventListener('click', () => $('music').classList.contains('playing') ? pause() : play());

  /* opening the gatefold */
  const gate = $('gate');
  const open = () => {
    if (gate.classList.contains('open')) return;
    try { play(); } catch (_) {}
    if (!reduce) burst();
    gate.classList.add('open');
    document.body.classList.remove('locked');
    setTimeout(() => document.body.classList.add('ready'), reduce ? 0 : 700);
    setTimeout(() => gate.classList.add('gone'), reduce ? 0 : 2000);
  };
  $('open').addEventListener('click', open);
  $('open').focus({ preventScroll: true });

  /* scroll reveal */
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(e => io.observe(e));
  } else els.forEach(e => e.classList.add('in'));

  /* countdown */
  const tick = () => {
    const ms = WEDDING - Date.now();
    if (ms <= 0) { $('cdh').textContent = 'Just married! Thank you for celebrating with us'; $('cells').style.display = 'none'; return; }
    const s = Math.floor(ms / 1000);
    $('cd-d').textContent = Math.floor(s / 86400);
    $('cd-h').textContent = String(Math.floor(s % 86400 / 3600)).padStart(2, '0');
    $('cd-m').textContent = String(Math.floor(s % 3600 / 60)).padStart(2, '0');
    $('cd-s').textContent = String(s % 60).padStart(2, '0');
  };
  tick(); setInterval(tick, 1000);

  /* falling petals, over the cover and the whole page */
  const cv = $('sky'), g = cv.getContext('2d');
  let W = 0, H = 0, petals = [];
  const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); };
  addEventListener('resize', size);
  const tones = [['#8e1f48', '#5a0f2c'], ['#a3315c', '#6e1838'], ['#7a1a3e', '#4a0c24'], ['#9aa86a', '#6f8040'], ['#f4efe6', '#d9d2c2']];
  const mk = (x, y, vx = 0, vy = 0) => { const t = Math.random(); return { x: x ?? Math.random() * W, y: y ?? -30, vx, vy: vy || .45 + Math.random() * .7, s: 7 + Math.random() * 9, a: Math.random() * 6.28, va: (Math.random() - .5) * .03, w: Math.random() * 6.28, f: .01 + Math.random() * .02, c: tones[t < .6 ? Math.floor(Math.random() * 3) : t < .8 ? 3 : 4] }; };
  const petal = p => {
    g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, Math.cos(p.w * 1.6) * .55 + .45 || .1);
    const gr = g.createLinearGradient(0, -p.s, 0, p.s); gr.addColorStop(0, p.c[0]); gr.addColorStop(1, p.c[1]);
    g.fillStyle = gr; g.globalAlpha = .85;
    g.beginPath(); g.moveTo(0, p.s); g.bezierCurveTo(p.s * .9, p.s * .3, p.s * .7, -p.s * .8, 0, -p.s); g.bezierCurveTo(-p.s * .7, -p.s * .8, -p.s * .9, p.s * .3, 0, p.s); g.fill();
    g.globalAlpha = .25; g.strokeStyle = '#fff'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, p.s * .8); g.quadraticCurveTo(p.s * .15, 0, 0, -p.s * .7); g.stroke();
    g.restore();
  };
  let running = false;
  const draw = () => {
    g.clearRect(0, 0, W, H);
    const want = Math.round(Math.min(28, W / 28));
    if (petals.length < want && Math.random() < .08) petals.push(mk());
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.vx *= .985; p.vy = p.vy * .985 + .012 * (p.vy < .5 ? 1 : 0);
      p.w += p.f; p.x += p.vx + Math.sin(p.w) * .6; p.y += p.vy; p.a += p.va;
      if (p.y > H + 30 || p.x < -60 || p.x > W + 60) { if (petals.length > want) petals.splice(i, 1); else Object.assign(p, mk()); continue; }
      petal(p);
    }
    if (!document.hidden) requestAnimationFrame(draw); else running = false;
  };
  const go = () => { if (!running) { running = true; requestAnimationFrame(draw); } };
  const burst = () => { const r = $('open').getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; for (let i = 0; i < 46; i++) { const an = Math.random() * 6.28, sp = 2 + Math.random() * 5; petals.push(mk(cx, cy, Math.cos(an) * sp, Math.sin(an) * sp - 2)); } };
  if (!reduce) { size(); for (let i = 0; i < 10; i++) petals.push(mk(null, Math.random() * H)); go(); document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); }); }


}
