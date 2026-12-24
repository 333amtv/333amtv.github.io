// «Cerramos en cinco minutos» para jugar: los pasillos, las camas, se apagan las luces, el salón encendido, el control de los sueños y su cuarto a la venta.
function Tienda(M) {
  const { V, malla, plano } = M, NOCHE = [.46, .5, .92], EL_NOCHE = [.74, .78, 1];
  const CAMAS = []; for (let j = 0; j < 4; j++) for (let i = -2; i < 3; i++) CAMAS.push([2.4 * i, 3 + 3 * j]);
  const DESDE_ARRIBA = { fija: [0, -1.2, 1.44, .47] };
  let C, P;
  const respira = (v = 2.6) => .5 + .5 * Math.sin(P.t * v);
  const etiqueta = (x, y, z, h, a) => { // cuelga de su hilo y se balancea
    const c = Math.cos(a), s = Math.sin(a), L = h * 1.35;
    plano(0, [x + s * L, y, z - c * L], [h * .75 * c, 0, h * .75 * s], [-s * h, 0, c * h], { t: 'etqG' });
  };
  function cama(manta, cara, luz) { // tumbado, visto desde arriba
    const s = .985 + .015 * respira(); M.limpia(.03, .02, .03); M.curva(0, 0); M.niebla([.03, .02, .03], 6, 9, .2); M.tinte(luz); M.cuarto(0, 0, 0); malla('t_sabana');
    M.cuarto(0, -.02 * respira(), .012 * respira()); malla('t_manta_' + manta); M.planos(); C.sprite(cara, 0, .02, .63, 1, luz.map(q => Math.min(1, q * 1.05 * s)));
  }
  const habla = (a, b) => P.tf > a && P.tf < b && Math.floor(P.t * 8) % 2;
  const h = Cuento(M, {
    primera: 'pasillo', fondo: 'tienda', empieza: () => Object.assign(P, { foco: 0, luces: 3, etq: false, tiron: 0 }),
    escenas: {
      pasillo: { // abierta: la megafonía avisa
        en: [-.3, 1.2], x: [-1.35, 1.35], y: [.9, 13.6], camara: { min: -.9, hz: .43 }, llega: () => M.ayuda('manten'),
        pasa() { if (P.tf > .8) C.una('cerramos', 'd_cerramos', 'cerramos', 2.6); if (P.y > 13.2) C.va('camas'); },
        dibuja() { C.escena([.24, .15, .13], 6, 16, .35); malla('t_pasillo'); malla('t_dia'); M.planos(); M.luz(() => C.brillo(0, 14.7, 1.3, 1.9, [1, .7, .4], .5)); C.el(); }
      },
      camas: {
        en: [0, .7], x: [-5.6, 5.6], y: [.4, 13.4], camara: { min: -1.6, sigue: .85, hz: .43 }, muebles: CAMAS.map(([x, y]) => [x - .84, x + .84, y - .12, y + 2.2]),
        pasa(dt, mando) {
          const si = Math.abs(P.x) < 1.7 && P.y > 4.9 && P.y < 8.8; C.accion(si ? 'v_TUMBARSE' : null);
          if (si && mando.verbo) { Musica.tela(.6); C.va('momento'); }
        },
        dibuja() { C.escena([.24, .15, .13], 6, 16, .35); malla('t_camas'); M.planos(); M.luz(() => { for (const [x, y] of CAMAS) if (y + 1.1 > V.y + .8) C.brillo(x, y + 1.1, 2.4, .8, [1, .66, .36], y === 6 && !x ? .55 + .2 * Math.sin(P.t * 4) : .16); }); C.el(); }
      },
      momento: { // solo un momento: clac, clac, clac
        camara: DESDE_ARRIBA, llega: () => { P.luces = 3; P.hora = 0; },
        pasa(dt, mando) {
          if (P.tf > .7) C.una('momento', 'd_momento', 'momento', 1.9);
          if (P.tf > 4 && P.luces === 3) { Musica.voz('clac', .28); Musica.calla(true); Musica.ambiente('fluor', .65); } if (P.tf > 4) P.luces = Math.max(0, P.luces - dt * 9); // un solo clac, suave, y todo a oscuras
          if (P.tf > 7.2 && !P.hora) { P.hora = 1; M.dice('d_333'); }
          if (P.tf > 9) C.una('eco', 'd_eco', 'eco', 2); if (P.tf > 10.6) { C.accion('v_LEVANTARSE'); if (mando.verbo) { Musica.tela(.6); C.va('noche'); } }
        },
        dibuja() {
          const k = P.luces / 3, l = [.42 + .58 * k, .46 + .54 * k, .78 + .22 * k];
          cama('n', P.tf < 1.9 ? (habla(.8, 1.7) ? 'c_habla' : 'c_mira') : P.tf < 7.4 ? 'c_duerme' : habla(9.1, 9.7) ? 'c_habla' : 'c_mira', l);
        }
      },
      noche: { // las flechas verdes ahora van al revés
        en: [0, 1.2], x: [-1.35, 1.35], y: [.9, 13.6], camara: { min: -.9, hz: .43 },
        pasa() { if (P.y > 2.4) C.una('reves', 'd_reves', 'reves'); if (P.y > 13.2) C.va('salon'); },
        dibuja() {
          C.escena([.03, .035, .10], 5, 13, .6, NOCHE); malla('t_pasillo'); const n = Math.min(1, P.tf / 1.2); M.tinte([n, n, n]); malla('t_noche'); M.tinte([1, 1, 1]); M.planos();
          M.luz(() => { for (let i = 0; i < 14; i++) if (.55 + i > V.y + .8) C.brillo(.32 * Math.sin(i * .9), .55 + i, .05, .5, [.3, 1, .5], .2 + .1 * Math.sin(P.t * 7 - i * .9)); C.brillo(0, 14.7, 1.3, 1.9, [1, .7, .4], .6); }); C.el(EL_NOCHE);
        }
      },
      salon: { // alguien se ha dejado la tele puesta
        en: [.2, .1], x: [-.95, 1.8], y: [-.2, 3.3], camara: { min: -3, atras: 2.7, hz: .42, z: 1.55 }, muebles: [[-.35, 1.55, 2.1, 3.6]],
        pasa(dt, mando) {
          const si = !P.dichos.caliente && P.y > 1.4 && P.x > -.5; C.accion(si ? 'v_TOCAR' : null);
          if (si && mando.verbo) C.una('caliente', 'd_caliente', 'caliente', 2.4);
          if (P.dichos.caliente && P.t - P.dichos.caliente > 3) C.va('control');
        },
        dibuja() {
          const o = Math.floor(P.t * 12); C.escena([.03, .02, .04], 5, 12, .5, [.92, .9, 1]); malla('t_salon'); M.planos();
          C.pega('nieve', .40, 3.88, 1.0, .82 * (o % 3 ? 1 : -1), .66 * (o % 2 ? 1 : 1), o % 2); C.pega('vapor', .55, 2.5, .88 + .02 * Math.sin(P.t * 3), .30, .52, (o >> 1) % 2);
          M.luz(() => { C.brillo(.4, 3.8, 1, 1.5, [.6, .85, 1], .3 + .05 * Math.sin(P.t * 23)); C.brillo(-1.6, 4.1, 1.5, 1.1, [1, .62, .3], .45); }); C.el([.92, .9, 1]);
        }
      },
      control: { // todos sueñan a la vez
        en: [0, .6], x: [-.5, .5], y: [.3, 21], vel: 1.9, camara: { min: -2.4, atras: 2.9, z: 1.75, hz: .43 }, llega: () => Musica.ambiente('ronquidos', .6),
        pasa() { if (P.tf > .8) C.una('quien', 'd_quien', 'quien'); if (P.y > 8) C.una('sonando', 'd_sonando', 'sonando', 2.6); if (P.y > 20.4) C.va('venta'); },
        dibuja() {
          const n = [.05, .13, .13], r = respira(); C.escena(n, 5, 19, .75); malla('t_control');
          for (let j = 0; j < 10; j++) { const y = 2 + j * 2; if (y + .9 > V.y + .4) { M.cuarto(0, y, 0); const l = .9 + .1 * Math.sin(P.t * 2.6 - j * .5); M.tinte([l, l, l]); malla('t_fila' + j % 2); } }
          M.tinte([1, 1, 1]); M.planos(); M.luz(() => { C.brillo(0, 23, 2.6, 6, [.45, 1, .75], .4 + .12 * r); for (let i = 0; i < 16; i++) if (.8 + i * 1.35 > V.y + .8) C.brillo(0, .8 + i * 1.35, .05, .45, [.3, 1, .5], .2 + .1 * Math.sin(P.t * 7 - i)); }); C.el([.9, .92, .97]);
        }
      },
      venta: { // su propio cuarto, con foco y etiqueta
        en: [0, -.4], x: [-1.8, 1.8], y: [-.8, 6.35], camara: { min: -4, atras: 2.9, z: 1.6, hz: .42 }, llega: () => Musica.ambiente('fluor', .65),
        pasa(dt, mando) {
          if (!P.foco && P.y > .7) { P.foco = 1; Musica.voz('clac', .2); } if (P.foco) P.foco += dt; if (P.foco > 2) C.una('micuarto', 'd_micuarto', 'micuarto');
          if (P.etq) { if (P.t - P.etq > 1.1) C.una('todo', 'd_todo', 'todo'); if (P.t - P.etq > 3.4) { P.etq = 0; P.quieto = false; } return; }
          const tag = P.y > 5 && P.x > .95, bed = P.y > 5.2 && !tag; C.accion(tag ? 'v_MIRAR' : bed ? 'v_DORMIR' : null);
          if (mando.verbo && tag) { P.etq = P.t; P.quieto = true; P.dichos.todo = 0; C.accion(null); Musica.tela(.3); } else if (mando.verbo && bed) { Musica.tela(.6); C.va('dormir'); }
        },
        dibuja() {
          const k = P.etq ? .35 : P.foco > .12 ? 1 : P.foco ? .5 : .3; C.escena([.012, .012, .035], 6, 14, .6, [k, k, .25 + .75 * k]); malla('t_venta'); M.planos();
          M.luz(() => { for (const s of [-1, 1]) C.brillo(s * 1.3, 2.6, 4.1, .6, [1, .85, .6], .7 * k); C.brillo(-1.32, 7.9, 1.15, .8, [1, .6, .25], .5 * k); }); C.el([.4 + .55 * k, .4 + .52 * k, .6 + .4 * k]);
          if (P.etq) { const t = P.t - P.etq; etiqueta(V.x, V.y + 1.15, V.z + .62 + .9 * Math.exp(-6 * t), .74, (-4 + 13 * Math.exp(-1.9 * t) * Math.cos(5.2 * t)) * Math.PI / 180); }
        }
      },
      dormir: { // se duerme en la tienda y despierta en casa, o casi
        camara: DESDE_ARRIBA, llega: () => { P.tiron = 0; Musica.calla(false); Musica.ambiente('tienda'); },
        pasa() {
          if (P.tf > 1) C.una('abrimos', 'd_abrimos', 'abrimos', 2.6); if (P.tf > 5) C.una('casa', 'd_casa', 'casa', 2.2);
          if (P.tf > 7 && !P.tiron) { P.tiron = P.t; Musica.tela(.4); } if (P.tf > 9) C.va('abierto');
        },
        dibuja() {
          const k = Math.max(0, Math.min(1, (P.tf - 3) / 1.4)); cama('p', P.tf < 4.4 ? 'c_duerme' : P.tf > 7.3 ? 'c_gira' : habla(5.1, 5.9) ? 'c_habla' : P.tf > 5 ? 'c_sonrie' : 'c_mira', [.5 + .5 * k, .5 + .5 * k, .78 + .22 * k]);
          const t = P.t - P.tiron; if (k > 0) etiqueta(.25, -.36, 1.88, .25, P.tiron ? .24 * Math.exp(-2.2 * t) * Math.sin(7 * t) - .1 : -.1);
        }
      },
      abierto: { // a su cuarto le falta una pared, y da a la tienda
        en: [0, .8], x: [-1.3, 1.3], y: [.5, 12], camara: { min: -1.9, atras: 2.8, hz: .42 },
        pasa() { if (P.tf > 1) C.una('otra', 'd_cerramos', 'cerramos', 2.6); if (P.y > 7.5) C.fin(); },
        dibuja() { C.escena([.24, .15, .13], 9, 20, .35); malla('t_abierto'); M.cuarto(0, 4.1, 0); malla('t_pasillo'); malla('t_dia'); M.planos(); C.el(); }
      }
    }
  });
  ({ C, P } = h); return h;
}
