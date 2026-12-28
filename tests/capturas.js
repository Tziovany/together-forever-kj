// Toma capturas de pantalla como evidencia: node tests/capturas.js
// Usa Chrome o Edge en modo headless. Cada captura usa un perfil limpio.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const NAVEGADORES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
];
const navegador = NAVEGADORES.find(p => fs.existsSync(p));
if (!navegador) throw new Error('No encontré Chrome ni Edge');

const raiz = path.join(__dirname, '..');
const salida = path.join(raiz, 'evidencias');
const url = archivo => pathToFileURL(path.join(raiz, archivo)).href;

const CAPTURAS = [
  ['02-catalogo-escritorio.png', url('index.html'), '1366,2600'],
  ['03-catalogo-celular.png', url('tests/marco-celular.html') + '?src=index.html', '520,1800'],
  ['04-detalle-producto-escritorio.png', url('index.html') + '#producto=cuadro-corazon-qr', '1366,900'],
  ['05-detalle-producto-celular.png', url('tests/marco-celular.html') + '?src=index.html%23producto%3Dramo-amarillo', '520,1800'],
  ['06-pos-ingreso.png', url('pos/index.html'), '1366,800'],
  ['07-pos-pedidos-demo.png', url('pos/index.html') + '?demo=1', '1366,1150'],
  ['09-pos-celular-demo.png', url('tests/marco-celular.html') + '?src=pos/index.html%3Fdemo%3D1', '520,1800'],
  ['10-logo-propuesta.png', url('logo.html'), '1200,1000']
];

for (const [nombre, direccion, tamano] of CAPTURAS) {
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'km-captura-'));
  execFileSync(navegador, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    `--user-data-dir=${perfil}`, `--window-size=${tamano}`,
    '--virtual-time-budget=5000', `--screenshot=${path.join(salida, nombre)}`, direccion
  ], { stdio: 'ignore' });
  fs.rmSync(perfil, { recursive: true, force: true });
  console.log('✔', nombre);
}
