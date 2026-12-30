# Despliegue en AWS Amplify

Amplify está conectado al repositorio de GitHub. En cada push ejecuta las pruebas, construye el sitio y lo publica. Si falla una prueba, no se publica y sigue en línea la versión anterior.

| Rama | Entorno de Amplify | URL |
| --- | --- | --- |
| `develop` | `preview` | https://preview-plnx--valor-social.amplify.app |
| `main` | `production` | https://valor-social.amplify.app |

Las demás ramas y las peticiones de cambios no se publican. GitHub Actions ejecuta las pruebas en `develop`, en `main` y en las peticiones de cambios.

## Trabajo diario

1. Crea una rama desde `develop` y abre una petición de cambios hacia `develop`.
2. Al fusionarla, se publica en desarrollo. Revísala allí.
3. Abre una petición de cambios de `develop` a `main`. **Al fusionarla, se publica en producción.**

Para volver atrás, revierte el commit en `main` con `git revert` y envíalo.

## Proteger producción

Todo lo que llega a `main` se publica sin más aprobación. Para evitar envíos directos, en GitHub, **Settings > Rules > Rulesets**, crea una regla para `main` que exija:

- una petición de cambios antes de fusionar
- que pase la comprobación «Verificar»

## Configuración

- `amplify.jsonc`: instalación, construcción y carpeta de salida.
- Carpeta raíz de la aplicación en Amplify: `v2`.
- Variable `ENTORNO` en Amplify: `dev` en `preview` y `prod` en `production`. Decide si los buscadores pueden indexar el sitio.

Para consultarla o cambiarla hace falta AWS CLI v2 con el perfil del proyecto (región `eu-north-1`):

```bash
aws login --profile personal
aws amplifygen3 app get --app valor-social --profile personal
aws amplifygen3 deployment list --app valor-social --env production --profile personal
```

## Coste

El plan **Basic** de Amplify cuesta 0 USD al mes. Límites consultados en diciembre de 2026:

- 100 GB de transferencia y 1 millón de peticiones al mes. Al superarlos no se cobra: **el sitio deja de servirse hasta el mes siguiente**.
- 5 horas de vCPU al mes para construir. Al agotarlas no se puede publicar hasta el mes siguiente.

El plan gratuito de la cuenta de AWS termina el **30 de junio de 2027**. Antes de esa fecha hay que pasar la cuenta al plan de pago; Amplify Basic sigue costando 0 USD. Fuente: [precios de Amplify](https://aws.amazon.com/amplify/pricing/).

## Seguridad

- Amplify no permite cabeceras HTTP propias en sitios estáticos, así que la CSP va en una etiqueta `<meta>` (`src/csp.json`).
- El entorno de desarrollo no se indexa, pero **es público** para quien tenga la URL.
