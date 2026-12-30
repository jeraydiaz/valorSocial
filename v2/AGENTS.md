# Guía para agentes de IA

Aplicación estática en JavaScript sin dependencias ni framework. Código, textos y documentación, en español.

## Comandos

- `npm run probar`: pruebas. Ejecútalas después de cada cambio.
- `npm run construir`: genera `dist/`. No edites `dist/`.
- `npm run servir`: sitio en http://localhost:4173.

## Estructura

```
src/orden.json                 orden en que se unen los fragmentos
src/csp.json                   política de seguridad de contenido (CSP)
src/paginas/                   plantilla de los asistentes, portada, 404 e icono
src/comun/{html,js,estilos}/   lo que comparten los dos asistentes
src/variantes/<id>/            lo propio de cada asistente
  variante.json                título, descripción y textos que sustituyen a {{clave}}
  js/                          datos y reglas propias
scripts/                       construcción y servidor local
pruebas/                       pruebas con node:test
amplify.jsonc                  construcción en AWS Amplify, que publica en cada push
../.github/workflows/v2.yml    pruebas en GitHub (GitHub exige que esté en la raíz)
```

## Reglas que hay que conocer

1. **Los fragmentos de JS no son módulos.** Se unen en un único script y comparten ámbito. No uses `import` ni `export`. Una constante debe definirse en un fragmento anterior a su uso inmediato; las funciones se pueden usar antes.
2. **La variante tiene prioridad.** Si existe `variantes/<id>/js/x.js`, se usa en lugar de `comun/js/x.js`. Un cambio en un fragmento con versión por variante suele tener que hacerse en las dos.
3. **Un fragmento nuevo debe añadirse a `src/orden.json`.** Las pruebas fallan si falta.
4. **`{{clave}}` es solo para textos simples**, sin comillas, `<`, `>`, `\` ni `${`. La construcción falla si no se cumple.
5. **No cambies cálculos, proxies ni coeficientes sin una petición expresa.** Son decisiones metodológicas. `pruebas/calculo.test.mjs` fija los resultados.
6. **No cambies `prefijo_almacen`** (`vsiu`, `vsies`): las personas usuarias perderían los datos guardados.
7. **`#rep-css` debe seguir en línea en el HTML**: la exportación a HTML lee su contenido.
8. **Las librerías externas** (`nucleo/librerias-externas.js`) se cargan de jsDelivr con versión fija. Si cambias una, actualiza también `src/csp.json`.
9. **Escapa con `esc()`** todo dato de la persona usuaria antes de asignarlo a `innerHTML`.

## Flujo de trabajo

1. Trabaja en `develop` o en una rama que salga de ella. No se puede subir a `main` directamente.
2. Ejecuta `npm run verificar` antes de enviar. Cada push a `develop` se publica en desarrollo.
3. Producción se publica al fusionar una petición de cambios de `develop` a `main`. Esa fusión la decide una persona.
4. Si cambias el uso, el despliegue o una decisión técnica, actualiza el documento correspondiente de `docs/`.

## Dónde está cada cosa

| Tema | Fragmento de JS |
| --- | --- |
| Estado global `S` y guardado | `nucleo/estado` |
| Navegación entre pantallas | `nucleo/navegacion` |
| Variables, proxies y ODS | `datos/*` (por variante, salvo `ods`) |
| Valor de Mercado: partidas, cálculo, importación | `mercado/*` |
| Matriz sectorial MEFV-P | `mercado/matriz-mefv` |
| Documentos, análisis y propuesta | `no-mercado/paso1-*`, `analisis-*`, `paso2-propuesta` |
| Plantilla Excel: generar y leer | `no-mercado/paso3-*`, `paso4-*` |
| Suma final y doble conteo | `integrado/valor-integrado` (por variante) |
| Informe y exportación | `informe/*` |

## Glosario

- **VSI**: Valor Social Integrado = VSM + VSNM.
- **VSM**: Valor Social de Mercado, a partir de la cuenta de pérdidas y ganancias.
- **VSNM**: Valor Social de No Mercado, a partir de memorias y entrevistas.
- **Proxy**: precio de referencia por unidad de output (`li` inferior, `ce` centroide, `ls` superior, `pa` aplicada).
- **Vademécum**: catálogo de variables, outputs y proxies (`VAD`).
