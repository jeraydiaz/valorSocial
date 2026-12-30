/* [clave, etiqueta, patrón para importar, es subpartida] */
const PL = [
  ['h', 'Ingresos'],
  ['incn', 'Importe neto de la cifra de negocios (o ventas de la actividad mercantil)', /cifra de negocios|^ventas y otros ingresos (ordinarios )?de la actividad mercantil/],
  ['actProp', 'Ingresos de la actividad propia (entidades sin fines lucrativos)', /^ingresos (de|por) la actividad propia/],
  ['otrosIng', 'Otros ingresos de explotación o de la actividad (total)', /^otros ingresos de (explotacion|gestion|la actividad)/],
  ['subvExp', 'De los ingresos anteriores, subvenciones de explotación o imputadas al excedente', /subvenciones.*(explotacion|incorporadas al resultado)|subv(enciones)?\.?,? (y )?donac.*imputad/, 1],
  ['subvCap', 'Imputación de subvenciones de inmovilizado no financiero y otras', /imputacion de subvenciones|subvenciones.*traspasad/],
  ['ingFin', 'Ingresos financieros', /^ingresos financieros/],
  ['h', 'Gastos'],
  ['ayudas', 'Gastos por ayudas y otros (ayudas monetarias de entidades sin fines lucrativos)', /^gastos por ayudas|^ayudas monetarias/],
  ['aprov', 'Aprovisionamientos', /^aprovisionamientos/],
  ['sueldos', 'Sueldos, salarios y asimilados', /^sueldos/],
  ['cargas', 'Cargas sociales', /^cargas sociales|seguridad social a cargo/],
  ['otrosGas', 'Otros gastos de explotación o de la actividad (total)', /^otros gastos de (explotacion|la actividad)/],
  ['tributos', 'De los cuales, tributos', /^tributos\b/, 1],
  ['amort', 'Amortización del inmovilizado', /^amortizacion/],
  ['gasFin', 'Gastos financieros', /^gastos financieros/],
  ['impBen', 'Impuestos sobre beneficios', /^impuestos? sobre (el |los )?beneficios?|^impuesto sobre sociedades/],
  ['h', 'Resultado'],
  ['resultado', 'Resultado o excedente del ejercicio (negativo si es pérdida)', /resultado del ejercicio|excedente del ejercicio/]
];
const PLBY = Object.fromEntries(PL.filter(f => f[0] !== 'h').map(f => [f[0], f]));
const PLORD = ['subvCap', 'subvExp', 'ayudas', 'impBen', 'tributos', 'incn', 'actProp', 'otrosIng', 'ingFin', 'aprov', 'sueldos', 'cargas', 'otrosGas', 'amort', 'gasFin'];
/* Resultado: gana la línea de mayor prioridad, no la última que aparece */
const PLRES = [
  /^(resultado (consolidado )?del ejercicio|resultado de la cuenta de perdidas y ganancias|excedente del ejercicio)(?!.*(procedente|continuadas|interrumpidas|antes de))|variacion de(l)? patrimonio neto reconocida en el excedente/,
  /^resultado (consolidado )?del ejercicio procedente de operaciones continuadas/,
  /^resultado total/
];
