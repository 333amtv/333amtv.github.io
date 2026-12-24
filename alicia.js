// «Sigue al conejo» y «La hora del té» para jugar, en un solo viaje: el conejo se lleva el reloj de las 3:33 y hay que seguirlo.
function Alicia(M) {
  const { V, malla, plano } = M, CIELO = [.62, .26, .46], NOCHE = [.05, .03, .16];
  let C, P;
  const osc = v => Math.floor(P.t * v);
  // el conejo: a corre alternando dos dibujos; e es el tamaño
  const conejo = (n, x, y, z = 0, e = 1, c = [1, .95, .97]) => { if (z < .3) M.sombra(x, y, z + .015, .34 * e, .5); C.sprite(n, x, y, z - (M.sprite(n).b || 0) * e, e, c); };
  const corre = (x, y, e = 1) => conejo(osc(9) % 2 ? 'k_huye' : 'k_huye_b', x, y, .12 * e * Math.abs(Math.sin(P.t * 9)), e);
  const alLado = (d, e) => corre(P.cx, P.y + d, e); // va delante, por el lado que deja libre
  const mira = () => osc(12) % 40 < 2 ? 'k_mira_p' : 'k_mira';
  const saluda = () => osc(5) % 2 ? 'k_ven' : 'k_ven_b';
  // el prado de noche: primero el cielo, que va con la cámara, y encima la hierba
  const prado = (k = .55, n = 1, baja = 0) => {
    M.limpia(0, 0, 0); M.curva(0, 0); M.tinte([n, n, n]); M.niebla(CIELO, 1, 1, 0); M.cuarto(V.x, V.y, V.z - 1.2); M.luz(() => malla('a_cielo'));
    M.niebla(CIELO.map(q => q * n), 9, 22, k); M.cuarto(0, 0, -baja); malla('a_cesped'); M.cuarto(0, 0, 0);
  };
  const pon = (n, x = 0, y = 0, z = 0) => { M.cuarto(x, y, z); malla(n); };
  const luna = (x, z, w, d = 13) => { const y = V.y + d; M.luz(() => C.brillo(x + V.x, y, z, w * .8, [1, .75, .9], .22)); plano(0, [x + V.x, y, z - w * .31 + .06 * Math.sin(P.t)], [w, 0, 0], [0, 0, w * .62], { t: 'a_sonrisa' }); };
  const vapor = (x, y, z, w) => plano(0, [x + .05 * Math.sin(P.t * 1.4 + x), y, z], [w, 0, 0], [0, 0, w * 1.5 + .06 * Math.sin(P.t * 2 + y)], { t: 'a_vapor' });
  // tazas gigantes por las que se pasea: [dibujo, x, y]
  const TAZAS = [[0, -2.7, 4.6], [3, 2.7, 6.6], [1, -2.7, 9.6], [2, 2.7, 12.2], [0, -2.8, 15.2]], TETERA = [0, 20.4];
  // sillas que bailan: [dibujo, x, y]
  const SILLAS = [[0, -4.4, 3], [1, 4.4, 3.6], [2, -4.4, 6], [3, 4.4, 6.8], [0, -4.4, 9], [1, 4.4, 10], [2, -4.4, 12], [3, 4.4, 13]];
  const SETAS = [3.4, 5, 7.2, 8.8, 11, 11.4, 14, 14.4, 17, 18.6, 21, 22.6];
  const carta = (s, y, a, k) => plano(0, [s * 1.75, y, .02], [0, 1.45, 0], [-s * Math.sin(a) * 2.6, 0, Math.cos(a) * 2.6], { t: 'a_ca' + k });
  const h = Cuento(M, {
    primera: 'cuarto', fondo: 'prado', empieza: () => Object.assign(P, { te: 0, luces: 0, dormido: 0, caidas: 0, da: 0, cx: .8, bebe: 0, salta: 0, plof: 0 }),
    escenas: {
      cuarto: { // «Llego tarde. ¿Vienes?», y se mete debajo de la cama con el reloj
        en: [-.6, 1.5], x: [-1.3, 1.2], y: [1.4, 2.55], camara: { atras: 2.1, min: -.6, z: 1.5, hz: .43 },
        pasa(dt, mando) {
          if (P.tf > .7) C.una('tarde', 'd_a_tarde', 'a_tarde', 1.7); if (P.tf > 2.6) C.una('vienes', 'd_a_vienes', 'a_vienes', 1.6); if (P.tf > 4.6 && C.una('reloj', 'd_a_reloj', 'a_ehreloj', 2)) Musica.tela(.5);
          const si = P.tf > 5.2 && P.y > 1.9; C.accion(si ? 'v_GATEAR' : null); if (si && mando.verbo) { Musica.tela(.5); C.va('pozo'); }
        },
        dibuja() {
          C.escena([.1, .06, .1], 8, 20, 0); malla('a_cuarto'); M.planos(); const t = P.tf;
          if (t < 2.4) conejo(mira(), .42, 2.45); else if (t < 4.3) conejo(saluda(), .42, 2.45); else if (t < 6.4) { const k = Math.min(1, (t - 4.3) / 1.6); conejo('k_cola', .42 + .02 * Math.sin(P.t * 30), 2.6 + .75 * k, .03, 1 - .25 * k); }
          C.el([1, .94, .9]); if (t > 5) M.luz(() => C.brillo(.42, 3.2, .42, .6, [1, .4, .6], .35 + .2 * Math.sin(P.t * 4)));
        }
      },
      pozo: { // se cae despacio; con las flechas se flota de lado a lado
        en: [0, 2.2], llega: () => Musica.ambiente('viento'),
        pasa(dt, mando) {
          P.y = Math.min(25.4, P.y + dt * (mando.pulsa ? 3.1 : mando.atras ? 1.2 : 2.1)); P.x = Math.max(-.42, Math.min(.42, P.x + mando.anda * .8 * dt));
          if (P.tf > .7) C.una('suelo', 'd_a_suelo', 'a_suelo', 2); if (P.y > 11) C.una('mejor', 'd_a_mejor', 'a_mejor', 2.3); if (P.y > 25) C.va('puertas');
          V.x = P.x * .4; V.y = P.y - 2.1; V.z = 1.2; V.hz = .47;
        },
        dibuja() {
          C.escena([1, .72, .62], 6, 14, .6); malla('a_pozo'); M.planos(); const g = .05 * Math.sin(P.t * 2.1);
          if (P.y > 8) { const y = P.y + .5 + 5 * Math.max(0, 1 - (P.y - 8) / 3); C.sprite('k_flota', P.x * .3 + .34 * Math.sin(P.t * .9), y, 1.28 + g, .5); }
          C.sprite('a_cae', P.x, P.y, .52 - g, .42);
        }
      },
      puertas: { // un pasillo de puertas pequeñas y una botella que pone 3:33
        en: [-.2, .3], x: [-.95, .95], y: [.2, 5], muebles: [[.2, 1.05, 2.95, 3.85]], llega: () => Musica.ambiente('prado'), camara: { min: -1.6, atras: 2.5, z: 1.5, hz: .43 },
        pasa(dt, mando) {
          if (P.bebe) { if (P.t - P.bebe > 1.5) C.va('gigante'); return; }
          if (P.y > 4.6) C.una('quepo', 'd_a_quepo', 'a_quepo', 2.2); else if (P.y > 1.6 && P.tf > 1) C.una('quepo', 'd_a_quepo', 'a_quepo', 2.2);
          const si = C.cerca(.62, 3.4, 1.15); C.accion(si ? 'v_BEBER' : null); if (si && mando.verbo) { P.bebe = P.t; P.quieto = true; P.v = P.vx = 0; C.accion(null); Musica.voz('chorro'); Musica.campanas(.05); }
        },
        dibuja() {
          C.escena([1, .74, .6], 5, 14, .3); malla('a_puertas'); M.planos(); const k = P.bebe ? Math.max(.12, 1 - (P.t - P.bebe) * .75) : 1;
          if (P.y < 4) C.sprite(mira(), 0, 6.2, 0, .32); M.luz(() => C.brillo(.62, 3.3, .85, .55, [.4, 1, .9], .3 + .15 * Math.sin(P.t * 3)));
          const [n, g] = M.camina(P); M.sombra(P.x, P.y, .015, .42 * k, .6); C.sprite(n, P.x, P.y, .012, k * (P.bebe ? 1 + .06 * Math.sin(P.t * 24) : 1), [1, 1, 1], g);
        }
      },
      gigante: { // ahora todo es enorme, y por la puerta sí cabe
        en: [.2, 1.4], x: [-2.2, 1.1], y: [1, 7.3], vel: 2, camara: { min: -1.4, atras: 2.8, z: 1.5, hz: .43 }, llega: () => { P.quieto = false; },
        pasa() { if (P.tf > .6) C.una('uy', 'd_a_uy', 'a_uy', 1.8); if (P.y > 7 && Math.abs(P.x) < 1.15) C.va('tazas'); },
        dibuja() { C.escena([1, .8, .6], 9, 22, .15); malla('a_gigante'); M.planos(); M.luz(() => C.brillo(0, 7.7, 2.2, 2.6, [.8, 1, .7], .3)); if (P.y < 5.2) conejo(saluda(), .1, 7.2, 0, .9); C.el(); }
      },
      tazas: { // un prado de tazas gigantes; el conejo va saltando delante
        en: [0, .6], x: [-1.7, 1.7], y: [.4, 18.3], vel: 2.3, camara: { min: -2.4, z: 1.6, hz: .46 }, llega: () => { P.quieto = false; },
        pasa(dt, mando) {
          P.cx += ((P.x > .1 ? -.8 : .8) - P.cx) * (1 - Math.exp(-2.5 * dt)); if (P.tf > .8) C.una('corre2', 'd_a_corre2', 'a_corre2', 2); if (P.y > 8 && C.una('alli', 'd_a_alli', 'a_alli', 3.4)) setTimeout(() => P.fase === 'tazas' && Musica.voz('a_ono'), 1700);
          if (P.y > 14.5) C.una('otra', 'd_a_otra', 'a_otravez', 2.8);
          if (!P.plof && P.y > 16 && P.t - P.dichos.otra > 2.9) { P.plof = P.t; Musica.plof(); C.di('d_a_plof', 0, 1.6); }
          const si = P.plof && P.t - P.plof > .9 && P.y > 17; C.accion(si && !P.salta ? 'v_SALTAR' : null);
          if (si && mando.verbo && !P.salta) { P.salta = P.t; P.quieto = true; P.v = P.vx = 0; Musica.blup(); }
          if (P.salta) { const k = Math.min(1, (P.t - P.salta) / 1.1); P.y += (TETERA[1] - P.y) * Math.min(1, dt * 3); P.x += (0 - P.x) * Math.min(1, dt * 5); P.z = 3.3 * Math.sin(k * 2.2) / .81 * .8; if (k >= 1 && !P.cambiando) { Musica.plof(); C.va('mesa'); } }
        },
        dibuja() {
          prado(); for (const [i, x, y] of TAZAS) if (y > V.y - 2) pon('a_taza' + i, x, y); pon('a_tetera', ...TETERA);
          M.planos(); luna(P.y < 13 ? 1.4 : -2.4, 6.2, P.y > 7 && P.y < 12 ? 5 : 3.2); for (const [i, x, y] of TAZAS) if (y > V.y + 1) vapor(x, y, 2.1, 1.1);
          if (P.y > 14 || P.dichos.otra) { if (!P.plof) conejo(osc(8) % 2 ? 'k_prisa' : 'k_prisa_b', 0, TETERA[1] - .1, 2.36, .8); else { const t = P.t - P.plof; if (t < .5) C.sprite('k_salta', 0, TETERA[1] - .1, 2.5 + 2 * t - 7 * t * t, .8); if (t < 1.2) M.luz(() => { for (let i = 0; i < 12; i++) C.brillo((i - 5.5) * .24 * t * 2, TETERA[1] - .3, 2.8 + (2.4 + i % 3) * t - 4 * t * t, .09, [1, .6, .25], 1); }); } }
          else alLado(3.2, 1.1);
          if (P.salta) { const t = P.t - P.salta; C.sprite(t < .9 ? 'espalda2' : 'espalda_m', P.x, t > .75 ? TETERA[1] + .3 : Math.min(P.y, TETERA[1] - 1.6), P.z, 1 - .3 * Math.min(1, t)); } else C.el([1, .95, .97]);
        }
      },
      mesa: { // sale por el otro lado del té, encima de la mesa de la merienda
        en: [0, .8], x: [-1.7, 1.7], y: [.6, 12.4], camara: { min: -2, z: 1.65, hz: .46 }, muebles: [[-2.9, -1.0, 3.7, 5.5], [.95, 2.9, 5.6, 7.6], [-2.9, -.9, 8.6, 10.4], [.85, 2.7, 10.3, 12.4]], llega: () => { P.quieto = false; P.salta = 0; P.z = 0; },
        pasa(dt, mando) {
          if (P.tf > .8) C.una('alguien', 'd_a_alguien', 'a_alguien', 2); if (P.y > 4.2) C.una('bailan', 'd_a_bailan', 'a_bailan', 2.4); if (P.y > 9.4) C.una('siempre', 'd_a_siempre', 'a_siempre', 3);
          const si = P.y > 11 && P.t - P.dichos.siempre > 2 && !P.cambiando; C.accion(si ? 'v_MÁS_TÉ' : null);
          if (si && mando.verbo) { P.te++; Musica.voz('chorro'); if (P.te > 2) { Musica.campanas(.06); C.va('setas'); } }
        },
        dibuja() {
          prado(.5, 1, 1.15); const b = P.dichos.bailan ? 1 : 0, u = 1 + P.te * .6; pon('a_mesa', 0, 0, 0);
          SILLAS.forEach(([i, x, y], j) => { const t = Math.floor(P.t * 12) / 12 * 3.2 + j * 1.7; pon('a_silla' + i, x + b * .25 * Math.sin(t * .5), y, -1.1 + b * u * .75 * Math.abs(Math.sin(t))); });
          if (b) for (let j = 0; j < 3; j++) { const t = P.t * .7 + j * 2.1; pon('a_silla' + (j + 1), 2.4 * Math.sin(t), P.y + 5.5 + j * 1.4, 2.7 + .5 * Math.sin(t * 2.3)); }
          M.planos(); luna(2.2, 6.6, 3); vapor(-1.9, 4.6, 1, .8); vapor(1.9, 6.6, 1.1, .9); vapor(-1.8, 9.5, 1.1, .9); C.el([1, .95, .97]);
          if (P.te) M.luz(() => { for (let i = 0; i < P.te * 6; i++) { const q = (P.t * .5 + i * .17) % 1; C.brillo(.95 + .5 * Math.sin(i * 2.4), 12.8, .8 + q * 1.8, .08, [1, .65, .3], 1 - q); } });
        }
      },
      setas: { // lámparas que han crecido como setas y se encienden al pasar
        en: [0, .4], x: [-.95, .95], y: [.2, 23], vel: 2.4, camara: { min: -2.4, z: 1.5, hz: .46 },
        pasa(dt) {
          P.cx += ((P.x > .1 ? -.8 : .8) - P.cx) * (1 - Math.exp(-2.5 * dt)); if (P.tf > .7) C.una('rapido', 'd_a_rapido', 'a_rapido', 1.8); if (P.y > 6) C.una('encienden', 'd_a_encienden', 'a_encienden', 2.6);
          const n = SETAS.filter(y => P.y > y - 4.2).length; if (n > P.luces) { P.luces = n; Musica.voz('clic'); } if (P.y > 22.6) C.va('cartas');
        },
        dibuja() {
          const n = .55 + .45 * P.luces / 12; prado(.45, n); M.tinte([1, 1, 1]); SETAS.forEach((y, i) => { if (y > V.y - 1) malla(`a_seta${i}_${+(P.y > y - 4.2)}`); });
          M.planos(); alLado(3); C.el([.8 + .2 * n, .8 + .2 * n, 1]);
          M.luz(() => { for (let i = 0; i < 9; i++) C.brillo(1.6 * Math.sin(i * 2.3 + P.t * .4), P.y + 1 + i * .8, .8 + .5 * Math.sin(P.t + i * 1.7), .05, [1, .9, .5], .5 + .5 * Math.sin(P.t * 3 + i * 2)); }); // luciérnagas
        }
      },
      cartas: { // un laberinto pequeñito: vale por los dos lados
        en: [0, .4], x: [-5, 5], y: [.2, 9], vel: 2.2, muebles: [[-9, -1.15, -9, 7.45], [1.15, 9, -9, 7.45]], camara: { min: -1.6, z: 1.6, hz: .45, sigue: 1 },
        pasa() { if (P.y > 3.4) C.una('izq', 'd_a_izq', 'a_izq', 2.6); if (Math.abs(P.x) > 3.7) C.va('caen'); },
        dibuja() { prado(.35); malla('a_cartas'); M.planos(); luna(1.2, 6.4, 3); if (P.y > 5) corre(P.x > .4 ? 4.4 : P.x < -.4 ? -4.4 : (osc(1) % 2 ? 3 : -3), 8.6, .9); C.el([1, .95, .97]); }
      },
      caen: { // las cartas se van cayendo como un dominó, y hacen un túnel por encima
        en: [0, .6], x: [-.9, .9], y: [.4, 24], vel: 3, camara: { min: -2.2, z: 1.6, hz: .45 },
        pasa(dt) { P.cx += ((P.x > .1 ? -.8 : .8) - P.cx) * (1 - Math.exp(-2.5 * dt)); if (P.tf > .5) C.una('corre', 'd_a_corre', 'a_corre', 1.8); const n = Math.floor(Math.max(0, P.y + 1.2) / 1.6); if (n > P.caidas) { P.caidas = n; Musica.tela(.5); } if (P.y > 23.4) C.va('reina'); },
        dibuja() {
          prado(.45); malla('a_losa'); M.planos(); for (let i = 17; i >= 0; i--) for (const s of [-1, 1]) { const y = -1 + i * 1.6 + (s > 0) * .5; if (y > V.y + .3) carta(s, y, .05 + .66 * Math.max(0, Math.min(1, (P.y + 3.4 - y) / 2.6)), (i + (s > 0) * 2) % 4); }
          alLado(2.8, .9); C.el([1, .95, .97]);
        }
      },
      reina: { // la osa reina tiene sueño, y lo contagia
        en: [0, .3], x: [-1, 1], y: [.2, 5.4], camara: { min: -2.4, atras: 2.9, z: 1.45, hz: .5 },
        pasa(dt, mando) {
          if (P.y > 3.4) C.una('quien', 'd_a_quien', 'a_quien2', 3); const d = P.dichos.quien; if (!d || P.cambiando) return;
          if (P.t - d > 1.6) { P.dormido = Math.min(.8, P.dormido + dt * .22); C.accion('v_DESPERTAR'); if (mando.verbo) { P.dormido = 0; P.bebe++; Musica.campanas(.08); C.va('salida'); } }
        },
        dibuja() {
          const n = 1 - P.dormido; prado(.35, n); M.tinte([n, n, n]); malla('a_reina'); M.planos(); C.sprite(osc(3) % 7 < 2 ? 'r_reina_b' : 'r_reina', 0, 10.2, 1.2 + .05 * Math.sin(P.t * 1.5), .78, [n, n * .95, n * .97]); C.el([n, n, n]);
          if (P.dormido > .1) M.luz(() => { for (let i = 0; i < 10; i++) { const q = (P.t * .16 + i / 10) % 1; C.brillo(1.4 * Math.sin(i * 2.1), 7, .6 + q * 4, .13, [.6, .6, 1], P.dormido * Math.sin(q * 3.14)); } });
        }
      },
      salida: {
        en: [0, .3], x: [-1.4, 1.4], y: [.2, 7.3], camara: { min: -2.4, z: 1.55, hz: .45 }, llega: () => { P.quieto = false; P.dormido = 0; },
        pasa(dt, mando) {
          if (!P.da) { const si = C.cerca(.8, 4.2, 1.6); C.accion(si ? 'v_PILLAR' : null); if (si && mando.verbo) { P.da = P.t; P.quieto = true; P.v = P.vx = 0; C.accion(null); C.di('d_a_pille', 'a_pille', 1.7); } return; }
          if (P.t - P.da > 2.1 && C.una('tardetu', 'd_a_tardetu', 'a_tardetu', 2.6)) Musica.campanas(.05); if (P.t - P.da > 4.6) P.quieto = false; if (P.y > 6.9 && Math.abs(P.x) < 1) C.va('despierta');
        },
        dibuja() {
          prado(.35); malla('a_salida'); M.planos(); luna(2.6, 6.4, 3); M.luz(() => C.brillo(0, 7.8, 1.7, 2.3, [1, .78, .4], .3)); const t = P.da ? P.t - P.da : 0;
          if (!P.da) conejo(mira(), .85 + .1 * Math.sin(P.t * 2), 4.2, .1 * Math.abs(Math.sin(P.t * 5))); else if (t < 2) conejo(mira(), .85, 4.2); else conejo(t < 5 && osc(4) % 2 ? 'k_da_b' : 'k_da', P.y > 3.6 ? 1.15 : .85, 4.2);
          C.el([1, .95, .97]);
        }
      },
      despierta: { // el reloj ya marca las 3:34, pero detrás de la cama hay unas orejas
        camara: { fija: [0, -.4, 1.6, .36] },
        pasa() { if (P.tf > .9) C.una('sueno', 'd_a_sueno', 'a_sueno', 2.2); if (P.tf > 3.9) C.una('otravez', 'd_a_vienes', 'a_vienes', 1.8); if (P.tf > 6.4) C.fin(); },
        dibuja() { C.escena([.1, .06, .1], 9, 22, 0); malla('a_despierta'); M.planos(); M.luz(() => { C.brillo(-1.75, 3.8, 1.5, 1, [1, .6, .25], .3); C.brillo(0, .5, 1.31, .45, [1, .15, .08], .25); }); const k = Math.max(0, Math.min(1, (P.tf - 3.1) * 2)); if (k) C.sprite(saluda(), -.55, 3.4, .05 + .5 * k, 1); }
      }
    }
  });
  ({ C, P } = h); return h;
}
