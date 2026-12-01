// Genera capturas y videos de portfolio contra una instancia LOCAL con el seed de demo-seed.py.
// Uso: BASE_URL=http://localhost:8000 DEMO_CONTRASENA=... OUT=portfolio-assets/statsline node scripts/demo-capturas.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE_URL || 'http://localhost:8000';
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE)) throw new Error('Solo contra una instancia local');
const OUT = path.resolve(process.env.OUT || 'portfolio-assets/statsline');
const TMP = path.join(OUT, '_tmp');
const EMAIL = 'demo@example.com';
const PASS = process.env.DEMO_CONTRASENA;
if (!PASS) throw new Error('Falta DEMO_CONTRASENA');
fs.mkdirSync(TMP, { recursive: true });
const esp = (ms) => new Promise((r) => setTimeout(r, ms));
// Oculta cualquier caret/cursor de debug y evita scrollbars raras
const CSS = '*{caret-color:transparent !important}';

async function ids(request) {
  const r = {};
  for (const [k, nombre] of [['arias', 'Arias'], ['rojo', 'Rojo'], ['garcia', 'García']]) {
    const j = await (await request.get(`${BASE}/api/v1/jugadores?nombre=${encodeURIComponent(nombre)}&posicion=defensor`)).json();
    r[k] = j.resultados.find((x) => x.nombre.includes(nombre)).id;
  }
  return r;
}

(async () => {
  const b = await chromium.launch();
  // Sesión: se loguea una vez y se reutiliza (así la contraseña nunca se graba en video)
  const ctx0 = await b.newContext({ viewport: { width: 1600, height: 1000 }, locale: 'es-AR' });
  const p0 = await ctx0.newPage();
  await p0.goto(BASE + '/ingresar');
  await p0.getByLabel('Correo electrónico').fill(EMAIL);
  await p0.getByLabel('Contraseña').fill(PASS);
  await p0.getByRole('button', { name: 'Ingresar' }).click();
  await p0.waitForURL(/buscar/);
  await p0.getByRole('button', { name: 'Saltar guía' }).click();
  const estado = path.join(TMP, 'estado.json');
  await ctx0.storageState({ path: estado });
  const ID = await ids(ctx0.request);
  const quitarRojo = () => ctx0.request.delete(`${BASE}/api/v1/seguimiento/${ID.rojo}`);

  const nuevoCtx = (opts = {}) => b.newContext({ locale: 'es-AR', ...opts });
  const listo = async (p) => { await p.addStyleTag({ content: CSS }); await esp(1200); };

  // ---------- ESCRITORIO ----------
  const d = await nuevoCtx({ viewport: { width: 1600, height: 1000 } });
  const pd = await d.newPage();
  const shot = (p, n, o = {}) => p.screenshot({ path: path.join(OUT, n), ...o });

  await pd.goto(BASE + '/'); await esp(5500); await shot(pd, '01-inicio.png');
  await pd.goto(BASE + '/ingresar'); await listo(pd);
  await pd.getByLabel('Correo electrónico').fill(EMAIL);
  await pd.getByLabel('Contraseña').fill(PASS);
  await shot(pd, '02-ingresar.png');
  await d.close();

  const s = await nuevoCtx({ viewport: { width: 1600, height: 1000 }, storageState: estado });
  const ps = await s.newPage();
  await ps.goto(BASE + '/buscar'); await listo(ps);
  await ps.getByLabel('Posición', { exact: true }).selectOption({ label: 'Defensor' });
  await ps.getByLabel('Liga', { exact: true }).selectOption({ label: 'Liga Profesional' });
  await ps.getByLabel(/Presupuesto máximo/i).fill('2000000');
  await shot(ps, '03-buscar-filtros.png');
  await ps.getByRole('button', { name: 'Ver resultados' }).click(); await esp(2500);
  await shot(ps, '04-buscar-resultados.png');
  await ps.goto(`${BASE}/ficha/${ID.arias}`); await esp(3500); await shot(ps, '05-ficha-jugador.png');
  await ps.goto(`${BASE}/comparar?ids=${ID.arias},${ID.rojo}`); await esp(4000); await shot(ps, '06-comparar-misma-fuente.png');
  await ps.goto(`${BASE}/comparar?ids=${ID.arias},${ID.garcia}`); await esp(4000); await shot(ps, '07-comparar-aviso-fuentes.png');
  await quitarRojo();
  await ps.goto(BASE + '/seguimiento'); await esp(3000); await shot(ps, '08-seguimiento.png');
  await s.close();

  // ---------- CELULAR ----------
  const m = await nuevoCtx({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, storageState: estado });
  const pm = await m.newPage();
  const mshot = (n) => pm.screenshot({ path: path.join(OUT, n) });
  await pm.goto(BASE + '/buscar?posicion=defensor&liga_id=1&presupuesto_max=2000000'); await esp(3000); await mshot('09-movil-buscar-resultados.png');
  await pm.goto(`${BASE}/ficha/${ID.arias}`); await esp(3500); await mshot('10-movil-ficha-jugador.png');
  await pm.goto(`${BASE}/comparar?ids=${ID.arias},${ID.garcia}`); await esp(4000); await mshot('11-movil-comparar-aviso-fuentes.png');
  await pm.goto(BASE + '/seguimiento'); await esp(3000); await mshot('12-movil-seguimiento.png');
  await m.close();
  const mi = await nuevoCtx({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pmi = await mi.newPage(); await pmi.goto(BASE + '/'); await esp(5500);
  await pmi.screenshot({ path: path.join(OUT, '13-movil-inicio.png') }); await mi.close();

  // ---------- VIDEOS ----------
  const grabar = async (nombre, guion) => {
    const dir = path.join(TMP, nombre); fs.rmSync(dir, { recursive: true, force: true });
    const c = await nuevoCtx({ viewport: { width: 1280, height: 800 }, storageState: estado, recordVideo: { dir, size: { width: 1280, height: 800 } } });
    const p = await c.newPage(); await p.goto(BASE + '/buscar'); await p.addStyleTag({ content: CSS }); await esp(1000);
    await guion(p); await c.close();
    const f = fs.readdirSync(dir).find((x) => x.endsWith('.webm'));
    fs.copyFileSync(path.join(dir, f), path.join(OUT, nombre + '.webm'));
  };

  await quitarRojo();
  await grabar('14-video-buscar-ficha-seguimiento', async (p) => {
    await esp(800);
    await p.getByLabel('Posición', { exact: true }).selectOption({ label: 'Defensor' }); await esp(700);
    await p.getByLabel('Liga', { exact: true }).selectOption({ label: 'Liga Profesional' }); await esp(700);
    await p.getByLabel(/Presupuesto máximo/i).pressSequentially('2000000', { delay: 90 }); await esp(700);
    await p.getByRole('button', { name: 'Ver resultados' }).click(); await esp(2200);
    await p.getByRole('article').filter({ hasText: 'Rojo' }).getByRole('link', { name: /^Ver ficha/ }).click(); await esp(2500);
    await p.getByRole('button', { name: /Guardar en seguimiento/ }).click(); await esp(2500);
  });
  await quitarRojo();
  await grabar('15-video-comparar-aviso-fuentes', async (p) => {
    await esp(600);
    await p.getByLabel('Posición', { exact: true }).selectOption({ label: 'Defensor' }); await esp(700);
    await p.getByRole('button', { name: 'Ver resultados' }).click(); await esp(1800);
    await p.getByRole('checkbox', { name: /Comparar a Santiago Arias/ }).check(); await esp(900);
    for (let i = 0; i < 8; i++) {
      const g = p.getByRole('checkbox', { name: /Comparar a Martín García/ });
      if (await g.count()) { await g.check(); break; }
      await p.getByRole('button', { name: /Siguiente|Página siguiente/ }).first().click(); await esp(1000);
    }
    await esp(900);
    await p.getByRole('button', { name: 'Comparar 2' }).click(); await esp(3500);
    await p.mouse.wheel(0, 500); await esp(2500);
  });
  await quitarRojo();
  await ctx0.close();
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
