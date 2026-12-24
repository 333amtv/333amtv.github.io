// «Abierto a las 3:33» para jugar: dentro de la nevera hay un súper que vende recuerdos. Falta una nube, y hay que encontrarla.
function Super(M) {
  const { V, malla, plano } = M, CREMA = [.95, .9, .7];
  let C, P, copos = [];
  const escena = (k = .55) => C.escena(CREMA, 4, 20, k);
  const parpado = n => Math.floor(P.t * 12) % 44 < 2 ? n + '_p' : n;
  const sol = (x, y, z, w) => { const s = M.sprite('sol'); M.luz(() => C.brillo(x, y + .05, z, w * .95, [1, .72, .25], .25)); plano(0, [x, y, z - w / 2], [w, 0, 0], [0, 0, w * s.h / s.w], { t: 's_' + parpado('sol') }); };
  const nube = (x, y, z, w) => { const s = M.sprite('nube'), h = w * s.h / s.w; plano(0, [x, y, z - h / 2], [w, 0, 0], [0, 0, h], { t: 's_' + parpado('nube') }); };
  const conmigo = (x = P.x + .62, y = P.y + .1, z = 1.62) => nube(x, y, z + .06 * Math.sin(P.t * 2.2), .62); // la nube encontrada lo acompaña
  const nieve = (y0, y1, ancho, t = 1) => { // nieva hacia arriba
    if (copos.length < 90) copos = Array.from({ length: 90 }, () => [Math.random() * 2 - 1, Math.random(), Math.random(), .5 + Math.random()]);
    M.luz(() => { for (const [x, y, z, v] of copos) { const q = (z + P.t * .13 * v) % 1; C.brillo(x * ancho + .1 * Math.sin(P.t + z * 9), y0 + y * (y1 - y0), .4 + q * 3, (.045 * v + .02) * t, [.9, .96, 1], 1.2 * Math.min(1, q * 6, (1 - q) * 5)); } });
  };
  const h = Cuento(M, {
    primera: 'pasillo', fondo: 'luces', empieza: () => Object.assign(P, { bote: -1, vistos: 0, nube: false, bolsa: 0, tique: 0, adios: 0 }),
    escenas: {
      pasillo: {
        en: [0, .9], x: [-1.4, 1.4], y: [.6, 15], camara: { min: -1.4, z: 1.75, hz: .43 },
        pasa() { if (P.tf > .8) C.una('abierto', 'd_u_abierto', 'u_abierto'); if (P.y > 14.5) C.va('recuerdos'); },
        dibuja() { escena(); malla('u_pasillo'); M.planos(); sol(0, P.y + 13, 2.2, 2.6); C.el(); }
      },
      recuerdos: { // se coge un bote, se mira lo que guarda y se deja
        en: [0, .2], x: [-2.6, 2.6], y: [-.4, 1.75], camara: { min: -2.6, atras: 2.5, z: 1.55, hz: .43 },
        pasa(dt, mando) {
          if (P.bote >= 0) { C.accion('v_DEJAR'); if (mando.verbo) { P.bote = -1; P.quieto = false; P.vistos++; Musica.tela(.3); C.accion(null); } return; }
          if (P.tf > .8) C.una('recuerdos', 'd_u_recuerdos', 'u_recuerdos');
          const si = P.y > 1.1; C.accion(si ? 'v_COGER' : null);
          if (si && mando.verbo) { P.bote = (Math.round((P.x + 2.32) / .58) + 6 + 6) % 6; P.desde = P.t; P.quieto = true; C.accion(null); Musica.blup(); if (P.bote === 0 || P.bote === 2) Musica.voz('bote' + P.bote); else Musica.campanas(.05); }
          if (P.vistos && Math.abs(P.x) > 2.45) C.va('nubes');
        },
        dibuja() {
          const n = P.bote >= 0 ? .5 : 1; C.escena(CREMA.map(q => q * n), 4, 20, .4, [n, n, n]); malla('u_recuerdos'); M.planos();
          if (P.vistos) M.luz(() => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) C.brillo(s * (1.9 + i * .35), .8, .06, .3, [.4, 1, .5], .45 + .4 * Math.sin(P.t * 6 - i * 1.3)); });
          C.el([n, n, n]);
          if (n < 1) { const t = P.t - P.desde, k = 1 - Math.exp(-7 * t); M.tinte([1, 1, 1]); M.cuarto(V.x + .02 * Math.sin(P.t * 1.6), V.y + 1.25, V.z - .02 - .7 * (1 - k)); malla('u_bote' + P.bote); }
        }
      },
      nubes: { // cientos de cajas iguales, y en una falta la nube
        en: [0, .8], x: [-1.25, 1.25], y: [.5, 14.3], camara: { min: -1.4, z: 1.7, hz: .43 },
        pasa(dt, mando) {
          if (P.y > 3) C.una('sonrien', 'd_u_sonrien', 'u_sonrien'); const si = P.y > 13 && !P.dichos.falta; C.accion(si ? 'v_MIRAR' : null);
          if (si && mando.verbo) C.va('hueco');
        },
        dibuja() {
          escena(.4); malla('u_nubes'); M.planos(); if (P.y < 11) sol(0, Math.min(15, P.y + 5.5), 2.1, 1.6);
          if (P.y > 8) M.luz(() => C.brillo(0, 15.4, 1.35, .75, [1, .9, .6], .35 + .2 * Math.sin(P.t * 4)));
          C.el();
        }
      },
      hueco: { // de cerca: por la caja vacía se ha escapado algo
        camara: { fija: [0, 13.75, 1.42, .45] },
        pasa() { if (P.tf > .6) C.una('falta', 'd_u_falta', 'u_falta', 2.4); if (P.tf > 3.6) C.va('congelados'); },
        dibuja() {
          escena(.1); malla('u_nubes'); M.planos();
          M.luz(() => { for (let i = 0; i < 8; i++) { const q = (P.t * .16 + i / 8) % 1; C.brillo(.05 + q * .9, 15.4 - q * .5, 1.32 - q * q * .5 + .07 * Math.sin(i * 3 + P.t), .07 * (1 - q) + .02, [1, 1, 1], 1.3 * Math.min(1, (1 - q) * 2)); } });
        }
      },
      congelados: {
        en: [0, .5], x: [-.55, .55], y: [.2, 17], camara: { min: -2.4, z: 1.95, hz: .40 },
        pasa(dt, mando) {
          if (P.tf > .9) C.una('nieva', 'd_u_nieva', 'u_nieva'); const si = P.y > 8.6 && P.y < 11.6; C.accion(si ? 'v_ASOMARSE' : null); if (si && mando.verbo) { Musica.tela(.4); C.va('dentro'); }
        },
        dibuja() {
          escena(.5); malla('u_congelados'); M.planos(); sol(0, P.y + 9, 2.1, 2.1); M.luz(() => { for (let j = 0; j < 5; j++) for (const s of [-1, 1]) if (3.4 + j * 3.3 > V.y + .8) C.brillo(s * 1.65, 3.4 + j * 3.3, 1, .95, [.45, .8, 1], j === 2 ? .55 + .25 * Math.sin(P.t * 4) : .2); });
          nieve(V.y + 1, V.y + 9, 2.6); C.el();
        }
      },
      dentro: { // la nube que faltaba estaba en el cielo del congelador
        camara: { fija: [0, -.35, 0, .45] },
        pasa(dt, mando) {
          if (P.tf > .9) C.una('aqui', 'd_u_aqui', 'u_aqui'); if (P.tf > 2.2) { C.accion('v_COGER'); if (mando.verbo) { P.nube = true; Musica.campanas(.08); C.va('caja'); } }
        },
        dibuja() { C.escena([.8, .8, .66], 9, 20, 0); malla('u_dentro'); M.planos(); sol(.28, 1.15, .52, .42); nube(-.04 + .03 * Math.sin(P.t * .9), 1.1, -.02 + .02 * Math.sin(P.t * 1.7), .80); nieve(.8, 1.05, .55, .3); }
      },
      caja: { // el dependiente se engancha un poco
        en: [-.5, .5], x: [-1.6, 1.6], y: [.2, 3.7], camara: { min: -2.4, atras: 2.7, z: 1.55, hz: .43 },
        pasa(dt, mando) {
          if (P.tique) { C.accion('v_GUARDAR'); if (mando.verbo && P.t - P.tique > .8) { P.quieto = false; P.tique = 0; C.va('camino'); } return; }
          if (P.y > 2.2) C.una('bolsa', 'd_u_bolsa', 'u_bolsa', 3); const si = P.y > 2.6 && P.dichos.bolsa; C.accion(si ? 'v_PAGAR' : null);
          if (si && mando.verbo) { P.tique = P.t; P.quieto = true; C.accion(null); M.dice(null); for (let i = 0; i < 4; i++) setTimeout(() => Musica.voz('bip'), i * 170); }
        },
        dibuja() {
          const n = P.tique ? .55 : 1, o = Math.floor(P.t * 12), hab = P.dichos.bolsa && P.t - P.dichos.bolsa < 2.6 && o % 4 < 2, c = [n, n, n];
          C.escena(CREMA.map(q => q * n), 4, 20, .3, c); M.planos(); C.sprite(hab ? 'r_caja_b' : o % 40 < 2 ? 'r_caja_p' : 'r_caja', .32 + .02 * (o % 17 === 0), 5.2, .56, 1, c.map(q => q * .95)); lenteMalla(); malla('u_caja');
          M.planos(); if (!P.tique) sol(1.15, 8.6, 2.05, 1.2); C.el(c); if (!P.tique) conmigo(P.x - .62);
          if (P.tique) { const t = P.t - P.tique, k = 1 - Math.exp(-3.2 * t), a = .03 * Math.sin(P.t * 1.4), H = .98; plano(0, [V.x, V.y + 1.1, V.z - .36 - 1.2 * (1 - k)], [H * .57 * Math.cos(a), 0, H * .57 * Math.sin(a)], [-H * Math.sin(a), 0, H * Math.cos(a)], { t: 's_tik' }); }
        }
      },
      camino: { // el tique es el camino a casa
        en: [0, .6], x: [-1.5, 1.5], y: [.2, 15.2], camara: { min: -2.2, z: 1.95, hz: .40 },
        pasa() { if (P.y > 2.6) C.una('lleva', 'd_u_lleva', 'u_lleva'); if (P.y > 14.6) C.va('amanece'); },
        dibuja() { escena(); malla('u_camino'); M.planos(); M.luz(() => C.brillo(0, 15.3, 1.4, 1.7, [1, .75, .45], .5)); sol(-1.15, Math.min(14.5, P.y + 4), 2, 1.7); C.el(); conmigo(); }
      },
      amanece: {
        en: [-.85, .75], x: [-1.5, 1.5], y: [.5, 1.35], camara: { atras: 2.15, z: 1.45, hz: .42, sigue: .45 },
        pasa(dt, mando) {
          if (!P.adios) { C.accion(P.tf > .8 ? 'v_ADIÓS' : null); if (P.tf > .8 && mando.verbo) { P.adios = P.t; C.accion(null); C.di('d_u_manana', 'u_manana', 2.8); } } else if (P.t - P.adios > 3.6) C.fin();
        },
        dibuja() {
          const o = Math.floor(P.t * 6); C.escena([1, .8, .7], 6, 20, 0); malla('u_amanece'); M.planos(); C.sprite(o % 2 ? 'r_adios' : 'r_adios_b', 0, 2.3, .215, 1, [.9, .88, .86]);
          M.luz(() => { C.brillo(1.38, 2.7, 2, 1.1, [1, .7, .36], .4); C.brillo(0, 2.1, 1.9, .8, [1, .96, .85], .15); }); C.el([1, .97, .94]); conmigo(.05, 2.05, 2.5);
        }
      }
    }
  });
  const lenteMalla = () => { M.tinte(P.tique ? [.55, .55, .55] : [1, 1, 1]); M.niebla(CREMA.map(q => q * (P.tique ? .55 : 1)), 4, 20, .3); M.cuarto(0, 0, 0); };
  ({ C, P } = h); return h;
}
