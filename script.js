(() => {
  const $ = s => document.querySelector(s);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const page = document.body.dataset.page;

  /* ================= MÚSICA (Web Audio API) ================= */
  const SONG = [[67,.75],[67,.25],[69,1],[67,1],[72,1],[71,2],
                [67,.75],[67,.25],[69,1],[67,1],[74,1],[72,2],
                [67,.75],[67,.25],[79,1],[76,1],[72,1],[71,1],[69,2],
                [77,.75],[77,.25],[76,1],[72,1],[74,1],[72,2]];
  const BEAT = .5, btn = $('#music');
  let ctx, playing = false, next = 0, off = false;
  try { off = localStorage.getItem('musicOff') === '1'; } catch (e) {}

  function tone(m, t, d, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .03);
    g.gain.exponentialRampToValueAtTime(.001, t + d + .35);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + d + .4);
  }
  function schedule() {
    if (!ctx || ctx.currentTime < next - 1) return;
    let t = Math.max(next, ctx.currentTime + .1);
    SONG.forEach(([m, b]) => {
      tone(m, t, b * BEAT, 'triangle', .16);
      tone(m - 12, t, b * BEAT, 'sine', .09);
      t += b * BEAT;
    });
    next = t + 1.2;
  }
  function label() {
    btn.textContent = playing ? '🎵 Pausar música' : '🎵 Activar música';
    btn.classList.toggle('on', playing);
  }
  function setOff(v) { off = v; try { localStorage.setItem('musicOff', v ? '1' : '0'); } catch (e) {} }
  function start() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      next = ctx.currentTime;
      ctx.onstatechange = () => { playing = ctx.state === 'running'; label(); };
      setInterval(schedule, 250);
    }
    ctx.resume();
    schedule();
  }
  btn.onclick = e => {
    e.stopPropagation();
    if (playing) { ctx.suspend(); setOff(true); } else { setOff(false); start(); }
  };
  label();
  if (!off) {
    try { start(); } catch (e) {}                       // intento de reproducción automática
    ['click', 'touchstart', 'keydown'].forEach(ev =>      // si el navegador la bloquea, arranca con el primer toque
      addEventListener(ev, e => { if (!off && !playing && e.target !== btn && ctx) ctx.resume(); }, { passive: true }));
  }

  /* ================= CONFETI Y CORAZONES ================= */
  const COL = ['#ff7aa8', '#ffd6e7', '#e2b865', '#fff', '#c58cff', '#ff9ec4'];
  function burst(x, y, n = 70) {
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i');
      e.className = 'conf';
      e.style.left = x + 'px'; e.style.top = y + 'px';
      if (Math.random() < .35) e.textContent = ['💖', '💗', '💕', '✨'][Math.random() * 4 | 0];
      else { e.style.background = COL[Math.random() * COL.length | 0]; e.style.borderRadius = '2px'; }
      const dx = rnd(-260, 260), dy = rnd(-320, -80), r = rnd(-540, 540);
      document.body.append(e);
      e.animate([
        { transform: 'translate(0,0)', opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) rotate(${r / 2}deg)`, offset: .4 },
        { transform: `translate(${dx * 1.3}px,${dy + 650}px) rotate(${r}deg)`, opacity: 0 }
      ], { duration: rnd(1800, 3200), easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => e.remove();
    }
  }
  function floater() {
    const e = document.createElement('span');
    e.className = 'fh';
    e.textContent = ['💗', '💕', '🌸', '✨', '💖', '🤍'][Math.random() * 6 | 0];
    e.style.left = rnd(0, 98) + 'vw'; e.style.fontSize = rnd(14, 34) + 'px';
    document.body.append(e);
    e.animate([
      { transform: 'translateY(0) rotate(0)', opacity: 0 },
      { opacity: .9, offset: .15 },
      { transform: `translate(${rnd(-60, 60)}px,-110vh) rotate(${rnd(-40, 40)}deg)`, opacity: 0 }
    ], { duration: rnd(7000, 13000), easing: 'linear' }).onfinish = () => e.remove();
  }

  /* ================= PÁGINA PRINCIPAL ================= */
  if (page === 'home') {
    setInterval(floater, 650);
    for (let i = 0; i < 8; i++) setTimeout(floater, i * 200);

    const gift = $('#gift');
    gift.onclick = () => {
      if (gift.classList.contains('open')) return;
      gift.classList.add('open');
      const r = gift.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + 40, 90);
      setTimeout(() => $('#surprise').classList.add('show'), 700);
      setTimeout(() => burst(innerWidth * .2, innerHeight * .7, 40), 600);
      setTimeout(() => burst(innerWidth * .8, innerHeight * .7, 40), 900);
    };

    const START = new Date(2025, 4, 1);               // 01/05/2025
    const pad = n => String(n).padStart(2, '0');
    function tick() {
      const s = Math.floor((Date.now() - START) / 1000);
      $('#d').textContent = Math.floor(s / 86400);
      $('#h').textContent = pad(Math.floor(s % 86400 / 3600));
      $('#m').textContent = pad(Math.floor(s % 3600 / 60));
      $('#s').textContent = pad(s % 60);
    }
    tick(); setInterval(tick, 1000);

    const letter = $('#letter'), open = $('#openLetter');
    open.onclick = e => {
      const isOpen = letter.classList.toggle('open');
      open.textContent = isOpen ? 'Cerrar mi carta 💌' : 'Abrir mi carta para ti';
      if (isOpen) {
        letter.querySelectorAll('p').forEach((p, i) => p.style.transitionDelay = (.5 + i * .45) + 's');
        burst(e.clientX, e.clientY, 45);
        setTimeout(() => letter.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
      }
    };
    document.querySelectorAll('.btn').forEach(b => b.addEventListener('click', e => {
      if (b.id !== 'openLetter' && b.id !== 'music') burst(e.clientX, e.clientY, 25);
    }));
  }

  /* ================= GALAXIA (3D: gira, acerca y mueve) ================= */
  if (page === 'galaxy') {
    const cv = $('#stars'), c = cv.getContext('2d'), core = $('.core'), neb = $('.nebwrap');
    const F = 1400, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const cam = { yaw: 0, pitch: 0, zoom: 1, px: 0, py: 0, vy: 0, vp: 0 };
    let W, H, M, stars = [], dust = [], resetting = false;

    function build() {
      W = cv.width = innerWidth; H = cv.height = innerHeight; M = Math.max(W, H);
      stars = Array.from({ length: 650 }, () => ({ x: rnd(-1.4, 1.4) * M, y: rnd(-1.4, 1.4) * M, z: rnd(-1100, 1100), r: rnd(.5, 1.8), p: rnd(0, 6.28), s: rnd(.6, 2.6) }));
      dust = Array.from({ length: W < 600 ? 1500 : 2400 }, (_, i) => {
        const t = Math.pow(Math.random(), .65), r = 30 + t * M * .95;
        const hue = t < .22 ? rnd(15, 40) : t < .6 ? rnd(318, 345) : rnd(262, 290);
        return { r, th: t * 5 + (i % 2) * Math.PI + rnd(-.4, .4) * (.4 + t), z: rnd(-1, 1) * 70 * (1 - t * .5), sz: rnd(.8, 2.6),
                 col: `hsla(${hue},95%,${rnd(55, 72)}%,${rnd(.2, .55)})` };
      });
    }
    addEventListener('resize', build); build();

    /* proyección 3D con la cámara */
    let cyw, syw, cp, sp; const P = { x: 0, y: 0, s: 1, z: 0 };
    function proj(x, y, z) {
      const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
      const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, d = F + z2;
      if (d < 150) return false;
      const s = F / d * cam.zoom;
      P.x = W / 2 + cam.px + x1 * s; P.y = H / 2 + cam.py + y2 * s; P.s = s; P.z = z2;
      return true;
    }

    /* palabras */
    const BIG = ['Mi reina hermosa', 'Mi única luna brillante', 'Mi preciosa', 'Mi estrella', 'Mi cielo', 'Mi amor', 'Maravillosa', 'Única', 'Mi persona especial', 'Mi luz bonita', 'Mi niña bonita'];
    const SMALL = ['Siempre juntos', 'Alegría', 'Estrella', 'Gracias', 'Canción', 'Magia', 'Esperanza', 'Inspiración', 'Mi universo', 'Abrazos', 'Sonrisa',
      'Destino', 'Sueños', 'Ternura', 'Mi hogar', 'Eternidad', 'Calma', 'Te extraño', 'Besos', 'Luz', 'Infinito', 'Luana', 'Contigo', 'Paz',
      'Risas', 'Dulzura', 'Mi todo', 'Mi razón', 'Latidos', 'Fuerte', 'Valiente', 'Brillas', 'Hermosa', 'Suerte', 'Mi lugar', 'Tú y yo', 'Luna', 'Mi reina'];
    const ICONS = ['💖', '⭐', '🌙', '🌸', '✨', '💫', '🦋', '🌈', '🔮', '💎', '🍀', '🔥', '💜', '☀️', '🌹', '🎵'];
    const BH = [330, 300, 48, 280, 15, 350], SH = [330, 45, 280, 190, 20, 150, 300, 210];
    const box = $('#words'), N = innerWidth < 600 ? 50 : 88, items = [], t00 = performance.now();
    for (let i = 0; i < N; i++) {
      const big = i < BIG.length, el = document.createElement('div');
      el.className = 'w' + (big ? ' big' : '');
      el.style.setProperty('--h', big ? BH[i % BH.length] : SH[i % SH.length]);
      const txt = big ? BIG[i] : SMALL[(i - BIG.length) % SMALL.length];
      el.innerHTML = `<i>${ICONS[Math.random() * ICONS.length | 0]}</i>${txt}`;
      box.append(el);
      const k = big ? rnd(.3, .85) : rnd(.14, .98);
      items.push({ el, k, a: rnd(0, 6.28), z0: rnd(-1, 1) * (80 + k * 200), born: i * 70,
                   v: (.05 / Math.sqrt(k + .1)) * (Math.random() < .08 ? -1 : 1) });
    }

    /* control táctil y de ratón */
    const ptr = new Map(); let moved = 0, t0 = 0, lastD = 0, lastC = null;
    const skip = e => e.target.closest('.btn,.msg');
    addEventListener('pointerdown', e => {
      if (skip(e)) return;
      ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0; t0 = performance.now(); resetting = false; cam.vy = cam.vp = 0; lastD = 0;
    });
    addEventListener('pointermove', e => {
      const p = ptr.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (ptr.size === 1) {
        if (e.shiftKey || e.buttons === 2) { cam.px += dx; cam.py += dy; }          // clic derecho o Shift: mover
        else {                                                                        // arrastrar: girar
          cam.yaw -= dx * .006; cam.pitch = clamp(cam.pitch + dy * .006, -1.45, 1.45);
          cam.vy = cam.vy * .5 - dx * .18; cam.vp = cam.vp * .5 + dy * .18;
        }
      } else if (ptr.size === 2) {                                                    // dos dedos: acercar y mover
        const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        if (lastD) { cam.zoom = clamp(cam.zoom * d / lastD, .45, 4); cam.px += mx - lastC.x; cam.py += my - lastC.y; }
        lastD = d; lastC = { x: mx, y: my };
      }
    });
    const up = e => {
      if (!ptr.delete(e.pointerId)) return;
      lastD = 0;
      if (!ptr.size && moved < 8 && performance.now() - t0 < 350) burst(e.clientX, e.clientY, 25);
    };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('wheel', e => { e.preventDefault(); resetting = false; cam.zoom = clamp(cam.zoom * Math.exp(-e.deltaY * .0015), .45, 4); }, { passive: false });
    addEventListener('contextmenu', e => e.preventDefault());
    function reset() { cam.yaw = ((cam.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; resetting = true; }
    $('#reset').onclick = reset;
    addEventListener('dblclick', e => { if (!skip(e)) reset(); });

    /* bucle de animación */
    let last = performance.now();
    (function loop(now) {
      const dt = Math.min((now - last) / 1000, .1); last = now;
      const t = now / 1000, hw = W / 2, hh = H / 2;
      if (!ptr.size) {                                        // inercia al soltar
        cam.yaw += cam.vy * dt; cam.pitch = clamp(cam.pitch + cam.vp * dt, -1.45, 1.45);
        const dec = Math.exp(-2.2 * dt); cam.vy *= dec; cam.vp *= dec;
      }
      if (resetting) {
        const k = 1 - Math.exp(-6 * dt);
        cam.yaw -= cam.yaw * k; cam.pitch -= cam.pitch * k; cam.px -= cam.px * k; cam.py -= cam.py * k; cam.zoom += (1 - cam.zoom) * k; cam.vy = cam.vp = 0;
        if (Math.abs(cam.yaw) + Math.abs(cam.pitch) + Math.abs(cam.px) + Math.abs(cam.py) + Math.abs(cam.zoom - 1) < .003) resetting = false;
      }
      cyw = Math.cos(cam.yaw); syw = Math.sin(cam.yaw); cp = Math.cos(cam.pitch); sp = Math.sin(cam.pitch);

      c.clearRect(0, 0, W, H);
      c.globalCompositeOperation = 'lighter';
      dust.forEach(d => {                                      // espiral de polvo cósmico
        d.th += dt * .22 / Math.sqrt(1 + d.r / 150);
        if (!proj(Math.cos(d.th) * d.r, Math.sin(d.th) * d.r, d.z)) return;
        if (P.x < -10 || P.x > W + 10 || P.y < -10 || P.y > H + 10) return;
        c.fillStyle = d.col; c.beginPath(); c.arc(P.x, P.y, d.sz * clamp(P.s, .6, 2.4), 0, 6.283); c.fill();
      });
      stars.forEach(s => {                                     // estrellas con profundidad
        if (!proj(s.x, s.y, s.z)) return;
        if (P.x < -10 || P.x > W + 10 || P.y < -10 || P.y > H + 10) return;
        c.globalAlpha = .35 + .65 * Math.abs(Math.sin(t * s.s + s.p));
        c.fillStyle = s.r > 1.3 ? '#ffd6ee' : '#fff';
        c.beginPath(); c.arc(P.x, P.y, s.r * clamp(P.s, .5, 2), 0, 6.283); c.fill();
      });
      c.globalAlpha = 1;

      items.forEach(o => {                                     // palabras orbitando
        o.a += o.v * dt;
        if (!proj(Math.cos(o.a) * o.k * W * .6, Math.sin(o.a) * o.k * H * .52, o.z0)) { o.el.style.opacity = 0; return; }
        const sc = clamp(P.s, .5, 2.6), fade = clamp((now - t00 - o.born) / 1200, 0, 1);
        o.el.style.opacity = fade * clamp(.3 + P.s * .7, .3, 1);
        o.el.style.zIndex = Math.round(2000 - P.z);
        o.el.style.transform = `translate(${P.x}px,${P.y}px) translate(-50%,-50%) scale(${sc})`;
      });

      core.style.transform = `translate(${cam.px}px,${cam.py}px) scale(${cam.zoom})`;
      neb.style.transform = `translate(${cam.px * .2}px,${cam.py * .2}px) rotate(${cam.yaw * 35}deg) scale(${1 + (cam.zoom - 1) * .2})`;
      requestAnimationFrame(loop);
    })(last);

    /* mensajes sobre la distancia */
    const MSG = ['Eres mi única luna brillante: aunque la noche sea larga, tú la iluminas toda.',
      'Los kilómetros no pueden con lo que siento: te llevo conmigo a todas partes.',
      'Mira el mismo cielo que yo: allí nuestras miradas siempre se encuentran.',
      'La distancia solo me enseña cuánto te quiero, mi cielo.',
      'Cada estrella que brilla esta noche es un beso que viaja hasta ti.',
      'Cerca o lejos, mi corazón sabe siempre dónde estás, mi preciosa.',
      'Hay amores que se miden en abrazos y otros, como el nuestro, en universos.'];
    const p = $('#msgText'); let i = 0;
    setInterval(() => {
      p.style.opacity = 0;
      setTimeout(() => { i = (i + 1) % MSG.length; p.textContent = MSG[i]; p.style.opacity = 1; }, 800);
    }, 6500);
  }
})();
