# Asistente de Valor Social · v2

Aplicación web estática que calcula el **Valor Social Integrado (VSI)** de una organización. Hay dos asistentes:

| Asistente | Ruta | Vademécum |
| --- | --- | --- |
| Universidades | `/universidades/` | Centros universitarios |
| Economía Social | `/economia-social/` | Entidades de inclusión |

Todo ocurre en el navegador: no hay servidor, base de datos ni claves. Los datos se guardan en el `localStorage` del dispositivo.

## Uso

Requiere Node.js 22 o posterior. No hay dependencias que instalar.

```bash
npm run servir      # construye y abre http://localhost:4173
npm run probar      # pruebas
npm run construir   # genera dist/ (ENTORNO=dev por defecto; ENTORNO=prod para producción)
```

## Entornos

| Entorno | Rama | Entorno de Amplify | Buscadores |
| --- | --- | --- | --- |
| Desarrollo | `develop` | `preview` | No se indexa |
| Producción | `main` | `production` | Se indexa |

Producción: https://valor-social.amplify.app · Desarrollo: https://preview-plnx--valor-social.amplify.app

## Documentación

- [docs/uso.md](docs/uso.md): cómo se usa y cómo calcula.
- [docs/despliegue.md](docs/despliegue.md): publicación, AWS y costes.
- [docs/decisiones.md](docs/decisiones.md): por qué está hecha así y qué queda pendiente.
- [AGENTS.md](AGENTS.md): guía del código para personas y agentes de IA.

## Limitación conocida

Los botones «Extraer con Claude» y «Redactar textos con Claude» solo aparecen cuando la página se abre dentro de claude.ai, igual que en la versión original. En la web desplegada quedan ocultos y se usa el análisis por palabras clave.
