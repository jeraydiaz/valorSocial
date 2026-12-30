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

## Protección de `main`

La regla «Proteger main» de GitHub impide:

- subir cambios sin una petición de cambios
- fusionar si no pasa la comprobación «Verificar»
- borrar la rama o reescribir su historial

No exige la aprobación de otra persona, porque GitHub no permite aprobar las peticiones propias. Si se suma alguien al proyecto, conviene exigir una.

Al fusionar, usa **«Create a merge commit»** para que `develop` y `main` no se desincronicen, y no borres `develop`.

La regla se consulta en **Settings > Rules > Rulesets**. Hay una copia en `.github/reglas/proteger-main.json` para volver a importarla; cambiar ese archivo no cambia la regla.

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

## Problemas frecuentes

| Síntoma | Qué hacer |
| --- | --- |
| El push no se publica | Comprueba que la rama es `develop` o `main` y mira el estado con `deployment list`. |
| El despliegue falla | Ejecuta `npm run verificar` en `v2/`: es casi siempre una prueba que falla. |
| `Unable to locate credentials` | La sesión de AWS ha caducado: `aws login --profile personal`. |
| «Verificar» no aparece en la petición | Comprueba en la pestaña Actions que el flujo se ha iniciado. |

## Coste

El plan **Basic** de Amplify cuesta 0 USD al mes. Límites consultados en diciembre de 2026:

- 100 GB de transferencia y 1 millón de peticiones al mes. Al superarlos no se cobra: **el sitio deja de servirse hasta el mes siguiente**.
- 5 horas de vCPU al mes para construir. Al agotarlas no se puede publicar hasta el mes siguiente.

El plan gratuito de la cuenta de AWS termina el **30 de junio de 2027**. Antes de esa fecha hay que pasar la cuenta al plan de pago; Amplify Basic sigue costando 0 USD. Fuente: [precios de Amplify](https://aws.amazon.com/amplify/pricing/).

## Seguridad

- Amplify no permite cabeceras HTTP propias en sitios estáticos, así que la CSP va en una etiqueta `<meta>` (`src/csp.json`).
- El entorno de desarrollo no se indexa, pero **es público** para quien tenga la URL.
