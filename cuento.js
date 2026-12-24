// Lo que comparten las historias que se caminan: andar con la cruceta, chocar, la cámara, las frases y los cambios de escena.
// Cada historia da sus escenas. Una escena: x e y (hasta dónde se anda; sin ellas no se anda), en (dónde aparece), vel, muebles [x0, x1, y0, y1],
// camara { atras, z, hz, sigue, min } o fija [x, y, z, horizonte], pasa(dt, mando) y dibuja().
function Cuento(M, { primera, fondo, escenas, empieza }) {
  const { gl, V, plano } = M, P = { fase: 'fuera' };
  let dicho = 0;
  const C = {
    P,
    di: (pieza, voz, t = 2.2) => { M.dice(pieza); dicho = t; if (voz) Musica.voz(voz); },
    una: (k, pieza, voz, t) => { if (P.dichos[k]) return false; P.dichos[k] = P.t; C.di(pieza, voz, t); return true; },
    accion: n => { if (P.accion !== n) { P.accion = n; M.cartela(n); } },
    async va(fase) { // telón y a otra escena
      if (P.cambiando) return; P.cambiando = true; C.accion(null); await M.telon(true); pon(fase); await M.telon(false); P.cambiando = false; P.tf = 0;
    },
    fin: () => { if (!P.saliendo) { P.saliendo = true; C.accion(null); M.fin(); } },
    cerca: (x, y, r) => Math.hypot(P.x - x, P.y - y) < r,
    // dibujo
    sprite: (n, x, y, z, e = 1, c = [1, 1, 1], giro = 0) => { const s = M.sprite(n); plano(0, [x + (giro ? -s.c : s.c) * e, y, z + (s.b || 0) * e], [s.w * e, 0, 0], [0, 0, s.h * e], { t: 's_' + n, giro, color: [...c, 1] }); },
    el: (c, pose) => { const [n, g] = pose ? [pose, 0] : M.camina(P); M.sombra(P.x, P.y, (P.z || 0) + .015, .42, .6); C.sprite(n, P.x, P.y, (P.z || 0) + .012, 1, c, g); },
    brillo: (x, y, z, r, c, k) => plano(2, [x, y, z - r], [2 * r, 0, 0], [0, 0, 2 * r], { color: [...c, k] }),
    pega: (t, x, y, z, w, h, giro = 0) => plano(0, [x, y, z - h / 2], [w, 0, 0], [0, 0, h], { t, giro }),
    escena: (niebla, cerca, lejos, k, tinte = [1, 1, 1]) => { M.limpia(...niebla); M.curva(0, 0); M.niebla(niebla, cerca, lejos, k); M.tinte(tinte); M.cuarto(0, 0, 0); }
  };
  function encuadra(k) {
    const c = escenas[P.fase].camara || {}; if (c.propia) return; // la mueve la historia
    if (c.fija) { [V.x, V.y, V.z, V.hz] = c.fija; return; }
    V.x += (P.x * (c.sigue ?? .72) - V.x) * k; V.y += (Math.max(c.min ?? -9, P.y - (c.atras ?? 3.1)) - V.y) * k; V.z = (c.z ?? 1.68) + (P.z || 0); V.hz = c.hz ?? .41;
  }
  function pon(fase) {
    const [x, y] = escenas[fase].en || [0, 0]; Object.assign(V, { v: [0, 1], k: 1 }); Object.assign(P, { fase, x, y, z: 0, v: 0, vx: 0, tf: 0, andado: 0 }); encuadra(1); escenas[fase].llega?.();
  }
  const andando = () => !!(escenas[P.fase]?.x || escenas[P.fase]?.mando) && !P.cambiando && !P.saliendo && !P.quieto;
  return {
    P, C, fondo, andando,
    empieza() { dicho = 0; Object.assign(P, { t: 0, dichos: {}, accion: null, cambiando: false, saliendo: false, quieto: false }); empieza?.(); pon(primera); M.cartela(null); },
    avanza(dt, mando) {
      P.t += dt; P.tf += dt; if (dicho > 0 && (dicho -= dt) <= 0) M.dice(null);
      const e = escenas[P.fase], si = andando(), vel = e.vel || 1.75, meta = !si ? 0 : mando.atras ? -Math.min(vel, 1.5) : mando.pulsa ? vel : 0;
      if (mando.pulsa || mando.anda || mando.atras) M.ayuda(null);
      P.v += (meta - P.v) * (1 - Math.exp(-(meta ? 5 : 8) * dt)); P.vx += ((si ? mando.anda * 1.6 : 0) - P.vx) * (1 - Math.exp(-7 * dt));
      if (e.x) {
        const x0 = P.x, y0 = P.y, antes = P.andado; P.x = Math.max(e.x[0], Math.min(e.x[1], P.x + P.vx * dt)); P.y = Math.max(e.y[0], Math.min(e.y[1], P.y + P.v * dt));
        for (const [a, b, c, d] of e.muebles || []) if (P.x > a && P.x < b && P.y > c && P.y < d) { // sale por el lado más corto
          const s = [P.x - a, b - P.x, P.y - c, d - P.y], i = s.indexOf(Math.min(...s)); if (i < 2) P.x = [a, b][i]; else P.y = [c, d][i - 2];
        }
        P.andado += Math.hypot(P.x - x0, P.y - y0); if (Math.floor(antes / .66) !== Math.floor(P.andado / .66)) Musica.paso();
        if (Math.abs(P.y - y0) < .2 * Math.abs(P.v) * dt) P.v *= .5; // empujando un mueble no se mueven las piernas
      }
      if (!P.cambiando) e.pasa?.(dt, mando); encuadra(1 - Math.exp(-4 * dt));
    },
    dibuja() { escenas[P.fase].dibuja(); }
  };
}
