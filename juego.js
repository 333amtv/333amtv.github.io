// 3:33 — la habitación. Metros: x a la derecha, y al fondo, z arriba.
{
const $ = id => document.getElementById(id);
const VEL = 1.9, ZANCADA = 1.42, SUELO_Y = 2.5, X0 = 1.75;
// Las plantas de la casa y la calle: hasta dónde se puede andar en cada una
const SALAS = { cuarto: { min: -4.1, max: 12.4 }, cocina: { min: -4.6, max: 9.2 }, calle: { min: -1.4, max: 16.6 } };
// Cada entrada: sitio, nombre de la historia, color de su luz y dónde brilla (fondo, altura, tamaño). Sus sonidos están en DATOS.son, en el mismo orden.
// Las historias que ya se juegan llevan «juega». Las escaleras llevan «baja»: cartela, sala de destino y sitio donde apareces
const ENTRADAS = [
  { x: .42, nombre: 't0', luz: [1, .45, .65], h: [3.4, .35, 1.0], juega: 'pss' },   // la cama
  { x: 3.0, nombre: 't1', luz: [1, .65, .35], h: [4.9, 1.6, 1.5] },   // el póster
  { x: 5.1, nombre: 't1', luz: [1, .85, .3], h: [3.4, .25, 1.0] },    // la trampilla del suelo
  { x: 7.3, nombre: 't2', luz: [1, .4, .65], h: [4.3, 1.2, 1.4], juega: 'nino' },    // el armario
  { x: 9.5, nombre: 't1', luz: [.4, .8, 1], h: [2.8, 2.8, 1.2] },     // la trampilla del techo
  { x: 11.7, nombre: 't3', luz: [1, .7, .4], h: [4.9, 1.1, 1.4] },    // la puerta de la calle
  { x: -3.6, nombre: 't6', luz: [1, .65, .4], h: [4.9, 1.0, 1.4], escalera: { verbo: 'BAJAR', sala: 'cocina', x: 8.7 } },
  { sala: 'cocina', x: -1.3, nombre: 't1', luz: [1, .5, .25], h: [4.2, .45, 1.0] },   // el horno
  { sala: 'cocina', x: 1.3, nombre: 't5', luz: [1, .75, .5], h: [3.8, 1.2, 1.3] },    // la mesa del té
  { sala: 'cocina', x: 3.9, nombre: 't4', luz: [1, .95, .7], h: [4.3, 1.1, 1.5] },    // la nevera
  { sala: 'cocina', x: 6.2, nombre: 't1', luz: [.6, .8, 1], h: [4.9, 1.7, 1.2] },     // el fregadero
  { sala: 'cocina', x: 8.7, nombre: 't7', luz: [.4, .9, .85], h: [4.9, 1.1, 1.4], escalera: { verbo: 'SUBIR', sala: 'cuarto', x: -3.6 } },
  { sala: 'cocina', x: -4.15, nombre: 't8', luz: [1, .6, .8], h: [4.9, 1.1, 1.4], escalera: { verbo: 'SALIR', sala: 'calle', x: 0 } },
  { sala: 'calle', x: 0, nombre: 't6', luz: [1, .7, .45], h: [4.9, 1.1, 1.4], escalera: { verbo: 'ENTRAR', sala: 'cocina', x: -4.15 } },
  { sala: 'calle', x: 3.6, nombre: 't1', luz: [.7, .7, 1], h: [4.8, 1.3, 1.6] },      // la casa que duerme
  { sala: 'calle', x: 6.7, nombre: 't1', luz: [1, .5, .8], h: [4.0, 1.2, 1.4] },      // la cabina de teléfono
  { sala: 'calle', x: 9.4, nombre: 't1', luz: [1, .8, .6], h: [6.5, 2.4, 1.8] },      // la escalera que sube a una puerta en el cielo
  { sala: 'calle', x: 12.6, nombre: 't1', luz: [1, .8, .45], h: [4.8, 2.4, 1.6] },    // la casa del revés
  { sala: 'calle', x: 15.6, nombre: 't1', luz: [.5, .8, 1], h: [3.4, .2, 1.1] }       // el charco con otro cielo
];
for (const e of ENTRADAS) e.sala ??= 'cuarto';

// ---------- piezas dibujadas (cartelas, logo, flechas)
const viste = (e, n) => { const [u, w, h] = DATOS.i[n]; e.style.backgroundImage = `url(${u})`; e.style.setProperty('--w', w); e.style.setProperty('--h', h); };
function pieza(padre, id, dibujo, texto, boton = true, clase = '') {
  const e = document.createElement(boton ? 'button' : 'div');
  e.id = id; e.className = 'p ' + clase; viste(e, dibujo);
  if (boton) e.setAttribute('aria-label', texto); else { e.setAttribute('role', 'img'); e.setAttribute('aria-label', texto); }
  padre.append(e); return e;
}
const logo = pieza($('menu'), 'logo', 'logo', '3:33', false);
const jugar = pieza($('menu'), 'jugar', 'jugar', 'Jugar');
const musica = pieza($('menu'), 'musica', 'musica', 'Música');
const izq = pieza($('mando'), 'izq', 'izq', 'Caminar a la izquierda', true, 'abajo');
const der = pieza($('mando'), 'der', 'der', 'Caminar a la derecha', true, 'abajo');
const menu = pieza($('mando'), 'volver', 'menu', 'Elegir música', true, 'nada');
const verbo = pieza($('mando'), 'verbo', 'v_BAJAR', 'Bajar', true, 'nada');
const atras = pieza($('mando'), 'atras', 'v_ATRAS', 'Retroceder', true, 'nada');
const dicho = pieza($('mando'), 'dicho', 'd_casi', '', false, 'nada');
const nombre = pieza($('mando'), 'nombre', 't0', '', false, 'nada');
pieza($('cintas'), 'elige', 'elige', 'Elige música', false);
const listo = pieza($('cintas'), 'listo', 'listo', 'Listo');
pieza($('girar'), 'gira', 'gira', 'Pon el móvil en vertical', false);

let tema = 0;
try { const g = localStorage.getItem('333_cancion'); if (g !== null && +g >= 0 && +g < 5) tema = +g; } catch {}
const cintas = ['Luna de gelatina', 'Nana del oso', 'Fiesta de bolas', 'Siesta en la nube', 'Sin música'].map((t, i) => {
  const b = pieza($('lista'), 'cinta' + i, `c${i}0`, t);
  b.onclick = () => { tema = i; pinta(); Musica.toca(i < 4 ? i : -1); try { localStorage.setItem('333_cancion', i); } catch {} };
  return b;
});
const pinta = () => cintas.forEach((b, i) => { viste(b, `c${i}${+(i === tema)}`); b.setAttribute('aria-pressed', i === tema); });
pinta();

// ---------- WebGL
const lienzo = $('c'), gl = lienzo.getContext('webgl2', { antialias: false, alpha: false });
if (!gl) { $('aviso').textContent = 'Este navegador no puede abrir el juego. Prueba con Chrome o Safari actualizados.'; return_(); }
function return_() { throw new Error('sin WebGL2'); }
const programa = (vs, fs) => {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
    gl.attachShader(p, h);
  }
  gl.linkProgram(p);
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
  return { p, u };
};
const PROY = `uniform vec3 cam;uniform vec3 lente; // lente: foco x, foco y, horizonte
uniform vec2 curva; // el túnel serpentea
vec4 proy(vec3 q){vec3 d=q+vec3(curva.x*sin(q.y*.55),0,curva.y*sin(q.y*.8+1.))-cam;return vec4(d.x*lente.x,d.z*lente.y+lente.z*d.y,(d.y*60.2-24.)/59.8,d.y);}`;
const NIEBLA = `uniform vec3 nc;uniform vec3 nd;vec3 niebla(vec3 c){return mix(c,nc,clamp((1./gl_FragCoord.w-nd.x)/nd.y,0.,1.)*nd.z);}`;
const Pcuarto = programa(`layout(location=0)in vec3 p;layout(location=1)in vec2 u;layout(location=2)in vec3 c;out vec2 vu;out vec3 vc;${PROY}
uniform vec3 sube;void main(){vu=u/2048.;vc=c*1.4;gl_Position=proy(p/1000.+sube);}`,
`in vec2 vu;in vec3 vc;uniform sampler2D t;uniform vec3 tinte;out vec4 o;${NIEBLA}void main(){vec4 a=texture(t,vu);if(a.a<.5)discard;o=vec4(niebla(min(a.rgb*vc*tinte,1.)),1);}`);
const Pplano = programa(`uniform vec3 o;uniform vec3 a;uniform vec3 b;uniform float giro;out vec2 vu;${PROY}
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);vu=vec2(mix(k.x,1.-k.x,giro),k.y);gl_Position=proy(o+a*(k.x-.5)+b*k.y);}`,
`in vec2 vu;uniform sampler2D t;uniform int modo;uniform vec4 color;out vec4 o;
void main(){if(modo==0){vec4 a=texture(t,vu);if(a.a<.5)discard;o=a;}
else{float r=length(vu*2.-1.);float k=modo==1?clamp(1.15-r*r,0.,1.):pow(clamp(1.-r,0.,1.),2.);o=vec4(color.rgb*k*color.a,modo==1?k*color.a:0.);}}`);
const Pfinal = programa(`out vec2 vu;void main(){vec2 k=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vu=k;gl_Position=vec4(k*2.-1.,0,1);}`,
`in vec2 vu;uniform sampler2D t;uniform float s;out vec4 o;
const float B[16]=float[](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
void main(){vec3 c=texture(t,vu).rgb;vec2 q=(vu-vec2(.5,.52))/vec2(.98,.80);c*=clamp(1.25-dot(q,q)*.8,.5,1.05);
float g=fract(sin(dot(gl_FragCoord.xy+s,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.022;
ivec2 i=ivec2(gl_FragCoord.xy)&3;o=vec4(floor(c*31.+(B[i.y*4+i.x]+.5)/16.)/31.,1);}`);

const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const mallas = {};
function ponMalla(n, m) {
  const va = gl.createVertexArray(); gl.bindVertexArray(va);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, deB64(m.v), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, false, 14, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.SHORT, false, 14, 6);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, true, 14, 10);
  mallas[n] = { va, g: m.g };
}
const vacio = gl.createVertexArray();
const texturas = {};
const blanca = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blanca); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
texturas[''] = blanca;
for (const [n, m] of Object.entries(DATOS.m)) ponMalla(n, m);
async function carga(n, uri, recorte) {
  const im = new Image(); im.src = uri; await im.decode();
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  if (recorte) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); }
  else { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR); }
  texturas[n] = t;
}
const cargaTodo = d => Promise.all([...Object.entries(d.tx).map(([n, u]) => texturas[n] || carga(n, u, false)), ...Object.entries(d.s).map(([n, s]) => carga('s_' + n, s.i, true))]);
// cada historia trae lo suyo en su archivo, datos_*.js; se pide al empezar a jugar, o al entrar si aún no ha llegado
const trozos = {};
function trae(k) {
  return trozos[k] ??= new Promise((si, no) => { const e = document.createElement('script'); e.src = `datos_${k}.js?v=202612241646`; e.onload = si; e.onerror = no; document.head.append(e); })
    .then(async () => { const d = TROZOS[k]; Object.assign(DATOS.s, d.s); for (const n in d.m) ponMalla(n, d.m[n]); Musica.trae(d.son); await cargaTodo(d); })
    .catch(e => { delete trozos[k]; throw e; });
}
// cuadro intermedio: todo se dibuja a 540 de ancho y se amplía sin suavizar
const W = 540; let H = 0;
const fbo = gl.createFramebuffer(), ftx = gl.createTexture(), fz = gl.createRenderbuffer();
function mide() {
  const vw = innerWidth, vh = innerHeight, tactil = matchMedia('(pointer:coarse)').matches;
  const tumbado = tactil && vw > vh;
  $('girar').style.display = tumbado ? 'grid' : 'none'; pausa(tumbado || document.hidden);
  const w = Math.min(vw, vh * 9 / 16), h = Math.min(vh, w * 20 / 9);
  const m = $('marco').style; m.width = w + 'px'; m.height = h + 'px';
  const alto = Math.round(W * h / w / 2) * 2;
  m.setProperty('--alto', h + 'px');
  m.setProperty('--u', w / W * Math.min(1, Math.max(.8, alto / 1200)) + 'px');
  if (alto === H) return;
  H = alto; lienzo.width = W; lienzo.height = H;
  gl.bindTexture(gl.TEXTURE_2D, ftx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.bindRenderbuffer(gl.RENDERBUFFER, fz); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ftx, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fz);
}

// ---------- estado
const E = { modo: 'menu', sala: 'cuarto', x: X0, y: SUELO_Y, z: 0, dir: 0, mira: 1, andado: 0, cam: X0, ade: 0, meta: null, cerca: -1, t: 0, luz: ENTRADAS.map(() => 0), puerta: 0, nevera: 0, quieto: 0 };
let hist = null; // la historia que se está jugando
let vistas = []; try { vistas = JSON.parse(localStorage.getItem('333_vistas')) || []; } catch {}
let parado = false, ultimo = 0;
function pausa(si) { if (si === parado) return; parado = si; suelta(); Musica.pausa(si); if (!si) { ultimo = 0; } }
const teclas = { i: false, d: false };
function suelta() { teclas.i = teclas.d = dedo.pulsa = dedo.atras = false; botones(); }
function botones() { const a = teclas.i && !teclas.d, b = teclas.d && !teclas.i; viste(izq, a ? 'izq_on' : 'izq'); viste(der, b ? 'der_on' : 'der'); }
function empieza() {
  if (E.modo !== 'menu') return;
  Musica.toca(tema < 4 ? tema : -1); E.modo = 'entrando';
  logo.classList.add('abajo'); jugar.classList.add('abajo'); musica.classList.add('abajo');
  setTimeout(() => { mandos(true); E.modo = 'andar'; }, 420);
}
function mandos(si) { izq.classList.toggle('abajo', !si); der.classList.toggle('abajo', !si); menu.classList.toggle('nada', !si); }
const espera = ms => new Promise(r => setTimeout(r, ms));
async function telon(cierra) { // círculo que se cierra y se abre, como en los dibujos animados
  const t = $('tapa'); t.style.opacity = 1;
  for (let i = 0; i <= 12; i++) { const k = (cierra ? 12 - i : i) / 12 * 115; t.style.background = `radial-gradient(circle at 50% 52%,transparent ${k}%,#180c18 ${k + .5}%)`; await espera(32); }
  if (!cierra) t.style.opacity = 0;
}
function coloca(sala, x) { Object.assign(E, { sala, x, y: SUELO_Y, dir: 0, cam: x, ade: 0, meta: null, andado: 0, quieto: 0 }); mira(); }
async function escalera() { // andar hasta el hueco, telón y aparecer en la otra planta, o en la historia
  if (E.modo !== 'andar' || !(ENTRADAS[E.cerca]?.escalera || ENTRADAS[E.cerca]?.juega)) return;
  E.va = ENTRADAS[E.cerca]; E.xe = E.x; E.tE = 0; E.modo = 'escalera'; suelta(); mandos(false); mira();
  await espera(1450); await telon(true);
  if (E.va.juega) {
    try { await trae(E.va.juega); } catch { coloca(E.va.sala, E.va.x); await telon(false); E.modo = 'andar'; mandos(true); return; } // sin conexión: se queda en casa
    E.modo = 'pss'; Musica.sitio(ENTRADAS.map(() => 99), 0); Musica.historia(true, HISTORIAS[E.va.juega].fondo); viste(menu, 'salir'); menu.setAttribute('aria-label', 'Salir a la habitación'); menu.classList.remove('nada');
    $('marco').classList.add('historia'); hist = HISTORIAS[E.va.juega]; hist.empieza();
    if (!vistas.includes(E.va.juega)) { vistas.push(E.va.juega); try { localStorage.setItem('333_vistas', JSON.stringify(vistas)); } catch {} }
    dedo.pulsa = false; await telon(false); return;
  }
  coloca(E.va.escalera.sala, E.va.escalera.x); E.modo = 'quieto'; await espera(150); await telon(false);
  E.modo = 'andar'; mandos(true); mira();
}
verbo.onclick = escalera;
async function sale() { // de la historia a la habitación, junto a la cama
  if (E.saliendo) return; E.saliendo = true; await telon(true);
  Musica.historia(false); $('marco').classList.remove('historia'); atras.classList.add('nada'); dicho.classList.add('nada'); E.modo = 'quieto'; mandos(false); coloca(E.va.sala, E.va.x); viste(menu, 'menu'); menu.setAttribute('aria-label', 'Elegir música'); nombre.classList.add('nada'); verbo.classList.add('nada');
  await telon(false); E.saliendo = false; E.modo = 'andar'; mandos(true); E.cerca = -1; mira();
}
menu.onclick = () => { // elegir canción sin moverse del sitio; dentro de una historia, este botón es SALIR
  if (E.modo === 'pss') return sale();
  if (E.modo === 'andar') { E.modo = 'quieto'; suelta(); abreCintas(); }
};
const abreCintas = () => $('cintas').classList.add('ver');
jugar.onclick = empieza;
musica.onclick = () => { Musica.toca(tema < 4 ? tema : -1); abreCintas(); };
listo.onclick = () => { $('cintas').classList.remove('ver'); if (E.modo === 'quieto') { E.modo = 'andar'; mira(); } };
for (const [b, k] of [[izq, 'i'], [der, 'd']]) {
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} E.meta = null; teclas[k] = true; botones(); });
  for (const s of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(s, () => { teclas[k] = false; botones(); });
}
// tocar la habitación: el personaje va hasta allí
lienzo.addEventListener('pointerdown', e => {
  if (E.modo !== 'andar') return;
  const r = lienzo.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W;
  const L = SALAS[E.sala]; E.meta = Math.max(L.min, Math.min(L.max, E.cam + (px - W / 2) * (SUELO_Y - .2) / foco()));
});
// soniditos de las cartelas; el navegador solo deja sonar a partir del primer toque
$('marco').addEventListener('pointerdown', () => Musica.abre(), true);
$('marco').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const i = cintas.indexOf(b);
  if (i >= 0) Musica.sonidito(i); else if (b === jugar) Musica.sonidito('jugar'); else if (b === musica) Musica.sonidito('abre'); else if (b === listo) Musica.sonidito('cierra');
  else if (b === menu) Musica.sonidito(E.modo === 'pss' ? 'cierra' : 'abre'); else if (b === verbo && E.modo === 'andar') Musica.sonidito('entra');
}, true);
// dentro de una historia: el dedo, en cualquier sitio, hace avanzar; y hacia los lados, girar
const dedo = { pulsa: false, atras: false, lado: 0, toque: null, verbo: false };
const enX = e => { const r = lienzo.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
$('marco').addEventListener('pointerdown', e => {
  if (E.modo !== 'pss' || e.target.closest('#volver,#izq,#der')) return;
  e.preventDefault(); if (e.target.closest('#atras')) { dedo.id = e.pointerId; dedo.atras = true; return; } if (e.target.closest('#verbo')) { dedo.verbo = true; if (hist.P.accion) return; } const [x, y] = enX(e); dedo.id = e.pointerId; dedo.pulsa = true; dedo.lado = Math.max(-1, Math.min(1, (x - .5) * 3)); if (e.target === lienzo) dedo.toque = [x, y];
});
addEventListener('pointermove', e => { if (dedo.pulsa && e.pointerId === dedo.id) dedo.lado = Math.max(-1, Math.min(1, (enX(e)[0] - .5) * 3)); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === dedo.id) dedo.pulsa = dedo.atras = false; });
const TECLA = { ArrowLeft: 'i', a: 'i', ArrowRight: 'd', d: 'd' };
addEventListener('keydown', e => {
  if (E.modo === 'pss') { if (e.key === 'ArrowUp' || e.key === ' ') { e.preventDefault(); if (!e.repeat) { dedo.lado = 0; dedo.verbo = true; } if (!hist.P.accion) dedo.pulsa = true; } if (e.key === 'ArrowDown') { e.preventDefault(); dedo.atras = true; } const k = TECLA[e.key]; if (k) { teclas[k] = true; botones(); } return; }
  const k = TECLA[e.key]; if (k && E.modo === 'andar') { e.preventDefault(); E.meta = null; teclas[k] = true; botones(); }
  if (e.key === 'ArrowUp' || e.key === 'Enter' && document.activeElement === document.body) escalera();
});
addEventListener('keyup', e => { if (e.key === 'ArrowUp' || e.key === ' ') dedo.pulsa = false; if (e.key === 'ArrowDown') dedo.atras = false; const k = TECLA[e.key]; if (k) { teclas[k] = false; botones(); } });
addEventListener('blur', suelta); addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', mide); addEventListener('resize', mide);

function cartela(n) { verbo.classList.toggle('nada', !n); if (!n) return; viste(verbo, n); verbo.setAttribute('aria-label', n.slice(2).toLowerCase()); verbo.classList.remove('salta'); void verbo.offsetWidth; verbo.classList.add('salta'); if (E.modo === 'andar') Musica.sonidito('asoma', .035); }
const lejos = (e, x) => e.sala === E.sala ? Math.abs(e.x - x) : 99;
function mira() {
  const c = E.modo === 'andar' ? ENTRADAS.findIndex(e => lejos(e, E.x) < .75) : -1;
  if (c === E.cerca) return; E.cerca = c;
  const e = ENTRADAS[c];
  nombre.classList.toggle('nada', !e); verbo.classList.toggle('nada', !(e?.escalera || e?.juega));
  if (e) viste(nombre, e.nombre);
  if (e?.escalera || e?.juega) cartela(e.juega ? 'v_ENTRAR' : 'v_' + e.escalera.verbo);
}

function avanza(dt) {
  const seg = Math.floor(E.t); E.t += dt; if (seg !== Math.floor(E.t) && E.sala === 'cuarto' && E.modo !== 'pss' && E.x < 5) Musica.reloj();
  if (E.modo === 'pss') { dedo.anda = +teclas.d - +teclas.i; hist.avanza(dt, dedo); atras.classList.toggle('nada', !hist.andando()); dedo.toque = null; dedo.verbo = false; return; }
  if (E.modo === 'andar') {
    let d = (teclas.d ? 1 : 0) - (teclas.i ? 1 : 0);
    if (!d && E.meta !== null) { const f = E.meta - E.x; if (Math.abs(f) < VEL * dt) { E.x = E.meta; E.meta = null; } else d = Math.sign(f); }
    const x = Math.max(SALAS[E.sala].min, Math.min(SALAS[E.sala].max, E.x + d * VEL * dt));
    if (x === E.x) d = 0;
    if (d) { E.mira = d; const a = E.andado; E.andado += Math.abs(x - E.x) / ZANCADA; if (Math.floor(a * 2) !== Math.floor(E.andado * 2)) Musica.paso(); E.quieto = 0; }
    else { if (E.dir) E.andado = 0; E.quieto += dt; }
    E.x = x; E.dir = d; mira(); Musica.sitio(ENTRADAS.map(e => lejos(e, x)), dt);
  }
  if (E.modo === 'escalera') {
    const a = Math.floor(E.tE * 3.4); E.tE += dt; const k = Math.min(1, E.tE / 1.5);
    E.x = E.xe + (E.va.x - E.xe) * Math.min(1, k * 2.5); E.y = SUELO_Y + (E.va.juega ? 1.6 : 2.3) * k; if (Math.floor(E.tE * 3.4) !== a && k < 1) Musica.paso();
  }
  E.ade += (E.dir * .28 - E.ade) * (1 - Math.exp(-1.5 * dt));
  E.cam += (E.x + E.ade - E.cam) * (1 - Math.exp(-3.4 * dt));
  E.luz = E.luz.map((l, i) => l + ((i === E.cerca ? .36 : .15) - l) * (1 - Math.exp(-6 * dt)));
  E.puerta += ((E.sala === 'cuarto' && Math.abs(E.x - 7.3) < 1.15 ? 3 : 0) - E.puerta) * (1 - Math.exp(-7 * dt));
  E.nevera += ((E.sala === 'cocina' && Math.abs(E.x - 3.9) < 1.1 ? 3 : 0) - E.nevera) * (1 - Math.exp(-7 * dt));
}

// ---------- dibujo
const foco = () => 600 * H / 1200;
function malla(n) {
  const m = mallas[n]; gl.bindVertexArray(m.va);
  for (const [t, a, c] of m.g) { gl.bindTexture(gl.TEXTURE_2D, texturas[t]); gl.drawArrays(gl.TRIANGLES, a, c); }
}
const V = { x: 0, y: .2, z: 1.45, hz: .4333 }, N = { c: [0, 0, 0], d: [1, 1, 0], curva: [0, 0] }; // cámara y niebla
function lente(P) {
  gl.useProgram(P.p); gl.uniform3f(P.u.cam, V.x, V.y, V.z); gl.uniform3f(P.u.lente, 2 * foco() / W, 2 * foco() / H, 1 - 2 * V.hz);
  if (P.u.nc) { gl.uniform3f(P.u.nc, ...N.c); gl.uniform3f(P.u.nd, ...N.d); }
  gl.uniform2f(P.u.curva, ...(P === Pcuarto ? N.curva : [0, 0])); if (P.u.tinte) gl.uniform3f(P.u.tinte, 1, 1, 1);
}
function plano(modo, o, a, b, extra = {}) {
  const u = Pplano.u; gl.uniform1i(u.modo, modo); gl.uniform3f(u.o, ...o); gl.uniform3f(u.a, ...a); gl.uniform3f(u.b, ...b);
  gl.uniform1f(u.giro, extra.giro || 0); if (extra.color) gl.uniform4f(u.color, ...extra.color); if (extra.t) gl.bindTexture(gl.TEXTURE_2D, texturas[extra.t]);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
function limpia(a, b, c) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, W, H);
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clearColor(a, b, c, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}
function sombra(x, y, z, ancho, k) { gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); plano(1, [x, y - .24, z], [ancho * 2, 0, 0], [0, .52, 0], { color: [0, 0, 0, k] }); gl.depthMask(true); gl.disable(gl.BLEND); }
function luz(f) { gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST); f(); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); }
function dibuja() {
  if (E.modo === 'pss') hist.dibuja(); else casa();
  // a la pantalla
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(vacio);
  gl.useProgram(Pfinal.p); gl.uniform1f(Pfinal.u.s, Math.floor(E.t * 12) % 60); gl.bindTexture(gl.TEXTURE_2D, ftx); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function casa() {
  Object.assign(V, { x: E.cam, y: .2, z: 1.45, hz: .4333 }); N.d = [1, 1, 0]; N.curva = [0, 0]; limpia(.45, .32, .33);
  lente(Pcuarto); gl.uniform3f(Pcuarto.u.sube, 0, 0, 0); malla(E.sala);
  if (E.sala === 'cuarto') {
    if (Math.abs(E.cam - 7.3) < 4) malla('arm' + Math.round(E.puerta));
    if (E.cam < 5) malla('oso' + (E.modo === 'menu' || Math.floor(E.t / 1.6) % 4 === 0 ? [0, 1, 2, 1][Math.floor(E.t * 6) % 4] : 0));
  } else if (E.sala === 'calle') {
    malla('cielo'); // la ballena cruza el cielo despacio, y da la vuelta
    const t = Math.floor(E.t * 12) / 12; gl.uniform3f(Pcuarto.u.sube, 21 - (t * .35 + 8) % 34, 15, 8.4 + .5 * Math.sin(t * .5)); malla('ballena');
  } else {
    malla('nev' + Math.round(E.nevera));
    gl.uniform3f(Pcuarto.u.sube, 0, 0, .07 * Math.sin(Math.floor(E.t * 12) / 12 * 1.7)); malla('flota');
  }
  gl.bindVertexArray(vacio); lente(Pplano);
  // luces y sombra
  sombra(E.x, E.y, .02, .42, .62);
  luz(() => ENTRADAS.forEach((e, i) => { if (lejos(e, E.cam) < 4) { const r = e.h[2] * 1.1; plano(2, [e.x, e.h[0], e.h[1] - r], [2 * r, 0, 0], [0, 0, 2 * r], { color: [...e.luz, E.luz[i]] }); } }));
  // el cartel rojo flota sobre las historias que aún no se han visitado en este móvil
  ENTRADAS.forEach(e => { if (e.juega && !vistas.includes(e.juega) && lejos(e, E.cam) < 4 && E.modo !== 'menu') plano(0, [e.x, 3.1, 2.14 + .05 * Math.sin(Math.floor(E.t * 12) / 12 * 3)], [1.25, 0, 0], [0, 0, .34], { t: 'nueva' }); });
  // el personaje
  let pose, giro = 0;
  if (E.modo === 'escalera') pose = E.va.juega === 'pss' ? ['gatas', 'gatas_1', 'gatas2', 'gatas_3'][Math.floor(E.tE * 7) % 4] : ['espalda', 'espalda_m', 'espalda2', 'espalda_m'][Math.floor(E.tE * 7) % 4];
  else if (E.dir) { pose = 'anda' + Math.floor(E.andado * 8) % 8; giro = E.dir < 0 ? 1 : 0; }
  else pose = E.cerca === 4 ? 'arriba_' : 'quieto';
  const s = DATOS.s[pose];
  plano(0, [E.x + (giro ? -s.c : s.c), E.y, .012 + E.z], [s.w, 0, 0], [0, 0, s.h], { t: 's_' + pose, giro });
}
const M = {
  gl, V, vacio, malla, plano, lente, foco, limpia, sombra, luz, programa, PROY, NIEBLA, sprite: n => DATOS.s[n],
  camara: P => lente(P), textura: n => gl.bindTexture(gl.TEXTURE_2D, texturas[n]),
  niebla: (c, a, b, k) => { N.c = c; N.d = [a, b, k]; lente(Pcuarto); }, curva: (a, b) => { N.curva = [a, b]; },
  cuarto: (x, y, z) => { gl.useProgram(Pcuarto.p); gl.uniform3f(Pcuarto.u.sube, x, y, z); }, tinte: c => { gl.useProgram(Pcuarto.p); gl.uniform3f(Pcuarto.u.tinte, ...c); },
  // andar dentro de una historia: de espaldas, de frente al volver atrás, o de lado
  camina: P => {
    const v = Math.hypot(P.v, P.vx), i = Math.floor(P.andado / 1.42 * 8) % 8; if (v < .15) return ['espalda_m', 0];
    return Math.abs(P.vx) > Math.abs(P.v) + .2 ? ['anda' + i, P.vx < 0 ? 1 : 0] : [(P.v < 0 ? 'frente' : 'vade') + i, 0];
  },
  planos: () => { gl.bindVertexArray(vacio); lente(Pplano); }, cartela, dice: n => { dicho.classList.toggle('nada', !n); if (n) viste(dicho, n); }, ayuda: n => { nombre.classList.toggle('nada', !n); if (n) viste(nombre, n); },
  rayo: ([x, y]) => { const b = (y - V.hz) * H / foco(); if (b <= .03) return null; const d = V.z / b; return [V.x + (x - .5) * W / foco() * d, V.y + d]; }, // punto del mar que se toca
  destello: async () => { const t = $('tapa'); t.style.background = '#ffd9ec'; for (let i = 0; i <= 10; i++) { t.style.opacity = 1 - i / 10; await espera(45); } }, fin: () => sale(), telon, flechas: si => { izq.classList.toggle('abajo', !si); der.classList.toggle('abajo', !si); }
};
const HISTORIAS = { pss: Pss(M), nino: Nino(M) };
function bucle(ms) {
  requestAnimationFrame(bucle); if (parado) return;
  const dt = ultimo ? Math.min(.05, (ms - ultimo) / 1000) : 0; ultimo = ms; avanza(dt); dibuja();
}
(async () => {
  await cargaTodo(DATOS);
  mide(); $('aviso').remove(); window.JUEGO = E; Object.defineProperty(E, 'pss', { get: () => hist?.P }); requestAnimationFrame(bucle);
  for (const k in HISTORIAS) await trae(k).catch(() => {});
})();
}
