# Uso de la aplicación

La aplicación calcula el **Valor Social Integrado (VSI)** de una organización y genera un informe editable.

```
Valor Social Integrado = Valor Social de Mercado + Valor Social de No Mercado
```

- **Valor Social de Mercado (VSM):** lo que ya reflejan las cuentas, como salarios, impuestos y compras.
- **Valor Social de No Mercado (VSNM):** lo que la organización aporta y las cuentas no muestran, como el voluntariado o la orientación gratuita.

## Qué asistente elegir

| | Universidades | Economía Social |
| --- | --- | --- |
| Para | Centros universitarios | Entidades de inclusión |
| Variables del catálogo | 102 | 66 |
| Cuentas públicas (resultado económico patrimonial) | Sí | No |

Los datos de cada asistente se guardan por separado.

## Pantalla 1. Valor de Mercado

1. Sube la cuenta de pérdidas y ganancias (`.xlsx`, `.csv`, `.txt`, `.pdf` o `.docx`), pega el texto o escribe los importes.
2. Revisa todas las cifras: la lectura automática puede fallar.
3. Indica el sector de tus proveedores y qué parte de las compras corresponde a cada uno.

El resultado suma dos partes:

- **Valor directo:** lo que reciben el personal, las administraciones, las entidades financiadoras y otros grupos, más lo que retiene la organización.
- **Valor a través de proveedores:** las compras multiplicadas por los coeficientes del sector (matriz MEFV-P España 1.0, 23 sectores).

## Pantalla 2. Valor de No Mercado

1. **Documentos.** Elige entrevistas o memorias y súbelas (`.docx`, `.pdf`, `.txt` o `.md`) o pega el texto. La aplicación busca palabras clave y cifras.
2. **Propuesta.** Revisa las variables encontradas, la frase de la que procede cada una, la cantidad y el precio. Incluye, descarta o añade las que necesites.
3. **Plantilla.** Descarga el Excel, completa las cantidades y vuelve a subirlo. Con memorias es opcional.

Cada variable se calcula así:

```
valor = cantidad × precio de referencia (proxy)
```

El catálogo, llamado Vademécum, da para casi todas las variables un precio inferior, uno central y uno superior. Se aplica el central, salvo que lo cambies. Las que no tienen precio central necesitan que indiques uno.

## Pantalla 3. Valor integrado e informe

Elige qué valores incluir y genera el informe. Puedes editar los textos, añadir hasta 5 logos y descargarlo en **Word** o **HTML**.

Para no contar dos veces lo mismo, al incluir el Valor de Mercado se excluyen:

- las filas de tipo VSM de la parte de No Mercado
- en Universidades, las becas (T13) si la cuenta ya recoge becas y ayudas

Para ver un resultado sin datos propios, pulsa «Ver un informe de ejemplo con cifras ficticias».

## Datos y privacidad

- Los documentos se procesan en el navegador y no se envían a ningún servidor.
- El trabajo se guarda en ese navegador y dispositivo. No se comparte ni se sincroniza, y se pierde al borrar los datos del navegador. Descarga el informe para conservarlo.
- «Empezar de nuevo» borra todos los datos de ese asistente.
- La página descarga de internet las tipografías (Google Fonts) y las librerías para leer y crear archivos (jsDelivr). Estos servicios reciben la conexión, pero no los documentos.

## Limitaciones

- El resultado es una estimación: depende de los precios de referencia y de los datos validados.
- El análisis busca expresiones; no comprende el texto. Puede omitir o proponer variables por error.
- No lee archivos `.doc` antiguos ni PDF escaneados sin texto.
- Los documentos muy grandes pueden no guardarse y hay que volver a subirlos al recargar.

## Funciones con Claude

«Extraer con Claude» y «Redactar textos con Claude» solo aparecen cuando el asistente se abre como artefacto dentro de claude.ai. En la web publicada están ocultas. Al usarlas, el texto de los documentos se envía a Claude.
