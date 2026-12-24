// Cuatro músicas propias, tocadas al momento como una caja de música. Cada nota: [tiempo, nota MIDI, duración]
const Musica = (() => {
  let ctx, bus, reloj = null;
  const pasos = [], sitios = [], sueltos = { bola: [], tela: [] };
  let enHistoria = false, mar = null;
  const linea = (t0, paso, notas) => notas.flatMap((n, i) => n ? [[t0 + i * paso, n, paso]] : []);
  const acorde = [[39,[55,58,62,67]],[43,[58,62,65,70]],[44,[55,60,63,67]],[46,[56,60,62,65]],[36,[55,58,62,63]],[43,[53,58,62,65]],[44,[60,63,67,70]],[44,[59,63,65,68]]];
  const TEMAS = [
    { // Luna de gelatina: lo-fi lenta, teclado que ondula como una cinta vieja y batería de algodón
      pulso: .37, largo: 64, tono: 'cinta',
      melodia: linea(0, 1, [0,0,79,0, 77,74,0,70, 0,0,74,0, 77,0,0,0, 0,0,75,0, 74,72,0,67, 0,0,68,70, 72,0,0,0,
                            0,0,79,0, 82,79,0,74, 0,0,77,0, 74,0,70,0, 0,72,0,75, 79,0,77,75, 0,0,74,72, 71,0,0,0]),
      bajo: acorde.flatMap(([b, a], i) => [[i * 8, b, 3, 'bajo', .2], [i * 8 + 5, b + (i % 2 ? 7 : 0), 2, 'bajo', .15], ...a.map((n, j) => [i * 8 + j * .07, n, 4.5, 'cinta', .06]), ...a.slice(1).map(n => [i * 8 + 4.5, n, 3, 'cinta', .04]),
        ...[0, 3.5].map(k => [i * 8 + k, 0, 1, 'bombo', .3]), ...[2, 6].map(k => [i * 8 + k, 0, 1, 'caja_', .07]), ...[0,1,2,3,4,5,6,7].map(k => [i * 8 + k + (k % 2 ? .12 : 0), 0, 1, 'plato', k % 2 ? .012 : .02])]) },
    { // Nana del oso: tres por cuatro, muy despacio
      pulso: .40, largo: 48, tono: 'caja',
      melodia: linea(0, 1, [67,0,71, 74,0,71, 72,0,69, 67,0,0, 64,0,67, 71,0,69, 69,0,66, 67,0,0,
                            74,0,76, 78,0,74, 76,0,72, 71,0,0, 72,0,71, 69,0,64, 66,0,69, 67,0,0]),
      bajo: [43,50,48,43,40,45,50,43,43,50,48,43,48,45,50,43].flatMap((n, i) => [[i * 3, n, 3], [i * 3 + 1, n + 12, 1], [i * 3 + 2, n + 19, 1]]) },
    { // Fiesta de bolas: saltarina
      pulso: .17, largo: 64, tono: 'bota',
      melodia: linea(0, 1, [72,0,76,0, 79,0,76,79, 81,0,79,0, 76,0,0,0, 74,0,77,0, 81,0,77,81, 79,0,77,0, 74,0,0,0,
                            72,0,76,0, 79,0,84,0, 83,0,81,0, 77,0,0,0, 79,79,0,77, 76,0,74,0, 72,0,67,0, 72,0,0,0]),
      bajo: [48,45,50,43,48,53,43,48].flatMap((n, i) => [0,2,4,6].map(k => [i * 8 + k, n + (k % 4 ? 12 : 0), 1])) },
    { // Siesta en la nube: acordes largos y pocas notas
      pulso: .62, largo: 32, tono: 'nube',
      melodia: linea(0, 2, [76,0,79,0, 78,74,0,0, 72,0,76,0, 74,0,71,0]),
      bajo: [[0,[48,55,64]],[8,[50,57,66]],[16,[45,52,60]],[24,[43,50,59]]].flatMap(([t, a]) => a.map(n => [t, n, 8])) }
  ];
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  let ruido = null, onda = null; // batería y vaivén de cinta de «Luna de gelatina»
  function lofi(t, m, d, tono, v) {
    const g = ctx.createGain(); g.connect(bus); g.gain.setValueAtTime(v, t);
    if (tono === 'bombo') { const o = ctx.createOscillator(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.exponentialRampToValueAtTime(.0008, t + .28); o.connect(g); o.start(t); o.stop(t + .3); return; }
    if (tono === 'plato' || tono === 'caja_') {
      if (!ruido) { ruido = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const a = ruido.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), c = tono === 'caja_'; s.buffer = ruido; f.type = c ? 'bandpass' : 'highpass'; f.frequency.value = c ? 1500 : 6500; f.Q.value = .6;
      g.gain.exponentialRampToValueAtTime(.0004, t + (c ? .17 : .05)); s.connect(f).connect(g); s.start(t); s.stop(t + .2); return;
    }
    if (!onda) { const o = ctx.createOscillator(); onda = ctx.createGain(); o.frequency.value = .8; onda.gain.value = 13; o.connect(onda); o.start(); }
    const f = ctx.createBiquadFilter(), b = tono === 'bajo'; f.type = 'lowpass'; f.frequency.value = b ? 420 : 1700; f.connect(g);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .018); g.gain.exponentialRampToValueAtTime(.0008, t + d + .9);
    for (const c of b ? [0] : [-6, 6]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(m); o.detune.value = c; onda.connect(o.detune); o.connect(f); o.start(t); o.stop(t + d + 1); o.onended = () => { try { onda.disconnect(o.detune); } catch {} }; }
  }
  function nota(t, m, d, tono, v) {
    if (['cinta', 'bajo', 'bombo', 'plato', 'caja_'].includes(tono)) return lofi(t, m, d * (tono === 'cinta' && d < 1 ? 2.2 : 1), tono, v);
    const env = ctx.createGain(); env.connect(bus);
    const parc = tono === 'nube' ? [[1, 1], [2.003, .18]] : tono === 'bota' ? [[1, 1], [3, .16]] : [[1, 1], [4, .13], [2, .1]];
    const cae = tono === 'nube' ? d * 1.2 : tono === 'bota' ? .28 : 1.5;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(v, t + (tono === 'nube' ? .7 : .006));
    env.gain.exponentialRampToValueAtTime(.0008, t + cae + (tono === 'nube' ? .7 : 0));
    for (const [k, a] of parc) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tono === 'bota' ? 'triangle' : 'sine'; o.frequency.value = hz(m) * k; g.gain.value = a;
      o.connect(g).connect(env); o.start(t); o.stop(t + cae + .8);
    }
  }
  const saca = u => ctx.decodeAudioData(Uint8Array.from(atob(u.split(',')[1]), c => c.charCodeAt(0)).buffer);
  const pendientes = [];
  function trae(S) { // sonidos propios de una historia; esperan al primer toque, que es cuando hay audio
    if (!ctx) return pendientes.push(S);
    for (const k in S) { if (!Array.isArray(S[k])) saca(S[k]).then(b => sueltos[k] = b).catch(() => {}); else { sueltos[k] = []; S[k].forEach(u => saca(u).then(b => sueltos[k].push(b)).catch(() => {})); } }
  }
  function abre() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    for (const u of DATOS.pasos) saca(u).then(b => pasos.push(b)).catch(() => {});
    pendientes.splice(0).forEach(trae);
    DATOS.son.amb.forEach(async (u, i) => { // el ambiente de cada historia suena siempre; al alejarte, su volumen es cero
      const s = sitios[i] = { g: ctx.createGain(), voces: [], turno: 0, espera: .15 };
      s.g.gain.value = 0; s.g.connect(ctx.destination);
      DATOS.son.voz[i].forEach((v, k) => saca(v).then(b => s.voces[k] = b).catch(() => {}));
      try { const a = ctx.createBufferSource(); a.buffer = await saca(u); a.loop = true; a.loopStart = .1; a.loopEnd = 8.1; a.connect(s.g); a.start(0, .1); } catch {}
    });
  }
  function toca(n) {
    abre(); ctx.resume();
    clearInterval(reloj);
    if (bus) { const b = bus; b.gain.linearRampToValueAtTime(0, ctx.currentTime + .25); setTimeout(() => b.disconnect(), 400); }
    if (n < 0 || !TEMAS[n]) { bus = null; return; }
    bus = ctx.createGain(); bus.gain.setValueAtTime(.5, ctx.currentTime); bus.connect(ctx.destination);
    const T = TEMAS[n], todo = [...T.melodia.map(x => [...x, T.tono, T.tono === 'cinta' ? .12 : .22]), ...T.bajo.map(x => x[3] ? x : [...x, T.tono, T.tono === 'nube' ? .10 : .09])].sort((a, b) => a[0] - b[0]);
    let i = 0, vuelta = ctx.currentTime + .1;
    const cola = () => {
      while (true) {
        const x = todo[i], t = vuelta + x[0] * T.pulso;
        if (t > ctx.currentTime + .5) break;
        if (t >= ctx.currentTime) nota(t, x[1], x[2] * T.pulso, x[3], x[4]);
        if (++i === todo.length) { i = 0; vuelta += T.largo * T.pulso; }
      }
    };
    cola(); reloj = setInterval(cola, 150);
  }
  // distancia a cada entrada: cuanto más cerca, más se oye su historia
  function sitio(dist, dt) {
    if (!ctx || enHistoria) return;
    let cerca = 0;
    sitios.forEach((s, i) => {
      const k = Math.max(0, 1 - dist[i] / 1.7); cerca = Math.max(cerca, k);
      s.g.gain.setTargetAtTime(k * k * .9, ctx.currentTime, .12);
      if (dist[i] < .75) {
        s.espera -= dt;
        if (s.espera <= 0 && s.voces.length) {
          const b = s.voces[s.turno % s.voces.length]; s.turno++;
          if (!b) { s.espera = .3; return; }
          const a = ctx.createBufferSource(), g = ctx.createGain(); a.buffer = b; g.gain.value = .9; a.connect(g).connect(ctx.destination); a.start();
          s.espera = b.duration + (s.turno % s.voces.length ? .7 : 4);
        }
      } else if (dist[i] > 1.2) { s.turno = 0; s.espera = Math.max(.15, s.espera - dt); }
    });
    if (bus) bus.gain.setTargetAtTime(.5 - .33 * cerca, ctx.currentTime, .3); // la música se aparta un poco
  }
  function suena(b, vol, vel = 1, lado = 0) {
    if (!b || !ctx || ctx.state !== 'running') return;
    const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = b; s.playbackRate.value = vel; g.gain.value = vol; p.pan.value = lado;
    s.connect(g).connect(p).connect(ctx.destination); s.start();
  }
  const una = l => l[Math.random() * l.length | 0], var_ = (a, b) => a + Math.random() * (b - a);
  const bola = v => suena(una(sueltos.bola), v, var_(.8, 1.3), var_(-.8, .8));       // repartidas de oído a oído
  const tela = (v = .5) => suena(una(sueltos.tela), v, var_(.85, 1.1), var_(-.5, .5));
  const voz = (k, vol = .95) => suena(typeof k === 'string' ? sueltos[k] : sitios[0].voces[k], vol);
  // soniditos de las cartelas, de videojuego antiguo: notas [MIDI, cuándo, cuánto dura]
  const SONIDITOS = {
    jugar: [[72, 0, .09], [76, .08, .09], [79, .16, .09], [84, .24, .28]], abre: [[67, 0, .07], [74, .07, .14]], cierra: [[74, 0, .07], [67, .07, .14]],
    entra: [[64, 0, .08], [71, .08, .08], [76, .16, .22]], asoma: [[79, 0, .05], [86, .05, .07]]
  };
  function sonidito(n, vol = .1) { // con un número suena el de elegir canción, cada una con su nota
    if (!ctx) return; const t0 = ctx.currentTime + .005;
    for (const [m, t, d] of SONIDITOS[n] || [[72 + [0, 2, 4, 7, -5][n], 0, .07], [79 + [0, 2, 4, 7, -5][n], .07, .16]]) {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = hz(m); f.type = 'lowpass'; f.frequency.value = 2600;
      g.gain.setValueAtTime(0, t0 + t); g.gain.linearRampToValueAtTime(vol, t0 + t + .004); g.gain.exponentialRampToValueAtTime(.0008, t0 + t + d); o.connect(f).connect(g).connect(ctx.destination); o.start(t0 + t); o.stop(t0 + t + d + .02);
    }
  }
  let tac = 0;
  function reloj333() { // el despertador de la mesilla: tic, tac
    if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); tac = 1 - tac; o.type = 'triangle'; o.frequency.setValueAtTime(tac ? 2100 : 1500, t); o.frequency.exponentialRampToValueAtTime(500, t + .03);
    g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0005, t + .045); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .06);
  }
  function soplo() { // soplar una vela
    if (!ctx) return; const n = ctx.sampleRate * .5, b = ctx.createBuffer(1, n, ctx.sampleRate), a = b.getChannelData(0); let l = 0;
    for (let i = 0; i < n; i++) { const t = i / n; l += (Math.random() * 2 - 1 - l) * .18; a[i] = l * Math.min(1, t * 9) * (1 - t) ** 1.6 * 1.6; }
    suena(b, .6, var_(.9, 1.15));
  }
  function campanas(v = .12) { if (ctx && ctx.state === 'running') { const g = ctx.createGain(), antes = bus; g.connect(ctx.destination); bus = g; [72, 76, 79, 84, 88, 91].forEach((n, i) => nota(ctx.currentTime + i * .09, n, 1, 'caja', v)); bus = antes; } }
  function historia(si, fondo) { // dentro de una historia la música casi calla: se oyen las bolas y las sábanas
    enHistoria = si; if (!ctx) return;
    if (bus) bus.gain.setTargetAtTime(si ? .07 : .5, ctx.currentTime, .4);
    if (si) ambiente(fondo);
    if (!si && mar) { mar[1].gain.setTargetAtTime(0, ctx.currentTime, .2); mar[0].stop(ctx.currentTime + 1); mar = null; }
  }
  function ambiente(n, vol = .5) { // el sonido de fondo de la escena: el que había se va y entra este
    if (!ctx || !enHistoria) return;
    if (mar) { mar[1].gain.setTargetAtTime(0, ctx.currentTime, .4); mar[0].stop(ctx.currentTime + 2.5); mar = null; }
    if (!sueltos[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = sueltos[n]; s.loop = true; s.loopStart = .1; s.loopEnd = 8.1; g.gain.value = 0; g.gain.setTargetAtTime(vol, ctx.currentTime, 1); s.connect(g).connect(ctx.destination); s.start(0, .1); mar = [s, g];
  }
  function calla(si) { // la canción se apaga del todo y el fondo queda muy lejos, como en otra planta
    if (!ctx || !enHistoria) return;
    if (bus) bus.gain.setTargetAtTime(si ? 0 : .07, ctx.currentTime, 1);
    if (mar) mar[1].gain.setTargetAtTime(si ? .04 : .5, ctx.currentTime, 1);
  }
  function paso() {
    if (!ctx || !pasos.length || ctx.state !== 'running') return;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = pasos[Math.random() * pasos.length | 0]; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = .22;
    s.connect(g).connect(ctx.destination); s.start();
  }
  return { abre: () => { abre(); ctx.resume(); }, toca, paso, sitio, trae, historia, calla, ambiente, sonidito, reloj: reloj333, soplo, campanas, bola, tela, voz, blup: () => suena(sueltos.blup, .4, var_(.9, 1.2)), plof: () => suena(sueltos.plof, .7), pausa: si => { if (ctx) si ? ctx.suspend() : ctx.resume(); } };
})();
