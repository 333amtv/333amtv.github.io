// «Viaje en silla» para jugar: una silla sobre raíles, como en la feria, que rodea tres recuerdos alegres.
// La vía viene en datos_viaje.js: cada 20 cm, x, y, rumbo, hacia dónde mira la cámara y cuánto se aparta.
function Viaje(M) {
  const { V, malla, plano } = M, RAD = Math.PI / 180, DX = 1.28;
  const GIRO = ['s_frente', 'gir_m120', 's_lado1', 'gir_m60', 's_giro_b', 'gir_m19', 's_espalda'], GATAS = ['f_sale', 'f_sale_3', 'f_sale_0', 'f_sale_1'];
  const suave = (t, a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  let C, P, D;
  const via = s => { const q = Math.max(0, Math.min(D.via.length - 1.001, s / .2)), i = Math.floor(q), k = q - i, a = D.via[i], b = D.via[i + 1]; return a.map((v, j) => v + (b[j] - v) * k); };
  const sitio = (i, x, y) => { const a = D.phi[i] * RAD, c = Math.cos(a), s = Math.sin(a), [ox, oy] = D.ori[i]; return [x * c - y * s + ox, x * s + y * c + oy]; };
  // un personaje de cara a la cámara. f lo acerca sin que cambie su tamaño en pantalla: así el suelo no se come los pies
  const pega = (n, x, y, z, c = [1, 1, 1], giro = 0, f = .9) => {
    const s = M.sprite(n), [a, b] = V.v, q = (giro ? -s.c : s.c), o = [x + q * b, y - q * a, z + (s.b || 0)], ojo = [V.x, V.y, V.z];
    plano(0, o.map((v, i) => ojo[i] + (v - ojo[i]) * f), [s.w * b * f, -s.w * a * f, 0], [0, 0, s.h * f], { t: 's_' + n, giro, color: [...c, 1] });
  };
  const brillo = (x, y, z, r, c, k) => { const [a, b] = V.v; plano(2, [x, y, z - r], [2 * r * b, -2 * r * a, 0], [0, 0, 2 * r], { color: [...c, k] }); };
  // los tres de la playa son un relieve sobre la ladera, pintado con la foto del lado por el que pasa la silla
  const tumbados = () => { const a = (D.phi[2] - 26) * RAD, c = Math.cos(a), s = Math.sin(a), [mx, my] = sitio(2, .24, .62), dx = V.x - mx, dy = V.y - my, x = dx * c + dy * s, y = -dx * s + dy * c + .43; return Math.max(0, Math.min(4, Math.round((50 - Math.atan2(x, -y) / RAD) / 30))); };
  const cuadro = v => Math.floor(P.t * v);
  function camara() {
    const [x, y, ru, mi, la] = via(P.s), { ka: A, kb: B } = D, v = [Math.cos(mi * RAD), Math.sin(mi * RAD)], q = P.arranca ? suave(P.t - P.arranca, .7, 1.9) : 0;
    let fuera = 0; for (let i = 0; i < 3; i++) fuera = Math.max(fuera, Math.min(1, Math.max(0, Math.min(P.s - A[i], B[i] - P.s) / 2.2))); fuera *= fuera * (3 - 2 * fuera);
    const playa = suave(P.s, A[2] + 2.3, A[2] + 4.2) * (1 - suave(P.s, B[2] - 2.4, B[2] - .4)), u = P.arranca ? suave(P.t - P.arranca, 0, .9) : 0;
    const d = u < 1 ? 2.95 - .95 * u : 2 + .42 * q + .4 * playa, z = u < 1 ? 1.2 + .76 * u : 1.96 - .06 * q + .06 * playa, lado = la + .25 * (1 - u);
    Object.assign(V, { v, x: x - v[0] * d + v[1] * lado, y: y - v[1] * d - v[0] * lado, z: z + .006 * Math.sin(P.s * 5), hz: (u < 1 ? 250 - 45 * u : 205 + 27 * q - 26 * fuera - 8 * playa) / 640, k: (400 + 25 * q + 45 * fuera + 50 * playa) / 400 });
    return [x, y, ru, mi, u];
  }
  function ambiente(s) { let a = D.amb[0]; for (let i = 0; i < 3; i++) { const k = suave(s, D.kb[i] - .2, D.kb[i] + 2.6); a = a.map((v, j) => v + (D.amb[i + 1][j] - v) * k); } return a; }
  const h = Cuento(M, {
    primera: 'via', fondo: 'tren', empieza: () => { D = TROZOS.viaje; V.px = 2 / 3; Object.assign(P, { s: D.ka[0] - 5.6, vs: 0, arranca: 0, zona: -1, hola: 0, suelta: 0, queda: 0, an: -58, corre: 0, lejos: 0, luz: 0 }); },
    escenas: {
      via: {
        mando: true, camara: { propia: true }, llega: () => { camara(); },
        pasa(dt, mando) {
          const { ka: A, kb: B } = D, t = P.t; if (P.tf > .7) C.una('recuerda', 'd_v_recuerda', 'v_recuerda', 1.8);
          if (!P.arranca) { C.accion(P.tf > 1.2 ? 'v_ARRANCAR' : null); if (P.tf > 1.2 && (mando.verbo || mando.pulsa)) { P.arranca = t; C.accion(null); Musica.voz('gira', .5); } camara(); return; }
          // la silla va sola; con las flechas corre más o da marcha atrás
          const z = [0, 1, 2].findIndex(i => P.s > A[i] - .6 && P.s < B[i] + .2), quieta = P.queda && t - P.queda < 7 && !mando.pulsa && !mando.atras;
          const meta = t - P.arranca < 1.1 ? 0 : mando.pulsa ? (z < 0 ? 2.4 : 1.7) : mando.atras ? -1.2 : quieta ? 0 : z < 0 ? 1.15 : .5, antes = P.s;
          P.vs += (meta - P.vs) * (1 - Math.exp(-2.4 * dt)); P.s = Math.max(A[0] - 5.6, Math.min(B[2] + 4.5, P.s + P.vs * dt));
          if (Math.floor(antes / 1.6) !== Math.floor(P.s / 1.6)) { Musica.voz('junta', z < 0 ? .3 : .14); setTimeout(() => Musica.voz('junta', z < 0 ? .2 : .1), 130); }
          if (z !== P.zona) { P.zona = z; Musica.ambiente(z < 0 ? 'tren' : ['hospi', 'parque', 'playa'][z], z === 2 ? .6 : .5); }
          const d = z < 0 ? 0 : P.s - A[z]; let boton = null;
          if (z === 0) {
            if (!P.hola && d > 1.6) { boton = 'v_HOLA'; if (mando.verbo || d > 6.6) { P.hola = t; C.di('d_v_hola', 'v_a_hola', 2.6); Musica.campanas(.05); } }
          } else if (z === 1) {
            if (d > 1.7) C.una('sueltes', 'd_v_sueltes', 'v_a_sueltes', 2.2);
            if (!P.suelta && P.dichos.sueltes && t - P.dichos.sueltes > 1.6) { boton = 'v_SOLTAR'; if (mando.verbo || t - P.dichos.sueltes > 9 || d > 6.8) { P.suelta = t; C.di('d_v_solo', 'v_a_solo', 2.8); Musica.campanas(.08); } }
          } else if (z === 2 && !P.queda && d > 2.6) { boton = 'v_QUEDARSE'; if (mando.verbo || d > 7) { P.queda = d > 7 ? t - 7 : t; C.di('d_v_ratito', 'v_a_ratito', 3); } }
          C.accion(boton);
          if (z === 1) { P.corre += dt; P.an = P.suelta ? P.an - dt * (28 + 22 * suave(t - P.suelta, 0, 2)) : -58 - 22 * (1 - Math.exp(-P.corre / 4)); P.lejos = P.suelta ? suave(t - P.suelta, 0, .6) : 0; }
          camara(); if (P.s >= B[2] + 4.4) C.va('casa');
        },
        dibuja() {
          const [x, y, ru, mi, u] = camara(), a = ambiente(P.s), { ka: A, kb: B } = D, j = [0, 1, 2].filter(i => P.s > B[i] + 3.2).length, k = cuadro(8), act = [j, j + 1, j + 2].filter(q => q < 4), hay = i => act.includes(i);
          M.limpia(...a.slice(10, 13)); M.curva(0, 0); M.niebla(a.slice(3, 6), 9, 16, .45);
          for (const e of act) {
            const o = D.ori[e]; M.tinte([1, 1, 1]); M.cuarto(...o, 0); malla('v_e' + e); malla('v_r' + e); if (e === 2) { malla('v_duna'); malla('v_tres' + tumbados()); }
            if (e < 3) for (let f = 0; f < 3; f++) { const n = (f + (k >> 1)) % 3 ? .84 : 1; M.tinte([n, n, n]); malla(`v_b${e}${f}`); }
          }
          M.tinte([1, 1, 1]); M.planos(); const b = .006 * Math.sin(k * .45), va = (i, x0, y0, ...r) => pega(r[0], ...sitio(i, x0, y0), ...r.slice(1));
          if (hay(0)) { const g = Math.max(0, Math.min(5, Math.round((90 + D.phi[0] - mi) / 20) + 2)); va(0, -.16, 1.22, `g_cama${g}${k % 28 >= 14 ? '_b' : ''}`, -.25 + b, [1, 1, 1], 0, 1); va(0, .74, 1.1, k % 22 >= 6 && k % 22 < 17 ? 'f_camam_b' : 'f_camam', .02); }
          if (hay(1)) { // da la vuelta al sendero; cuando lo sueltas, ya va solo
            const r = P.an * RAD, bx = .25 + 1.45 * Math.cos(r), by = 1.3 + .95 * Math.sin(r), iz = Math.sin(r) < 0, fa = Math.max(P.an, -78) * RAD, fx = .25 + 1.45 * Math.cos(fa) + .88 - .22 * P.lejos, fy = 1.3 + .95 * Math.sin(fa) + .1 + .55 * P.lejos;
            M.sombra(...sitio(1, bx, by), .02, .42, .3); M.sombra(...sitio(1, fx, fy), .02, .32, .3); const contento = P.suelta && P.t - P.suelta < 3;
            va(1, bx, by, `nn_${contento ? 'bicy' : 'bici'}_${k % 4}`, -.085 + .006 * (k % 2), [1, 1, 1], iz ? 0 : 1); va(1, fx, fy, P.suelta ? (k % 4 < 2 ? 'f_suelta' : 'f_suelta_b') : 'f_corre_' + k % 4, -.02 + .02 * (k % 2) * !P.suelta); va(1, -.35, 3.16, 'gato', .42);
          }
          // él, en la silla: el dibujo cambia con el ángulo desde el que se le mira
          const c = a.slice(7, 10).map(v => Math.min(1, v * .98)); M.sombra(x, y, .1, .42, .4);
          if (u < 1) { const g = P.arranca ? Math.min(6, 1 + Math.floor((P.t - P.arranca) * 7)) : 0; pega(!g && k % 26 < 1 ? 's_frente_p' : GIRO[g], x, y, -.2 - .07 * u, c, 0, .8); }
          else { const rel = Math.max(0, Math.min(105, ((ru - mi + 180) % 360 + 360) % 360 - 180)); pega('s_v' + String(Math.round(rel / 7.5)).padStart(2, '0'), x, y, -.27 + .005 * Math.sin(k * 2.3), c, 0, .8); }
          const t = P.t - P.hola, [hx, hy] = sitio(0, .1, 1.2), [vx, vy] = V.v; // papelitos de colores para el recién llegado
          M.textura(''); if (P.hola && t < 4) for (let i = 0; i < 28; i++) { const q = t - i * .03, w = .05 * Math.abs(Math.cos(q * 5 + i)) + .015, l = Math.sin(i * 2.4) * (.5 + .4 * q); if (q > 0) plano(0, [hx + l * vy, hy - l * vx, 1.7 + (1.5 + i % 4 * .2) * q - .75 * q * q], [w * vy, -w * vx, 0], [0, 0, .06], { t: '', color: [...[[1, .4, .55], [1, .8, .3], [.4, .75, 1], [.55, .85, .5]][i % 4], 1] }); }
        }
      },
      casa: { // sale por debajo del escritorio, y alguien le espera
        camara: { fija: [DX - .42, .45, 1.12, .445] }, llega: () => Musica.ambiente('parque', .25),
        pasa(dt, mando) { if (P.tf > 1.2) C.una('otra', 'd_v_otra', 'v_a_otra', 2.6); const si = P.tf > 2; C.accion(si ? 'v_OTRA_VUELTA' : null); if (si && mando.verbo) { Musica.campanas(.06); C.va('dos'); } },
        dibuja() {
          M.limpia(.96, .88, .78); M.curva(0, 0); M.niebla([.96, .88, .78], 12, 20, .2); M.tinte([1, 1, 1]); M.cuarto(0, 0, 0); malla('v_alcoba'); M.planos();
          const k = cuadro(8), w = Math.min(P.tf, 1.4), y = 4.9 - 1.6 * w / 1.4; M.sombra(.05, 3.25, .02, .26, .35); if (y < 3.9) M.sombra(DX, y - .1, .02, .5, .35);
          pega(k % 4 < 2 ? 'nn_hola' : 'nn_hola_b', .05, 3.28, -.03, [1, 1, .98]); pega(P.tf < 1.4 ? GATAS[k % 4] : 'f_sale', DX + .05, y, -.1, [1, .98, .95], 0, y > 4 ? .99 : .9); M.luz(() => brillo(-.35, 4.9, 1.72, 1.1, [1, .92, .72], .25));
        }
      },
      dos: { // otra vuelta, esta vez los dos, hacia la luz
        mando: true, camara: { propia: true }, llega: () => { P.luz = 0; Musica.ambiente('tren', .45); Object.assign(V, { x: 0, y: 0, z: 1.96, hz: .336 }); },
        pasa(dt, mando) {
          const a = P.luz; P.luz = Math.min(8.6, P.luz + dt * (mando.pulsa ? 1.9 : mando.atras ? .3 : 1.05)); V.x = 0; V.y = P.luz; if (Math.floor(a / 1.6) !== Math.floor(P.luz / 1.6)) Musica.voz('junta', .3); if (P.luz > 4) C.una('campana', null, null, 0) && Musica.campanas(.07); if (P.luz >= 8.5) C.fin();
        },
        dibuja() {
          M.limpia(1, .95, .82); M.curva(0, 0); M.niebla([1, .95, .86], 7, 9, .7); M.tinte([1, 1, 1]); M.cuarto(0, 0, 0); malla('v_dos'); const k = cuadro(8), y = P.luz + 2.55; M.cuarto(-.62 + .015 * Math.sin(P.t * 2), y + .1, .02 * Math.sin(P.t * 1.6)); malla('v_globo'); M.planos();
          for (const x of [-.48, .48]) M.sombra(x, y, .1, .36, .4); pega('nn_silla', -.48, y, -.19 + .004 * (k % 2), [1, 1, .98], 0, .84); pega('s_espalda', .48, y, -.27 + .004 * ((k + 1) % 2), [1, .98, .95], 0, .84);
          M.luz(() => { brillo(0, 13, 1.3, 2.2, [1, .93, .75], .6); brillo(0, P.luz + 1, 1.9, 4, [1, .95, .8], 1.6 * suave(P.luz, 5.5, 8.6)); });
        }
      }
    }
  });
  ({ C, P } = h); return h;
}
