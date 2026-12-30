const B = (h, t) => ({h, t});
const DEMO_DOCS = [
  {name: 'Memoria de actividades 2025 (ejemplo).docx', kind: 'docx', tipo: 'mem', group: '', blocks: [
    B('1. Empleo', 'En 2025 la entidad creó 18 puestos de trabajo nuevos para personas con discapacidad en su centro especial de empleo, que cerró el año con 212 personas en plantilla.'),
    B('1. Empleo', 'El servicio de orientación laboral prestó 3.400 horas de orientación a 420 personas desempleadas.'),
    B('1. Empleo', 'Se lograron 64 inserciones laborales en empresas del mercado ordinario.'),
    B('1. Empleo', 'Las preparadoras laborales dedicaron 5.100 horas de empleo con apoyo al mantenimiento del puesto.'),
    B('2. Formación', 'Los cursos de formación para el empleo sumaron 12.600 horas-participante, incluida la alfabetización digital.'),
    B('2. Formación', 'El plan de formación de la plantilla alcanzó 2.300 horas-participante.'),
    B('3. Atención', 'El centro ocupacional registró 21.500 días de plaza ocupada.'),
    B('3. Atención', 'El servicio de atención temprana realizó 4.800 sesiones con niños y niñas de 0 a 6 años.'),
    B('3. Atención', 'El programa de respiro familiar ofreció 610 días de respiro a familias cuidadoras.'),
    B('4. Servicios a clientes', 'La empresa de inserción prestó 38.000 horas de limpieza y jardinería a ayuntamientos y empresas.'),
    B('4. Servicios a clientes', 'El servicio de catering sirvió 96.000 menús en comedores escolares.'),
    B('5. Medio ambiente', 'La recogida de ropa usada en contenedores alcanzó 1.250 toneladas.'),
    B('5. Medio ambiente', 'Del material recogido, se enviaron a reciclaje 430 toneladas.'),
    B('5. Medio ambiente', 'La instalación fotovoltaica evitó la emisión de 85 tCO2e.'),
    B('6. Comunidad', 'Las personas voluntarias aportaron 6.200 horas de voluntariado.'),
    B('6. Comunidad', 'El banco de alimentos repartió 48.000 kilos de alimentos a familias vulnerables.'),
    B('7. Plantilla', 'El comedor subvencionado sirvió 14.000 menús a la plantilla.'),
    B('8. Gobierno', 'La entidad renovó su certificación de calidad ISO 9001 y recibió un premio regional a la inclusión.')]},
  {name: 'Entrevista a trabajadora del centro especial de empleo (ejemplo).docx', kind: 'docx', group: 'Personas en inserción y con discapacidad', blocks: [
    B('', 'Llevo dos años en el centro especial de empleo, en la línea de manipulado. Antes no había tenido nunca un contrato.'),
    B('', 'La preparadora laboral me acompañó las primeras semanas y me adaptaron el puesto para que pudiera trabajar sentada.'),
    B('', 'Con el sueldo he dejado de cobrar la pensión no contributiva y he podido irme a un piso con apoyo.')]},
  {name: 'Entrevista a familia usuaria del centro ocupacional (ejemplo).docx', kind: 'docx', group: 'Familias', blocks: [
    B('', 'Mi hijo va todos los días al centro ocupacional y allí hace talleres y deporte adaptado.'),
    B('', 'El programa de respiro familiar nos permite descansar algún fin de semana; antes no teníamos ni un día libre.'),
    B('', 'También vamos a la escuela de familias, que nos ha ayudado a entender sus apoyos.')]}
];
