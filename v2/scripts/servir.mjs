/** Construye y sirve dist/ en http://localhost:4173 (PUERTO para cambiarlo). Solo para desarrollo local. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { construir } from './construir.mjs';

const raiz = construir({ entorno: process.env.ENTORNO || 'dev' });
const puerto = Number(process.env.PUERTO || 4173);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8' };

createServer(async (pet, res) => {
  try {
    let ruta = normalize(decodeURIComponent(new URL(pet.url, 'http://localhost').pathname));
    if (ruta.endsWith(sep)) ruta += 'index.html';
    const cuerpo = await readFile(join(raiz, ruta));
    res.writeHead(200, { 'content-type': TIPOS[extname(ruta)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(cuerpo);
  } catch {
    res.writeHead(404, { 'content-type': TIPOS['.html'] }).end(await readFile(join(raiz, '404.html')));
  }
}).listen(puerto, '127.0.0.1', () => console.log(`Asistente disponible en http://localhost:${puerto}`));
