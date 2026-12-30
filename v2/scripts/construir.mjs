/**
 * Construye el sitio estático en dist/. No usa dependencias.
 *
 *   ENTORNO=dev|prod node scripts/construir.mjs   (por defecto, dev)
 *
 * Cada asistente (variante) se compone uniendo, en el orden de src/orden.json, los fragmentos de
 * src/comun/ y los de src/variantes/<id>/. Si un fragmento existe en la variante, se usa ese.
 * Todos los fragmentos de JavaScript comparten un único ámbito: no son módulos ES.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(RAIZ, 'src');
const leer = ruta => readFileSync(ruta, 'utf8');
const leerJson = ruta => JSON.parse(leer(ruta));

export const VARIANTES = readdirSync(join(SRC, 'variantes'), { withFileTypes: true })
  .filter(d => d.isDirectory()).map(d => d.name).sort();
export const ORDEN = leerJson(join(SRC, 'orden.json'));

/** Ruta del fragmento para una variante: la propia si existe; si no, la común; si no, null. */
export function rutaFragmento(variante, tipo, nombre) {
  const archivo = join(tipo, `${nombre}.${tipo}`);
  return [join(SRC, 'variantes', variante, archivo), join(SRC, 'comun', archivo)].find(existsSync) ?? null;
}

/** Sustituye {{clave}}. Falla si falta un texto, para no publicar marcadores sin resolver. */
export function rellenar(texto, valores, origen) {
  return texto.replace(/\{\{([a-z0-9_]+)\}\}/g, (_, clave) => {
    if (!(clave in valores)) throw new Error(`Falta el texto «${clave}» en ${origen}`);
    return valores[clave];
  });
}

/** Devuelve las piezas de una variante ya resueltas: HTML del cuerpo y JavaScript. */
export function componer(variante) {
  const config = leerJson(join(SRC, 'variantes', variante, 'variante.json'));
  for (const [clave, valor] of Object.entries(config.textos)) {
    // Los textos se insertan dentro de cadenas de JavaScript y de HTML.
    if (/['"`\\<>\n]|\$\{/.test(valor)) throw new Error(`El texto «${clave}» de ${variante} contiene un carácter no permitido`);
  }
  const unir = tipo => ORDEN[tipo].map(nombre => {
    const ruta = rutaFragmento(variante, tipo, nombre);
    if (!ruta) {
      if (ORDEN.opcionales.includes(nombre)) return '';
      throw new Error(`No existe el fragmento ${tipo}/${nombre} para ${variante}`);
    }
    return rellenar(leer(ruta), config.textos, `${variante} (${tipo}/${nombre})`);
  }).join('');
  return { config, html: unir('html'), js: unir('js') };
}

export function construir({ entorno = 'dev', destino = join(RAIZ, 'dist') } = {}) {
  if (!['dev', 'prod'].includes(entorno)) throw new Error(`ENTORNO no válido: «${entorno}». Usa dev o prod.`);
  const esc = (ruta, contenido) => {
    const final = join(destino, ruta);
    mkdirSync(dirname(final), { recursive: true });
    writeFileSync(final, contenido);
  };
  /** Publica un recurso con la huella del contenido en el nombre, para que la caché nunca quede obsoleta. */
  const recurso = (nombre, ext, contenido) => {
    const huella = createHash('sha256').update(contenido).digest('hex').slice(0, 10);
    const ruta = `recursos/${nombre}.${huella}.${ext}`;
    esc(ruta, contenido);
    return '/' + ruta;
  };
  const estilo = nombre => leer(join(SRC, 'comun', 'estilos', `${nombre}.css`));
  const pagina = nombre => leer(join(SRC, 'paginas', nombre));

  rmSync(destino, { recursive: true, force: true });
  const csp = leerJson(join(SRC, 'csp.json'));
  const politica = Object.entries(csp).map(([d, o]) => `${d} ${o.join(' ')}`).join('; ');
  const metaEntorno = `<meta http-equiv="Content-Security-Policy" content="${politica}">`
    + (entorno === 'prod' ? '' : '\n<meta name="robots" content="noindex, nofollow">');

  const rutaCss = recurso('app', 'css', estilo('base') + estilo('app'));
  for (const variante of VARIANTES) {
    const { config, html, js } = componer(variante);
    esc(`${variante}/index.html`, rellenar(pagina('variante.html'), {
      titulo: config.titulo, descripcion: config.descripcion, meta_entorno: metaEntorno,
      ruta_css: rutaCss, css_informe: estilo('informe'), cuerpo: html, ruta_js: recurso(variante, 'js', js),
    }, 'variante.html'));
  }
  const portada = { meta_entorno: metaEntorno, ruta_css: recurso('portada', 'css', pagina('portada.css')) };
  esc('index.html', rellenar(pagina('portada.html'), portada, 'portada.html'));
  esc('404.html', rellenar(pagina('404.html'), portada, '404.html'));
  esc('icono.svg', pagina('icono.svg'));
  esc('robots.txt', entorno === 'prod' ? 'User-agent: *\nAllow: /\n' : 'User-agent: *\nDisallow: /\n');
  return destino;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const entorno = process.env.ENTORNO || 'dev';
  console.log(`Sitio construido en ${construir({ entorno })} (entorno: ${entorno})`);
}
