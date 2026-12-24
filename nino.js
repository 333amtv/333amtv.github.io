// «Se ha perdido un niño» para jugar: el armario, los abrigos, el centro comercial, las escaleras, el mostrador y vuelta a casa.
// M trae lo que comparte con la habitación (ver el final de juego.js)
function Nino(M) {
  const { gl, V, malla, plano } = M;
  const P = { fase: 'fuera' };
  const FONDO = 9.1, NIEBLA = [.26, .12, .26];
  const OBST = [[0, 7.2, 1.62], [-2.1, 5.2, .55], [2.1, 5.2, .55], [-2.2, 9.4, .55], [2.2, 9.4, .55]]; // fuente y palmeras
  // la megafonía: desde qué punto del pasillo suena cada aviso, y qué se mira él al oírlo
  const AVISOS = [[0, 'd_estado', 'estado'], [2.4, 'd_perdido', 'perdido'], [4.2, 'd_negra', 'negra', 'camiseta'], [6.2, 'd_canosa', 'canosa', 'barba'], [8.6, 'd_info', 'info']];
  const NEON = [[1, .24, .6], [.24, .9, .95], [.7, .45, 1], [1, .75, .25], [.24, .9, .95], [1, .24, .6]];
  let dicho = 0;
  const di = (pieza, voz, t = 2.2) => { M.dice(pieza); dicho = t; if (voz) Musica.voz(voz); };
  const una = (k, pieza, voz, t) => { if (!P.dichos[k]) { P.dichos[k] = 1; di(pieza, voz, t); return true; } };
  async function cambia(f) { P.cambiando = true; await M.telon(true); f(); await M.telon(false); P.cambiando = false; P.tf = 0; }
  function accion(n) { if (P.accion !== n) { P.accion = n; M.cartela(n || 'v_AVANZAR'); } }
  function empieza() {
    Object.assign(P, { fase: 'abrigos', x: 0, y: .5, z: 0, v: 0, vx: 0, t: 0, tf: 0, andado: 0, aviso: 0, calla: 0, mira: null, tmira: 0, accion: null, cambiando: false, dichos: {}, lado: 1, saliendo: false, noche: 0 });
    dicho = 0; Object.assign(V, { x: 0, y: -1.0, z: 1.42, hz: .43 }); M.cartela('v_AVANZAR'); M.ayuda('manten'); M.flechas(false);
  }
  const cerca = (a, b, k) => a + (b - a) * k;

  // ---------- qué pasa
  function avanza(dt, mando) {
    P.t += dt; P.tf += dt; P.calla += dt;
    if (dicho > 0 && (dicho -= dt) <= 0) M.dice(null);
    if (P.tmira > 0 && (P.tmira -= dt) <= 0) P.mira = null;
    const libre = ['galeria', 'info', 'casa'].includes(P.fase), puede = !P.cambiando && !P.mira && (libre || P.fase === 'abrigos');
    const meta = !puede ? 0 : mando.atras ? -1.4 : mando.pulsa ? { abrigos: 1.35, galeria: 1.75, info: 1.3, casa: 2.7 }[P.fase] : 0, lado = mando.anda || (mando.pulsa ? mando.lado : 0);
    P.v += (meta - P.v) * (1 - Math.exp(-(meta ? 5 : 8) * dt)); P.vx += ((puede && libre ? lado * 1.6 : 0) - P.vx) * (1 - Math.exp(-7 * dt));
    if (mando.pulsa || mando.anda || mando.atras) M.ayuda(null);
    const antes = P.andado, y0 = P.y, x0 = P.x; P.y += P.v * dt; P.x += P.vx * dt;
    const f = P.fase, k = 1 - Math.exp(-4 * dt);
    if (f === 'abrigos') {
      P.y = Math.max(.5, P.y); P.x = .16 * Math.sin(P.y * 1.3); if (P.y > 2.6) una('mas', 'd_mas', 'mas');
      Object.assign(V, { x: P.x * .5, y: P.y - 1.95, z: 1.42 + .012 * Math.sin(P.andado * 9), hz: .43 });
      if (P.y >= FONDO) { P.y = FONDO; if (!P.cambiando) cambia(() => { Object.assign(P, { fase: 'galeria', x: 0, y: 1.5, v: 0, calla: 0 }); Object.assign(V, { x: 0, y: -.95, z: 1.72, hz: .40 }); M.flechas(true); Musica.campanas(.05); }); }
    } else if (f === 'galeria') {
      P.x = Math.max(-2.9, Math.min(2.9, P.x)); P.y = Math.max(1.3, Math.min(10.45, P.y));
      for (const [ox, oy, r] of OBST) { const dx = P.x - ox || .01, dy = P.y - oy, d = Math.hypot(dx, dy); if (d < r) { P.x = ox + dx / d * r; P.y = oy + dy / d * r; if (meta) P.x += Math.sign(dx) * dt * 1.5; } } // rodea la fuente
      if (P.y > 9.6 && meta > 0) P.x = cerca(P.x, P.x < 0 ? -1.35 : 1.35, 1 - Math.exp(-3 * dt));
      const a = AVISOS[P.aviso];
      if (a && !P.cambiando && P.y >= a[0] && P.calla > (P.aviso ? 2.7 : .7)) { P.aviso++; P.calla = 0; di(a[1], a[2], 2.4); if (a[3]) { P.mira = a[3]; P.tmira = 1.9; } }
      const sube = P.y > 10 && Math.abs(Math.abs(P.x) - 1.35) < .6 && P.aviso === AVISOS.length; accion(sube ? 'v_SUBIR' : null);
      if (mando.verbo && sube && !P.mira) { P.lado = Math.sign(P.x); P.fase = 'sube'; P.tf = 0; Musica.calla(true); P.v = P.vx = 0; M.cartela(null); M.flechas(false); }
      V.x += (P.x * .72 - V.x) * k; V.y += (Math.max(-.95, P.y - 3.1) - V.y) * k; V.z = 1.72; V.hz = .40;
    } else if (f === 'sube') { // la escalera mecánica lo lleva
      const s = Math.max(0, Math.min(1, (P.tf - .5) / 4.6)); P.x = cerca(P.x, 1.35 * P.lado, 1 - Math.exp(-5 * dt)); P.y = 10.45 + Math.min(1, P.tf / .5) * .55 + 5.2 * s; P.z = 3.75 * s;
      V.x += (P.x * .8 - V.x) * k; V.y = P.y - 3.1; V.z = 1.72 + P.z * .92; V.hz = .40 + .04 * s;
      if (s >= 1 && !P.cambiando) cambia(() => { Object.assign(P, { fase: 'info', x: -.5, y: .4, z: 0, v: 0, vx: 0, accion: null }); Object.assign(V, { x: 0, y: -2, z: 1.62, hz: .42 }); M.flechas(true); M.cartela('v_AVANZAR'); });
    } else if (f === 'info') {
      P.x = Math.max(-1.7, Math.min(1.7, P.x)); P.y = Math.max(-.2, Math.min(1.5, P.y));
      if (P.tf > .5 && !P.cambiando) una('hola', 'd_hola', 'hola', 1.8);
      V.x += (P.x * .4 - V.x) * k; V.y += (Math.max(-2, P.y - 2.5) - V.y) * k; V.z = 1.62;
      if (P.y > 1.1 && P.tf > 2) { Object.assign(P, { fase: 'habla', tf: 0, v: 0, vx: 0, accion: 'nada' }); M.cartela(null); M.flechas(false); }
    } else if (f === 'habla') { // de cerca con el niño
      V.x += (.02 - V.x) * k; V.y += (.75 - V.y) * k; V.z += (1.47 - V.z) * k; V.hz = .44;
      if (P.tf > 1) una('bien', 'd_bien', 'bien'); if (P.tf > 3.6) una('mama', 'd_mama', 'mama');
      if (P.tf > 5) { accion('v_COGER'); if (mando.verbo) { P.fase = 'telefono'; P.tf = 0; P.accion = 'nada'; M.cartela(null); M.dice(null); } }
    } else if (f === 'telefono') { // habla su madre
      V.x += (0 - V.x) * k; V.y += (-1.0 - V.y) * k; V.z += (1.55 - V.z) * k; V.hz = .42; if (P.tf > .9) una('cena', 'd_cena', 'cena', 2.6);
      if (P.tf > 4.2) { P.fase = 'adios'; P.tf = 0; }
    } else if (f === 'adios') {
      V.y += (.55 - V.y) * k; V.z += (1.47 - V.z) * k;
      if (P.tf > 2.8 && !P.cambiando) cambia(() => { Object.assign(P, { fase: 'casa', x: 0, y: 1.5, v: 0, vx: 0, accion: null }); Musica.calla(false); Object.assign(V, { x: 0, y: -.95, z: 1.72, hz: .40 }); M.flechas(true); M.cartela('v_AVANZAR'); });
    } else if (f === 'casa') { // de vuelta: entre los abrigos está su cuarto
      P.x = Math.max(-2.6, Math.min(2.6, P.x)); P.y = Math.max(1.3, P.y); for (const [ox, oy, r] of OBST.slice(1, 3)) { const dx = P.x - ox || .01, dy = P.y - oy, d = Math.hypot(dx, dy); if (d < r) { P.x = ox + dx / d * r; P.y = oy + dy / d * r; } }
      if (P.y > 5.6) P.x *= Math.exp(-3 * dt);
      V.x += (P.x * .72 - V.x) * k; V.y += (Math.max(-.95, P.y - 3.1) - V.y) * k; if (P.y >= 7.8) { P.y = 7.8; if (!P.saliendo) { P.saliendo = true; M.fin(); } }
    }
    P.andado += Math.hypot(P.x - x0, P.y - y0) * (P.fase === 'sube' ? 0 : 1); const paso = P.fase === 'casa' ? .8 : .66;
    if (f === P.fase && Math.floor(antes / paso) !== Math.floor(P.andado / paso)) f === 'abrigos' ? Musica.tela() : Musica.paso();
  }

  // ---------- dibujo
  const pon = (n, x, y, z, e = 1) => { const s = M.sprite(n); plano(0, [x + s.c * e, y, z], [s.w * e, 0, 0], [0, 0, s.h * e], { t: 's_' + n }); };
  const brillo = (x, y, z, r, c, k) => plano(2, [x, y, z - r], [2 * r, 0, 0], [0, 0, 2 * r], { color: [...c, k] });
  function el() { // el personaje, de espaldas o de lado
    if (P.mira) return pon(P.mira === 'barba' && Math.floor(P.t * 2) % 5 === 0 ? 'barba_p' : P.mira, P.x, P.y, P.z);
    let [n, g] = M.camina(P); if (P.fase === 'casa' && n.startsWith('vade')) n = 'corre' + Math.floor(P.andado * 3.2) % 4;
    if (g) { const s = M.sprite(n); return plano(0, [P.x - s.c, P.y, .012], [s.w, 0, 0], [0, 0, s.h], { t: 's_' + n, giro: 1 }); }
    pon(n, P.x, P.y, P.z + .012);
  }
  function dibuja() {
    const f = P.fase, osc = Math.floor(P.t * 12); M.curva(0, 0);
    if (f === 'abrigos') {
      M.limpia(.05, .012, .04); M.niebla([.10, .02, .07], 1.6, 8, .7); M.cuarto(0, 0, 0); malla('abrigos'); M.planos();
      M.luz(() => brillo(0, 9.9, 1.3, 1.9, [1, .4, .65], .55)); M.sombra(P.x, P.y, .015, .36, .7); el(); return;
    }
    if (f === 'galeria' || f === 'sube' || f === 'casa') {
      const n = f === 'casa', t = n ? [.62, .60, 1] : [1, 1, 1];
      M.limpia(...(n ? [.06, .05, .16] : NIEBLA)); M.niebla(n ? [.10, .08, .28] : NIEBLA, 5, 18, .42); M.tinte(t); M.cuarto(0, 0, 0); malla('galeria');
      if (!n) { malla('fuente' + Math.floor(osc / 1.5) % 4); }
      if (V.y < 9) malla('palmeras'); malla('esc' + (n ? 0 : Math.floor(P.t * 7) % 4));
      M.tinte([1, 1, 1]); if (n) malla('percha'); M.planos();
      M.luz(() => { for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const y = 2.9 + i * 3.7; if (y > V.y + .6) brillo(s * 3.5, y, 2.95, 1.1, NEON[(i * 2 + (s > 0)) % 6], (n ? .12 : .24) + .03 * Math.sin(P.t * 5 + i * 2)); } if (n) brillo(0, 7.9, 1.2, 1.7, [1, .7, .4], .5); });
      if (f !== 'sube') M.sombra(P.x, P.y, .015, .42, .6); el(); return;
    }
    // el mostrador
    M.limpia(.10, .04, .06); M.niebla([.10, .04, .06], 4, 9, .4); M.cuarto(0, 0, 0); malla('info'); M.planos();
    const tel = f === 'telefono', nx = tel ? .5 : .08, pest = osc % 38 < 2, nene = f === 'adios' ? (Math.floor(P.t * 5) % 2 ? 'nene_adios2_c' : 'nene_adios_c') : f === 'habla' && P.tf > 3.4 ? (dicho > 0 && osc % 4 < 2 ? 'nene_tel_b_c' : 'nene_tel_c') : pest ? 'nene_mira_p_c' : dicho > 0 && !tel && osc % 4 < 2 ? 'nene_mira_b_c' : 'nene_mira_c';
    M.luz(() => { brillo(-.98, 2.75, 1.5, .9, [1, .68, .35], .34 + .02 * Math.sin(P.t * 3)); brillo(0, 4.1, 2.62, 1.5, [1, .75, .35], .2); });
    pon(nene, nx, 2.86, 1.068);
    if (tel) pon('tel2', -.42, 1.3, 0); else if (f === 'info') { M.sombra(P.x, P.y, .015, .42, .6); el(); }
  }
  return { P, fondo: 'fuente', andando: () => ['abrigos', 'galeria', 'info', 'casa'].includes(P.fase) && !P.cambiando && !P.saliendo, empieza, avanza, dibuja };
}
