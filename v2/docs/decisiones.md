# Decisiones técnicas

Registro de por qué la v2 está hecha así. Añade una entrada cuando cambies algo de esta lista.

## 1. Mantener intacta la lógica original (diciembre de 2026)

Los dos HTML originales se dividieron con un script, sin reescribir el código. El JavaScript resultante es idéntico al original, salvo dos líneas en blanco en Economía Social. Se comparó también en Chrome: importación, análisis, Excel, Word e informe dieron el mismo resultado en 17 puntos de control por asistente.

**Consecuencia:** los errores de los originales, si los hay, también están en la v2.

## 2. Fragmentos unidos en lugar de módulos ES

El código original comparte variables globales entre todas sus partes. Pasarlo a módulos obligaba a reescribirlo y podía alterar los cálculos. Por eso se divide en fragmentos que la construcción une en orden.

**Consecuencia:** no se puede usar `import` ni `export`, y el orden de `src/orden.json` importa.

## 3. Sin dependencias

La construcción, el servidor local y las pruebas usan solo Node.js. No hay paquetes que actualizar ni que auditar.

**Excepción:** ExcelJS, docx, Mammoth y PDF.js se cargan en el navegador desde jsDelivr con versión fija, igual que en los originales.

## 4. AWS Amplify con el plan Basic

Cuesta 0 USD, no genera cargos al superar los límites e incluye dos entornos, los que se necesitan. El sitio es estático: no hay servidor ni base de datos que mantener.

**Consecuencia:** al superar los límites, el sitio deja de servirse hasta el mes siguiente. Tampoco admite cabeceras HTTP propias ni muestra nuestra página 404.

## 5. Amplify publica desde GitHub

Primero publicaba GitHub Actions con roles temporales de AWS. Se cambió a la conexión directa entre Amplify y el repositorio, que es más sencilla y no necesita permisos de AWS en GitHub. Los roles y las variables se eliminaron.

Las pruebas forman parte de la construcción, así que un fallo impide publicar.

**Consecuencia:** no hay un paso de aprobación propio para producción. Lo sustituye la protección de `main`: fusionar la petición de cambios es aprobar la publicación.

## 6. Sin IA en la web publicada

Las funciones de Claude dependen de claude.ai. Ofrecerlas en la web exigiría un servidor, una clave de API de pago y control de acceso, y los documentos saldrían del navegador. Se aplaza hasta comprobar si el análisis por palabras clave es suficiente.

## Pendiente

- Al descargar un archivo, el mensaje sugiere «abre esta página en claude.ai». Viene del original y no tiene sentido en la web publicada (`src/comun/js/nucleo/visor-y-descargas.js`).
- La cuenta de AWS debe pasar al plan de pago antes del 30 de junio de 2027 (ver [despliegue.md](despliegue.md)).
