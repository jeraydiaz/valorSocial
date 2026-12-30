# Despliegue en AWS Amplify

GitHub Actions prueba y construye el sitio, y lo sube ya construido a Amplify. No se guardan claves de AWS en GitHub: se usan credenciales temporales (OIDC).

```
develop ──> pruebas ──> entorno «dev» de GitHub  ──> «preview» de Amplify
main    ──> pruebas ──> entorno «prod» de GitHub ──> «production» de Amplify
```

Hasta completar esta guía, el flujo solo ejecuta las pruebas.

## Coste

El plan **Basic** de Amplify cuesta 0 USD al mes y es el predeterminado. Límites consultados en diciembre de 2026:

- 100 GB de transferencia y 1 millón de peticiones al mes.
- 2 entornos por aplicación, justo los que usamos.
- Al superar un límite no se cobra: **el sitio deja de servirse hasta el mes siguiente**.

Comprueba el plan en la consola de Amplify, en «Amplify plan». Un dominio propio en Route 53 se paga aparte. Fuente: [precios de Amplify](https://aws.amazon.com/amplify/pricing/).

## Puesta en marcha (una sola vez)

### 1. Cuenta y herramientas

1. Crea la cuenta de AWS.
2. Instala la última versión de AWS CLI v2. Comprueba que `aws amplifygen3 help` funciona; si no, actualízala.
3. Inicia sesión con un perfil propio del proyecto, para no mezclarlo con otras cuentas:

```bash
aws configure set region eu-north-1 --profile personal
aws login --profile personal
aws sts get-caller-identity --profile personal
```

El proyecto está en Estocolmo (`eu-north-1`), la única región que permite esta cuenta. Todos los comandos llevan `--profile personal`; si usas otro nombre, cámbialo.

### 2. Crear la aplicación

```bash
cd v2
aws amplifygen3 create --name valor-social --profile personal
git diff amplify.jsonc
```

El comando puede reescribir `amplify.jsonc` y borrar sus comentarios. Si cambia `build` u `output_directory`, recupera el archivo con `git checkout amplify.jsonc`.

El nombre forma parte de la URL. Si no está disponible, elige otro y cámbialo también en `amplify.jsonc` y en el parámetro `NombreApp` del paso 3.

### 3. Dar permiso a GitHub

```bash
aws cloudformation deploy --profile personal \
  --stack-name valor-social-github \
  --template-file infra/github-oidc.yaml \
  --capabilities CAPABILITY_IAM

aws cloudformation describe-stacks --profile personal \
  --stack-name valor-social-github --query 'Stacks[0].Outputs'
```

Apunta `RolDevArn` y `RolProdArn`.

### 4. Configurar GitHub

En **Settings > Environments**, crea dos entornos:

| Entorno | Rama permitida | Variable `AWS_ROLE_ARN` | Protección |
| --- | --- | --- | --- |
| `dev` | `develop` | valor de `RolDevArn` | — |
| `prod` | `main` | valor de `RolProdArn` | «Required reviewers», recomendado |

En **Settings > Secrets and variables > Actions > Variables**, crea las variables del repositorio:

- `AWS_REGION` = `eu-north-1`
- `AMPLIFY_ACTIVO` = `true` (créala la última: activa los despliegues)

### 5. Crear la rama de desarrollo y desplegar

```bash
git switch -c develop
git push -u origin develop
```

Si `develop` ya existía, lanza el flujo desde **Actions > Run workflow**. La URL aparece en el paso «Desplegar».

## Trabajo diario

1. Crea una rama desde `develop` y abre una petición de cambios hacia `develop`.
2. Al integrarla, se publica en desarrollo.
3. Para publicar en producción, abre una petición de cambios de `develop` a `main`.

Para volver atrás, revierte el commit en `main` con `git revert` y envíalo.

## Problemas frecuentes

| Síntoma | Causa probable |
| --- | --- |
| `Not authorized to perform sts:AssumeRoleWithWebIdentity` | El identificador del repositorio no coincide. Pasa si se renombra o se transfiere. Revisa `RepositorioGitHub` en `infra/github-oidc.yaml`. |
| `AccessDenied` en una acción `amplifygen3:…` | Falta ese permiso. AWS no publica la lista mínima para sitios estáticos: añade la acción indicada al rol afectado. |
| `EntityAlreadyExists` al crear la pila | La cuenta ya tiene el proveedor de GitHub. Añade `--parameter-overrides CrearProveedor=no`. |
| El trabajo «Desplegar» se omite | Falta `AMPLIFY_ACTIVO=true` o la rama no es `develop` ni `main`. |

## Seguridad

- Cada rol solo puede desplegar en su entorno.
- Amplify no permite cabeceras HTTP propias en sitios estáticos, así que la CSP va en una etiqueta `<meta>` (`src/csp.json`).
- El entorno de desarrollo no se indexa, pero **es público** para quien tenga la URL.
