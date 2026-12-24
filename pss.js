// «Pss, mira» para jugar: túnel de sábanas, caída, mar de bolas, el oso, el parque con la tarta y vuelta por el túnel.
// M trae lo que comparte con la habitación (ver el final de juego.js)
function Pss(M) {
  const { gl, V, malla, plano, lente, foco } = M;
  const TUNEL = 14.6, OSO_Y = 25, NIVEL = -.86, PARQUE_Y = 41, LADO = 5.5; // metros
  const MESA = [-1.35, 2.92, 1.02], TUBO = [1.7, 2.45], VELAS = [0, 1, 2, 3, 4].map(i => { const a = i * 2 * Math.PI / 5 + .3; return [MESA[0] + .189 * Math.cos(a), MESA[1] + .189 * Math.sin(a), 1.045]; });
  const P = { fase: 'fuera' };
  const curva = y => [.42 * Math.sin(y * .55), .16 * Math.sin(y * .8 + 1)]; // el túnel serpentea

  // ---------- bolas: pegatinas redondas, dibujadas todas de una vez
  const MAX = 3600, datos = new Float32Array(MAX * 6), va = gl.createVertexArray(), vb = gl.createBuffer();
  const Pbolas = M.programa(`layout(location=0)in vec3 p;layout(location=1)in vec3 q;out vec2 vu;out float vb;${M.PROY}
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);vu=vec2((q.x+k.x)/6.,k.y);vb=q.y;gl_Position=proy(p+vec3((k.x-.5)*q.z,0,(k.y-.5)*q.z));}`,
`in vec2 vu;in float vb;uniform sampler2D t;out vec4 o;${M.NIEBLA}void main(){vec4 a=texture(t,vu);if(a.a<.5)discard;o=vec4(niebla(min(a.rgb*vb,1.)),1);}`);
  gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, datos.byteLength, gl.DYNAMIC_DRAW);
  for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); gl.vertexAttribDivisor(i, 1); }
  const Pcielo = M.programa(`out float h;void main(){vec2 k=vec2((gl_VertexID<<1)&2,gl_VertexID&2);h=k.y;gl_Position=vec4(k*2.-1.,.999,1);}`,
`in float h;uniform float hz;out vec4 o;void main(){float g=clamp((1.-h)/hz,0.,1.);o=vec4(mix(vec3(.10,.07,.27),vec3(.66,.36,.58),pow(g,1.5)),1);}`);
  const azar = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  let vuelan = [];
  function salpica(x, y, n, fuerza) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = Math.random() * fuerza; vuelan.push({ x, y: y + Math.random() * .3 - .1, z: 0, vx: Math.cos(a) * v * .6, vy: Math.sin(a) * v * .4, vz: 1.6 + Math.random() * fuerza, c: i % 6 }); }
    if (vuelan.length > 120) vuelan = vuelan.slice(-120);
  }
  function dibujaBolas() {
    let n = 0; const D = .205;
    const mete = (x, y, z, c, l, t) => { if (n < MAX) { const i = n++ * 6; datos[i] = x; datos[i + 1] = y; datos[i + 2] = z; datos[i + 3] = c; datos[i + 4] = l; datos[i + 5] = t; } };
    const j0 = Math.ceil((V.y + .45) / D);
    for (let j = j0; j < j0 + 62; j++) {
      const an = .75 + (j * D - V.y) * .56, i0 = Math.floor((V.x - an) / D), i1 = Math.ceil((V.x + an) / D);
      for (let i = i0; i <= i1; i++) {
        const a = azar(i, j), b = azar(j, i + 57); let x = (i + (j & 1) * .5 + (a - .5) * .5) * D, y = (j + (b - .5) * .5) * D;
        let z = .045 * Math.sin(x * 2 + y) + .035 * Math.sin(y * 3) + (a - .5) * .05;
        for (const [ox, oy, r] of P.huecos) { // los cuerpos apartan las bolas, que se amontonan alrededor
          const dx = x - ox, dy = y - oy, d = Math.hypot(dx, dy) || .01;
          if (d < r * 2.2) { const k = 1 - d / (r * 2.2); x += dx / d * k * r * .8; y += dy / d * k * r * .8; z += .10 * Math.sin(k * 3.1); }
        }
        mete(x, y, z, Math.floor(b * 6), .82 + a * .3, .25);
      }
    }
    for (const v of vuelan) mete(v.x, v.y, v.z, v.c, 1.08, .24);
    gl.useProgram(Pbolas.p); M.camara(Pbolas); M.textura('bolas6'); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, datos.subarray(0, n * 6)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }

  // ---------- qué pasa
  const OSITOS = [[-1.5, 6.5, [1.0, .72, .92]], [1.7, 10.5, [.72, .95, 1.25]], [-1.8, 14.5, [.78, 1.2, .82]], [1.6, 18.5, [1.15, 1.1, .7]]];
  let dicho = 0;
  const di = (pieza, voz) => { M.dice(pieza); dicho = 1.9; if (voz !== undefined) Musica.voz(voz); };
  function empieza() {
    Object.assign(P, { fase: 'tunel', x: 0, y: .9, z: 0, v: 0, t: 0, tf: 0, andado: 0, huecos: [], cuenta: 0, quieto: 0, casi: false, ositos: OSITOS.map(() => 0), oso: 0, hablo: 0, osox: undefined, saliendo: false, cambiando: false, dentro: 0, vx: 0, encontrado: false, accion: null, velas: 5, soplo: 0, noche: 0, asoman: 0, dichos: {}, vuelta: false });
    vuelan = []; dicho = 0; V.x = curva(0)[0]; V.y = -1.05; V.z = .76; V.hz = .47; M.cartela('v_GATEAR'); M.ayuda('manten'); M.flechas(false);
  }
  const una = (k, pieza, voz) => { if (!P.dichos[k]) { P.dichos[k] = 1; di(pieza, voz); return true; } };
  async function cambia(f) { P.cambiando = true; await M.telon(true); f(); await M.telon(false); P.cambiando = false; }
  const pasos = antes => { if (Math.floor(antes / .62) !== Math.floor(P.andado / .62)) Musica.paso(); };

  // ---------- el parque: andar, soplar las velas y esconderse en el tubo naranja
  let humo = [], chispas = [];
  function llega() {
    Object.assign(P, { fase: 'parque', x: .3, y: -.2, z: 0, v: 0, vx: 0, andado: 0, tf: 0 }); vuelan = []; humo = []; chispas = [];
    Object.assign(V, { x: .2, y: -2.05, z: 1.5, hz: .42 }); M.flechas(true); M.cartela('v_AVANZAR');
  }
  function accion(n) { if (P.accion !== n) { P.accion = n; M.cartela(n || (P.fase === 'parque' || P.fase === 'escondes' ? 'v_AVANZAR' : null)); } }
  function parque(dt, mando, antes) {
    if (P.fase === 'parque' || P.fase === 'escondes') {
      P.y = Math.max(-.3, Math.min(1.75, P.y + P.v * dt)); P.x = Math.max(-2.7, Math.min(2.7, P.x + P.vx * dt)); if (P.y >= 1.75) P.v = 0;
      P.andado = antes + Math.hypot(P.v, P.vx) * dt; pasos(antes);
      const mesa = P.fase === 'parque' && P.y > 1 && Math.abs(P.x - MESA[0]) < 1, tubo = P.fase === 'escondes' && P.y > 1 && Math.abs(P.x - TUBO[0]) < .8;
      if (P.fase === 'parque' && P.tf > .9) una('tarta', 'd_tarta', 'tarta');
      if (P.dichos.tarta && P.fase === 'parque' && P.tf > 3.2 && una('tuya', 'd_tuya', 'tuya')) P.hablo = .8;
      accion(mesa ? 'v_SOPLAR' : tubo ? 'v_GATEAR' : null);
      if (mando.verbo && mesa) { P.v = P.vx = 0; M.flechas(false); P.accion = null; cambia(() => { P.fase = 'sopla'; P.tf = 0; accion('v_SOPLAR'); Object.assign(V, { x: MESA[0] + .22, y: .72, z: 1.42, hz: .44 }); }); return; }
      if (mando.verbo && tubo) { P.fase = 'tubo'; P.tf = 0; P.andado = 0; M.flechas(false); accion(null); M.cartela(null); return; }
      if (P.fase === 'escondes') { // el oso cuenta de espaldas mientras te escondes
        if (P.tf > 3.2) una('uno', 'd_uno', 'uno'); if (P.tf > 5.4) una('dos', 'd_dos', 'dos'); if (P.tf > 7.6) una('tres', 'd_tres', 'tres');
        P.asoman = Math.min(1, P.asoman + dt * 1.6); if (P.tf > 2.4) P.noche = Math.min(1, P.noche + dt * .8);
      }
      const k = 1 - Math.exp(-3.5 * dt); V.x += (P.x * .62 - V.x) * k; V.y += (Math.max(-2.05, P.y - 2.6) - V.y) * k; V.z = 1.5; V.hz = .42;
    }
    if (P.fase === 'sopla') {
      P.soplo = Math.max(0, P.soplo - dt * 2.6);
      if ((mando.verbo || mando.toque) && P.velas && !P.cambiando && P.soplo < .35) { // cada toque, un soplido y una vela
        P.soplo = 1; Musica.soplo(); const v = VELAS[--P.velas]; for (let i = 0; i < 7; i++) humo.push({ x: MESA[0] - .1, y: 3.3, z: 1.52, vx: (v[0] - MESA[0] + .1) * 3.4 + Math.random() * .3 - .15, vy: (v[1] - 3.3) * 3.4, vz: (v[2] - 1.5) * 3.2, r: .06 + i * .012, t: -i * .03, d: .34 });
        for (let i = 0; i < 6; i++) humo.push({ x: v[0], y: v[1] - .02, z: v[2] + .02, vx: Math.random() * .12 - .06, vy: 0, vz: .28 + Math.random() * .16, r: .05, t: -.28 - i * .11, d: 1.3 });
        if (!P.velas) { P.tf = 0; M.cartela(null); P.accion = 'nada'; }
      }
      if (!P.velas && !P.cambiando) {
        if (P.tf > .5 && !P.dichos.fiesta) { P.dichos.fiesta = 1; Musica.campanas(); Musica.blup(); for (let i = 0; i < 60; i++) chispas.push({ x: MESA[0] + .2 + Math.random() * 1.6 - .8, y: 2.6 + Math.random() * .8, z: 1.5 + Math.random() * .5, vx: Math.random() - .5, vz: 1.2 + Math.random() * 1.8, c: [[1, .4, .6], [1, .85, .3], [.4, .8, 1], [.5, 1, .6]][i % 4], t: 0 }); }
        if (P.tf > 2.1 && una('ahora', 'd_ahora', 'ahora')) P.hablo = 1.6;
        if (P.tf > 4.1) cambia(() => { Object.assign(P, { fase: 'escondes', tf: 0, x: -.55, y: 1.0, v: 0, vx: 0, accion: null }); humo = []; chispas = []; Object.assign(V, { x: -.3, y: -1.6, z: 1.5, hz: .42 }); M.flechas(true); M.cartela('v_AVANZAR'); Musica.blup(); });
      }
    }
    if (P.fase === 'tubo') {
      const k = Math.min(1, P.tf / 1.5); P.x += (TUBO[0] - P.x) * (1 - Math.exp(-7 * dt)); P.y += ((1.4 + 1.25 * k) - P.y) * (1 - Math.exp(-6 * dt)); P.andado += dt * 1.2; if (Math.floor(antes / .34) !== Math.floor(P.andado / .34)) Musica.tela();
      if (P.tf > 1.3 && !P.cambiando) cambia(() => { Object.assign(P, { fase: 'tunel', vuelta: true, y: 5.2, z: 0, v: 0, tf: 0, andado: 0, accion: null }); M.cartela('v_GATEAR'); M.dice(null); });
    }
    for (const h of humo) { h.t += dt; if (h.t > 0) { h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; } } humo = humo.filter(h => h.t < h.d);
    for (const h of chispas) { h.t += dt; h.vz -= 3.2 * dt; h.x += h.vx * dt; h.z += h.vz * dt; } chispas = chispas.filter(h => h.t < 2.2);
  }
  function dibujaParque() {
    const n = P.noche, osc = P.t * 12 | 0, tono = [1 - .42 * n, 1 - .36 * n, 1 - .05 * n], cerca = P.fase === 'sopla';
    M.limpia(.10, .07, .12); M.curva(0, 0); M.niebla([.12, .08, .2], 6, 9, .3); M.tinte(tono); M.cuarto(0, 0, 0); malla('sala');
    if (P.asoman) { const k = P.asoman; M.cuarto(0, .55 * (1 - k * (2 - k)), .02 * Math.sin(P.t * 4)); malla('asoman'); }
    const habla = P.hablo > 0 && osc % 3 < 2;
    if (cerca) { M.cuarto(-.42, 3.42, .05 * Math.abs(Math.sin(P.t * 3.2)) * !P.velas); malla('osop' + +habla); } // a su lado, detrás de la mesa
    else if (P.fase === 'parque') { M.cuarto(-.25, 2.95, 0); malla('osop' + +habla); }
    else { const k = Math.min(1, P.tf / 1.4); M.cuarto(-.25 + .4 * k, 2.95, .06 * Math.abs(Math.sin(k * 12)) * (k < 1)); malla('osop' + (k < 1 ? 0 : 2)); }
    M.tinte([1, 1, 1]); M.planos();
    const osx = cerca ? null : P.fase === 'parque' ? -.25 : .15; if (osx !== null) M.sombra(osx, 2.9, .015, .32, .5);
    if (P.fase !== 'sopla') M.sombra(P.x, P.y, .015, .42, .6);
    if (cerca) { const s = M.sprite('quieto'), b = P.soplo; plano(0, [MESA[0] - .12 + s.c, 3.5 - .12 * b, -.07 * b], [s.w, 0, 0], [0, 0, s.h], { t: 's_quieto' }); }
    for (let i = 0; i < P.velas; i++) { const v = VELAS[i], f = Math.floor(P.t * 12 + i * 3) % 4, h = .17 + [0, .02, .008, -.012][f]; plano(0, [v[0], v[1] - .02, v[2]], [.085 * (f % 2 ? 1 : -1), 0, 0], [0, 0, h], { t: 'llama' }); }
    M.luz(() => {
      for (let i = 0; i < P.velas; i++) { const v = VELAS[i]; plano(2, [v[0], v[1] - .03, v[2] - .24], [.62, 0, 0], [0, 0, .62], { color: [1, .62, .25, .34 + .05 * Math.sin(P.t * 9 + i)] }); }
      if (P.fase === 'escondes' || P.fase === 'tubo') { const r = 1.25; plano(2, [TUBO[0], TUBO[1], .62 - r], [2 * r, 0, 0], [0, 0, 2 * r], { color: [1, .6, .25, .32 + .16 * Math.sin(P.t * 4)] }); }
      for (const h of humo) if (h.t > 0) { const r = h.r * (1 + 2.2 * h.t / h.d); plano(2, [h.x, h.y, h.z - r], [2 * r, 0, 0], [0, 0, 2 * r], { color: [.9, .92, 1, .4 * (1 - h.t / h.d)] }); }
      for (const h of chispas) plano(2, [h.x, h.y, h.z - .04], [.09, 0, 0], [0, 0, .09], { color: [...h.c, 1.6] });
    });
    if (cerca) return;
    const anda = Math.hypot(P.v, P.vx) > .15, e = P.fase === 'tubo' ? .95 : 1;
    const pose = P.fase === 'tubo' ? ['gatas', 'gatas_1', 'gatas2', 'gatas_3'][paso8(P.andado, 3) % 4] : !anda ? 'espalda_m' : Math.abs(P.vx) > P.v + .2 ? 'anda' + Math.floor(P.andado / 1.42 * 8) % 8 : ['espalda', 'espalda_m', 'espalda2', 'espalda_m'][paso8(P.andado, 2.6) % 4], s = M.sprite(pose), giro = pose.startsWith('anda') && P.vx < 0 ? 1 : 0;
    plano(0, [P.x + (giro ? -s.c : s.c) * e, P.y, .012], [s.w * e, 0, 0], [0, 0, s.h * e], { t: 's_' + pose, giro });
  }
  function avanza(dt, mando) { // mando: pulsa (dedo puesto), lado (-1 a 1), toque (bola tocada)
    P.t += dt; P.tf += dt;
    if (dicho > 0 && (dicho -= dt) <= 0) M.dice(null);
    const anda = P.fase === 'mar' || P.fase === 'parque' || P.fase === 'escondes', puede = !P.cambiando && (P.fase === 'tunel' || anda), meta = puede && mando.pulsa ? (P.fase === 'tunel' ? 1.25 : 1.55) : 0;
    P.v += (meta - P.v) * (1 - Math.exp(-(meta ? 5 : 3.5) * dt));
    const lado = mando.anda || (mando.pulsa ? mando.lado : 0); P.vx = (P.vx || 0) + ((anda && !P.cambiando ? lado * (mando.anda ? 1.5 : 1.15) : 0) - (P.vx || 0)) * (1 - Math.exp(-6 * dt)); // de lado, con las flechas o con el dedo
    if (mando.pulsa || mando.anda) { M.ayuda(null); P.quieto = 0; } else P.quieto += dt;
    const antes = P.andado; P.andado += P.v * dt; P.hablo -= dt;
    if (['parque', 'sopla', 'escondes', 'tubo'].includes(P.fase)) return parque(dt, mando, antes);
    if (P.fase === 'tunel') {
      P.y += P.v * dt; P.x = curva(P.y)[0];
      if (Math.floor(antes / .34) !== Math.floor(P.andado / .34)) Musica.tela();
      if (!P.casi && P.y > 7 && !P.vuelta) { P.casi = true; di('d_casi', 'casi'); }
      const cy = P.y - 1.95, c = curva(cy), b = Math.sin(P.andado * 5) * .012;
      V.x = c[0]; V.y = cy; V.z = .76 + c[1] + b; V.hz = .47;
      if (P.y >= TUNEL && P.vuelta) { if (!P.saliendo) { P.saliendo = true; di('d_pss', 0); M.fin(); } P.y = TUNEL; return; }
      if (P.y >= TUNEL) { P.fase = 'cae'; P.tf = 0; M.cartela(null); M.destello(); }
      return;
    }
    if (P.fase === 'cae') { // aparece en el cielo y cae a las bolas
      const k = Math.max(0, P.tf - .35); P.x = 0; P.y = 1.9; P.z = Math.max(NIVEL, 4.2 - 4.9 * k * k * .9);
      Object.assign(V, { x: 0, y: -.5, z: 1.32, hz: .42 }); P.huecos = [];
      if (P.z === NIVEL && !P.dentro) { P.dentro = P.tf; salpica(0, 1.9, 46, 3.4); Musica.plof(); for (let i = 0; i < 26; i++) setTimeout(() => Musica.bola(.5), Math.random() ** 1.6 * 1300); }
      if (P.dentro) { P.z = NIVEL + .10 * Math.exp(-(P.tf - P.dentro) * 3) * Math.sin((P.tf - P.dentro) * 9); P.huecos = [[P.x, P.y, .30]]; }
      if (P.dentro && P.tf - P.dentro > 1.5) { P.fase = 'mar'; P.tf = 0; P.dentro = 0; P.v = 0; M.cartela('v_AVANZAR'); M.flechas(true); di('d_97', 1); P.cuenta = 1; }
    } else {
      // abrirse paso: recto, o hacia donde esté el dedo
      P.y = Math.min(P.encontrado ? PARQUE_Y - 6.4 : OSO_Y - 2.55, P.y + P.v * dt); P.x = Math.max(-LADO, Math.min(LADO, P.x + P.vx * dt)); P.z = NIVEL + .035 * Math.sin(P.andado * 5);
      P.andado = antes + Math.hypot(P.v, P.vx) * dt; if (P.fase === 'oso') P.x += (P.osox - .85 - P.x) * (1 - Math.exp(-2 * dt)); // se aparta y deja ver al oso
      P.huecos = [[P.x, P.y, .30]];
      if (Math.floor(antes / .085) !== Math.floor(P.andado / .085)) Musica.bola(.28 + Math.random() * .3); // las bolas, de cerca
      if (Math.floor(antes / .42) !== Math.floor(P.andado / .42)) { Musica.tela(.35); salpica(P.x + (Math.random() - .5) * .5, P.y + .25, 3, 1.1); }
      const falta = OSO_Y - P.y;
      if (P.fase === 'mar') {
        if (P.cuenta === 1 && falta < 15) { P.cuenta = 2; di('d_98', 2); }
        if (P.cuenta === 2 && falta < 7.5) { P.cuenta = 3; di('d_99', 3); }
        if (!P.encontrado && falta < 2.6) { P.fase = 'oso'; P.tf = 0; P.osox = P.x + .5; M.cartela(null); M.flechas(false); M.ayuda(null); di('d_100', 4); P.hablo = .8; salpica(P.osox - .45, OSO_Y - .5, 24, 3); salpica(P.osox + .45, OSO_Y - .5, 24, 3); for (let i = 0; i < 22; i++) setTimeout(() => Musica.bola(.5), Math.random() * 900); }
        if (P.encontrado && P.y > PARQUE_Y - 6.5 && !P.cambiando) { P.v = 0; Musica.plof(); cambia(llega); }
        if (P.quieto > 7 && !P.encontrado) { P.quieto = 0; di('d_pss', 0); P.hablo = 1.2; }
      }
      if (P.fase === 'oso') {
        if (P.tf > 1.15 && P.cuenta === 3) { P.cuenta = 4; di('d_te', 5); dicho = 2.6; P.hablo = 1.1; }
        if (P.tf > 3.9) { P.fase = 'mar'; P.encontrado = true; P.quieto = 0; M.cartela('v_AVANZAR'); M.flechas(true); di('d_parque'); Musica.blup(); }
      }
      if (mando.toque) { const s = M.rayo(mando.toque); if (s && s[1] < V.y + 12) { salpica(s[0], s[1], 7, 1.9); Musica.bola(.6); setTimeout(() => Musica.bola(.45), 70); setTimeout(() => Musica.bola(.35), 160); } }
      const k = 1 - Math.exp(-3 * dt); V.x += ((P.fase === 'oso' ? P.osox - .42 : P.x * .92) - V.x) * k; V.y += (P.y - 2.4 - V.y) * (1 - Math.exp(-6 * dt)); V.z = 1.32 + .018 * Math.sin(P.andado * 5); V.hz = .42;
      OSITOS.forEach((o, i) => { const si = o[1] - P.y < 4.2 && o[1] - P.y > -.6 && P.fase === 'mar'; if (si && !P.ositos[i]) { Musica.blup(); salpica(o[0], o[1] - .3, 8, 1.8); P.ositos[i] = .01; } P.ositos[i] = si ? Math.min(1, P.ositos[i] + dt * 3.2) : Math.max(0, P.ositos[i] - dt * 3); });
    }
    const sale = P.encontrado ? 0 : P.fase === 'oso' || P.fase === 'fin' ? 1 : P.hablo > 0 || dicho > 0 ? .8 : .62; P.oso += (sale - P.oso) * (1 - Math.exp(-7 * dt));
    for (const v of vuelan) { v.vz -= 9.8 * dt; v.x += v.vx * dt; v.y += v.vy * dt; v.z += v.vz * dt; }
    vuelan = vuelan.filter(v => v.z > -.12);
  }

  // ---------- dibujo
  const paso8 = (n, v) => Math.floor(n * v);
  function dibuja() {
    if (P.fase === 'tunel') {
      M.niebla([.05, .02, .07], 1.2, 7, .72); M.limpia(.05, .02, .07);
      M.curva(.42, .16); M.cuarto(0, 0, 0); malla('tubo'); M.niebla([0, 0, 0], 1, 1, 0); if (!P.vuelta) malla('fondo');
      M.planos(); const c = curva(P.y), d = Math.max(1, 16.4 - V.y), r = 1.15, f = curva(16.4);
      M.luz(() => plano(2, [f[0], 16.4, .62 + f[1] - r], [2 * r, 0, 0], [0, 0, 2 * r], { color: P.vuelta ? [1, .85, .6, 1.3] : [1, .62, .75, .55] }));
      const pose = ['gatas', 'gatas_1', 'gatas2', 'gatas_3'][paso8(P.andado, 3) % 4], s = M.sprite(pose), e = .80;
      M.sombra(P.x, P.y - .1, .035 + c[1], .5, .5);
      plano(0, [P.x + s.c * e + .03 * Math.sin(P.andado * 4.6), P.y, .02 + c[1]], [s.w * e, 0, 0], [0, 0, s.h * e], { t: 's_' + pose });
      return;
    }
    if (['parque', 'sopla', 'escondes', 'tubo'].includes(P.fase)) return dibujaParque();
    const osc = P.t * 12 | 0;
    M.limpia(.66, .36, .58); gl.useProgram(Pcielo.p); gl.uniform1f(Pcielo.u.hz, V.hz); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(M.vacio); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
    M.curva(0, 0); M.niebla([.66, .36, .58], 3, 1, 0); M.cuarto(V.x * .9 + .25 * Math.sin(P.t * .1), V.y, .9); malla('nubes');
    M.niebla([.66, .36, .58], 7, 9, .74); M.cuarto(Math.round(V.x / .923) * .923, Math.floor((V.y + 1) / 1.8) * 1.8, -.10); M.tinte([1.1, 1.1, 1.1]); malla('marlejos'); M.tinte([1, 1, 1]);
    M.niebla([.66, .36, .58], 10, 45, .5); M.cuarto(0, PARQUE_Y, -.05); malla('castillo'); // el parque, en el horizonte
    // los osos: el del fondo asoma, cuenta y al final sale entero
    M.niebla([.66, .36, .58], 6, 26, .3);
    const habla = P.hablo > 0 && osc % 3 < 2, saluda = [0, 1, 0, 2][(osc >> 1) % 4];
    const ox = P.osox ?? P.x * .8 + .5 + Math.max(0, OSO_Y - 2.6 - P.y) * .06; if (P.oso > .02) { M.cuarto(ox, OSO_Y, -1.25 + P.oso * 1.15 + .03 * Math.sin(P.t * 3)); malla(habla ? 'osom3' : 'osom' + (P.oso > .4 ? saluda : 0)); }
    OSITOS.forEach((o, i) => { const k = P.ositos[i]; if (k > 0) { M.tinte(o[2]); M.cuarto(o[0], o[1], -1.55 + .95 * k * (2 - k)); malla('osom' + saluda); } }); M.tinte([1, 1, 1]);
    dibujaBolas(); M.planos(); M.luz(() => plano(2, [0, PARQUE_Y - 2, -2], [16, 0, 0], [0, 0, 13], { color: [1, .7, .5, .3] }));
    M.luz(() => plano(2, [ox, OSO_Y - .4, .3 - 1.6], [3.2, 0, 0], [0, 0, 3.2], { color: [1, .75, .45, P.oso * .22] }));
    const pose = P.fase === 'cae' ? 'sorpresa' : P.fase === 'oso' || Math.hypot(P.v, P.vx) < .12 ? 'espalda_m' : ['espalda', 'espalda_m', 'espalda2', 'espalda_m'][paso8(P.andado, 3.2) % 4], s = M.sprite(pose);
    if (P.fase !== 'cae' || P.tf > .35) plano(0, [P.x + s.c, P.y, P.z], [s.w, 0, 0], [0, 0, s.h], { t: 's_' + pose });
  }
  return { P, fondo: 'mar', empieza, avanza, dibuja };
}
